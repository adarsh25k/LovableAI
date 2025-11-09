import { auth } from './firebase';
import type { Chat, Message, ApiKey } from '@shared/schema';

async function getAuthHeaders() {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Not authenticated');
  }
  const token = await user.getIdToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function fetchChats(): Promise<Chat[]> {
  const headers = await getAuthHeaders();
  const response = await fetch('/api/chats', { headers });
  if (!response.ok) throw new Error('Failed to fetch chats');
  const data = await response.json();
  return data.chats;
}

export async function createChat(title: string, model: string): Promise<Chat> {
  const headers = await getAuthHeaders();
  const response = await fetch('/api/chats', {
    method: 'POST',
    headers,
    body: JSON.stringify({ title, model }),
  });
  if (!response.ok) throw new Error('Failed to create chat');
  const data = await response.json();
  return data.chat;
}

export async function updateChat(id: string, updates: Partial<Chat>): Promise<Chat> {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/chats/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update chat');
  const data = await response.json();
  return data.chat;
}

export async function deleteChat(id: string): Promise<void> {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/chats/${id}`, {
    method: 'DELETE',
    headers,
  });
  if (!response.ok) throw new Error('Failed to delete chat');
}

export async function fetchMessages(chatId: string): Promise<Message[]> {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/chats/${chatId}/messages`, { headers });
  if (!response.ok) throw new Error('Failed to fetch messages');
  const data = await response.json();
  return data.messages;
}

export async function* streamMessage(
  chatId: string,
  content: string,
  model: string
): AsyncGenerator<string> {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/chats/${chatId}/messages`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ content, model }),
  });

  if (!response.ok) {
    throw new Error('Failed to send message');
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;

        if (trimmed.startsWith('data: ')) {
          try {
            const json = JSON.parse(trimmed.slice(6));
            if (json.content) {
              yield json.content;
            }
          } catch (e) {
            console.error('Error parsing SSE:', e);
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function fetchApiKeys(): Promise<ApiKey[]> {
  const headers = await getAuthHeaders();
  const response = await fetch('/api/admin/keys', { headers });
  if (!response.ok) throw new Error('Failed to fetch API keys');
  const data = await response.json();
  return data.keys;
}

export async function createApiKey(keyData: {
  provider: string;
  model: string;
  keyName: string;
  apiKey: string;
}): Promise<ApiKey> {
  const headers = await getAuthHeaders();
  const response = await fetch('/api/admin/keys', {
    method: 'POST',
    headers,
    body: JSON.stringify(keyData),
  });
  if (!response.ok) throw new Error('Failed to create API key');
  const data = await response.json();
  return data.key;
}

export async function updateApiKey(id: string, updates: Partial<ApiKey>): Promise<ApiKey> {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/admin/keys/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update API key');
  const data = await response.json();
  return data.key;
}

export async function deleteApiKey(id: string): Promise<void> {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/admin/keys/${id}`, {
    method: 'DELETE',
    headers,
  });
  if (!response.ok) throw new Error('Failed to delete API key');
}

export async function fetchAnalytics() {
  const headers = await getAuthHeaders();
  const response = await fetch('/api/admin/analytics', { headers });
  if (!response.ok) throw new Error('Failed to fetch analytics');
  const data = await response.json();
  return data.analytics;
}

export function exportChatToText(chat: Chat, messages: Message[]): void {
  const content = [
    `Chat: ${chat.title}`,
    `Model: ${chat.model}`,
    `Created: ${new Date(chat.createdAt).toLocaleString()}`,
    '',
    ...messages.map(msg => `[${msg.role.toUpperCase()}]: ${msg.content}`),
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${chat.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
