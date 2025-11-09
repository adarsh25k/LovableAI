import { useState, useEffect, useRef } from "react";
import { Plus, Menu, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import ChatHistoryItem from "@/components/ChatHistoryItem";
import ModelSelector from "@/components/ModelSelector";
import { getDefaultModel } from "@/lib/models";
import { fetchChats, fetchMessages, createChat, updateChat, deleteChat, streamMessage, exportChatToText } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import type { Chat as ChatType, Message } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Chat() {
  const { user, signOut } = useAuth();
  const [selectedModel, setSelectedModel] = useState(getDefaultModel());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeChat, setActiveChat] = useState<ChatType | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renameTitle, setRenameTitle] = useState('');
  const [chatToRename, setChatToRename] = useState<ChatType | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { data: chats = [], refetch: refetchChats } = useQuery({
    queryKey: ['/api/chats'],
    queryFn: fetchChats,
  });

  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat.id).then(setMessages);
    } else {
      setMessages([]);
    }
  }, [activeChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage]);

  const createChatMutation = useMutation({
    mutationFn: ({ title, model }: { title: string; model: string }) => createChat(title, model),
    onSuccess: (newChat) => {
      queryClient.invalidateQueries({ queryKey: ['/api/chats'] });
      setActiveChat(newChat);
      setSelectedModel(prev => prev);
    },
  });

  const updateChatMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<ChatType> }) => 
      updateChat(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chats'] });
    },
  });

  const deleteChatMutation = useMutation({
    mutationFn: deleteChat,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chats'] });
      if (activeChat && deleteChatMutation.variables === activeChat.id) {
        setActiveChat(null);
      }
      toast({
        title: "Chat deleted",
        description: "The chat has been permanently deleted.",
      });
    },
  });

  const handleNewChat = () => {
    createChatMutation.mutate({
      title: `New ${selectedModel.name} Chat`,
      model: selectedModel.id,
    });
  };

  const handleSendMessage = async (content: string) => {
    if (!activeChat) {
      const newChat = await createChat(`New ${selectedModel.name} Chat`, selectedModel.id);
      setActiveChat(newChat);
      refetchChats();
      
      const tempUserMsg: Message = {
        id: 'temp-user',
        chatId: newChat.id,
        role: 'user',
        content,
        model: null,
        createdAt: new Date(),
      };
      setMessages(prev => [...prev, tempUserMsg]);
    } else {
      const tempUserMsg: Message = {
        id: 'temp-user',
        chatId: activeChat.id,
        role: 'user',
        content,
        model: null,
        createdAt: new Date(),
      };
      setMessages(prev => [...prev, tempUserMsg]);
    }

    setIsStreaming(true);
    setStreamingMessage('');

    try {
      const chatId = activeChat?.id || (await createChat(`New ${selectedModel.name} Chat`, selectedModel.id)).id;
      let fullResponse = '';

      for await (const chunk of streamMessage(chatId, content, selectedModel.id)) {
        fullResponse += chunk;
        setStreamingMessage(fullResponse);
      }

      const newMessages = await fetchMessages(chatId);
      setMessages(newMessages);
      setStreamingMessage('');
      refetchChats();
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const handleRename = (chat: ChatType) => {
    setChatToRename(chat);
    setRenameTitle(chat.title);
    setRenameDialogOpen(true);
  };

  const handleRenameSubmit = () => {
    if (chatToRename && renameTitle.trim()) {
      updateChatMutation.mutate({
        id: chatToRename.id,
        updates: { title: renameTitle.trim() },
      });
      setRenameDialogOpen(false);
      toast({
        title: "Chat renamed",
        description: "The chat has been renamed successfully.",
      });
    }
  };

  const pinnedChats = chats.filter(c => c.isPinned);
  const recentChats = chats.filter(c => !c.isPinned);

  return (
    <div className="flex h-screen">
      {sidebarOpen && (
        <div className="w-80 bg-sidebar border-r border-sidebar-border flex flex-col">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Chats</h2>
              <Button 
                size="icon" 
                variant="ghost" 
                onClick={handleNewChat}
                disabled={createChatMutation.isPending}
                data-testid="button-new-chat"
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>
            <Separator />
          </div>
          
          <ScrollArea className="flex-1 px-4">
            <div className="space-y-1 pb-4">
              {pinnedChats.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Pinned
                  </h3>
                  {pinnedChats.map(chat => (
                    <ChatHistoryItem
                      key={chat.id}
                      chat={chat}
                      isActive={activeChat?.id === chat.id}
                      onClick={() => setActiveChat(chat)}
                      onPin={() => updateChatMutation.mutate({ 
                        id: chat.id, 
                        updates: { isPinned: !chat.isPinned } 
                      })}
                      onRename={() => handleRename(chat)}
                      onExport={() => exportChatToText(chat, messages)}
                      onDelete={() => deleteChatMutation.mutate(chat.id)}
                    />
                  ))}
                </div>
              )}
              
              {recentChats.length > 0 && (
                <>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Recent
                  </h3>
                  {recentChats.map(chat => (
                    <ChatHistoryItem
                      key={chat.id}
                      chat={chat}
                      isActive={activeChat?.id === chat.id}
                      onClick={() => setActiveChat(chat)}
                      onPin={() => updateChatMutation.mutate({ 
                        id: chat.id, 
                        updates: { isPinned: !chat.isPinned } 
                      })}
                      onRename={() => handleRename(chat)}
                      onExport={() => exportChatToText(chat, messages)}
                      onDelete={() => deleteChatMutation.mutate(chat.id)}
                    />
                  ))}
                </>
              )}
            </div>
          </ScrollArea>
        </div>
      )}

      <div className="flex-1 flex flex-col">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-background">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              data-testid="button-toggle-sidebar"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <ModelSelector selectedModel={selectedModel} onModelChange={setSelectedModel} />
          </div>
          
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-user-menu">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL || undefined} />
                    <AvatarFallback>
                      <UserIcon className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="px-2 py-1.5 text-sm font-medium">{user?.displayName || user?.email}</div>
                <DropdownMenuSeparator />
                {user?.isAdmin && (
                  <DropdownMenuItem onClick={() => navigate('/admin')} data-testid="menu-admin">
                    Admin Dashboard
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => signOut()} data-testid="menu-logout">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <ScrollArea className="flex-1">
          <div className="max-w-4xl mx-auto py-8">
            {messages.map(msg => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isStreaming && streamingMessage && (
              <ChatMessage
                message={{
                  id: 'streaming',
                  chatId: activeChat?.id || '',
                  role: 'assistant',
                  content: streamingMessage,
                  model: selectedModel.id,
                  createdAt: new Date(),
                }}
                isStreaming={true}
              />
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <ChatInput
          onSend={handleSendMessage}
          disabled={isStreaming}
          placeholder={`Ask ${selectedModel.name} anything...`}
        />
      </div>

      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Chat</DialogTitle>
            <DialogDescription>
              Enter a new name for this chat
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="chat-title">Chat Title</Label>
              <Input
                id="chat-title"
                value={renameTitle}
                onChange={(e) => setRenameTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRenameSubmit()}
                data-testid="input-rename-title"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRenameSubmit} data-testid="button-submit-rename">
              Rename
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
