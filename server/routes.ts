import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { verifyAuth, verifyAdmin, type AuthRequest } from "./middleware/auth";
import { encryptApiKey, decryptApiKey } from "./utils/encryption";
import { streamChatCompletion } from "./utils/openrouter";
import rateLimit from "express-rate-limit";

const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: 'Too many requests, please try again later.',
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.post('/api/auth/verify', verifyAuth as any, async (req: AuthRequest, res) => {
    try {
      if (!req.user?.email) {
        return res.status(400).json({ error: 'Email not found in token' });
      }

      const isAdmin = req.user.admin === true;
      let user = await storage.getUserByEmail(req.user.email);
      
      if (!user) {
        user = await storage.createUser({
          email: req.user.email,
          displayName: req.user.name || null,
          photoURL: req.user.picture || null,
          isAdmin,
        });
      } else if (user.isAdmin !== isAdmin) {
        const updated = await storage.updateUser(user.id, { isAdmin });
        user = updated || user;
      }

      res.json({ user });
    } catch (error) {
      console.error('Auth verification error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/api/auth/user', verifyAuth as any, async (req: AuthRequest, res) => {
    try {
      if (!req.user?.email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const user = await storage.getUserByEmail(req.user.email);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ user });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/api/chats', verifyAuth as any, async (req: AuthRequest, res) => {
    try {
      if (!req.user?.email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const user = await storage.getUserByEmail(req.user.email);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const chats = await storage.getChatsByUserId(user.id);
      res.json({ chats });
    } catch (error) {
      console.error('Get chats error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post('/api/chats', verifyAuth as any, async (req: AuthRequest, res) => {
    try {
      if (!req.user?.email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const user = await storage.getUserByEmail(req.user.email);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const { title, model } = req.body;
      const chat = await storage.createChat({
        userId: user.id,
        title: title || 'New Chat',
        model: model || 'deepseek-r1-distill-70b',
        isPinned: false,
      });

      res.json({ chat });
    } catch (error) {
      console.error('Create chat error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.patch('/api/chats/:id', verifyAuth as any, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const chat = await storage.updateChat(id, updates);
      if (!chat) {
        return res.status(404).json({ error: 'Chat not found' });
      }

      res.json({ chat });
    } catch (error) {
      console.error('Update chat error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.delete('/api/chats/:id', verifyAuth as any, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteChat(id);
      
      if (!deleted) {
        return res.status(404).json({ error: 'Chat not found' });
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Delete chat error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/api/chats/:id/messages', verifyAuth as any, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const messages = await storage.getMessagesByChatId(id);
      res.json({ messages });
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post('/api/chats/:id/messages', verifyAuth as any, chatRateLimiter, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { content, model } = req.body;

      const userMessage = await storage.createMessage({
        chatId: id,
        role: 'user',
        content,
        model: null,
      });

      const apiKey = await storage.getActiveApiKeyByModel(model);
      if (!apiKey) {
        return res.status(400).json({ error: 'No active API key found for this model' });
      }

      const messages = await storage.getMessagesByChatId(id);
      const chatHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      let fullResponse = '';

      try {
        for await (const chunk of streamChatCompletion(apiKey.apiKey, model, chatHistory)) {
          fullResponse += chunk;
          res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
        }

        await storage.createMessage({
          chatId: id,
          role: 'assistant',
          content: fullResponse,
          model,
        });

        await storage.incrementKeyUsage(apiKey.id);

        res.write(`data: [DONE]\n\n`);
        res.end();
      } catch (streamError) {
        console.error('Streaming error:', streamError);
        res.write(`data: ${JSON.stringify({ error: 'Streaming failed' })}\n\n`);
        res.end();
      }
    } catch (error) {
      console.error('Send message error:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  });

  app.get('/api/admin/keys', verifyAuth as any, verifyAdmin as any, async (req: AuthRequest, res) => {
    try {
      const keys = await storage.getApiKeys();
      const keysWithMasked = keys.map(key => ({
        ...key,
        apiKey: key.apiKey.slice(0, 8) + '•'.repeat(20) + key.apiKey.slice(-4),
      }));
      res.json({ keys: keysWithMasked });
    } catch (error) {
      console.error('Get API keys error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post('/api/admin/keys', verifyAuth as any, verifyAdmin as any, async (req: AuthRequest, res) => {
    try {
      const { provider, model, keyName, apiKey } = req.body;

      if (!provider || !model || !keyName || !apiKey) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const encryptedKey = encryptApiKey(apiKey);

      const newKey = await storage.createApiKey({
        provider,
        model,
        keyName,
        apiKey: encryptedKey,
        status: 'active',
      });

      res.json({ 
        key: {
          ...newKey,
          apiKey: apiKey.slice(0, 8) + '•'.repeat(20) + apiKey.slice(-4),
        }
      });
    } catch (error) {
      console.error('Create API key error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.patch('/api/admin/keys/:id', verifyAuth as any, verifyAdmin as any, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (updates.apiKey) {
        updates.apiKey = encryptApiKey(updates.apiKey);
      }

      const updatedKey = await storage.updateApiKey(id, updates);
      if (!updatedKey) {
        return res.status(404).json({ error: 'API key not found' });
      }

      res.json({ 
        key: {
          ...updatedKey,
          apiKey: updatedKey.apiKey.slice(0, 8) + '•'.repeat(20) + updatedKey.apiKey.slice(-4),
        }
      });
    } catch (error) {
      console.error('Update API key error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.delete('/api/admin/keys/:id', verifyAuth as any, verifyAdmin as any, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteApiKey(id);
      
      if (!deleted) {
        return res.status(404).json({ error: 'API key not found' });
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Delete API key error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/api/admin/analytics', verifyAuth as any, verifyAdmin as any, async (req: AuthRequest, res) => {
    try {
      const keys = await storage.getApiKeys();
      const totalRequests = keys.reduce((sum, key) => sum + key.usageCount, 0);
      const activeKeys = keys.filter(key => key.status === 'active').length;

      const usageByModel = keys.reduce((acc, key) => {
        if (!acc[key.model]) {
          acc[key.model] = 0;
        }
        acc[key.model] += key.usageCount;
        return acc;
      }, {} as Record<string, number>);

      res.json({
        analytics: {
          totalKeys: keys.length,
          activeKeys,
          totalRequests,
          usageByModel,
        }
      });
    } catch (error) {
      console.error('Get analytics error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
