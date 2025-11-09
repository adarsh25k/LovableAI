import { useState } from "react";
import { Plus, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import ChatHistoryItem from "@/components/ChatHistoryItem";
import ModelSelector from "@/components/ModelSelector";
import { getDefaultModel, AI_MODELS } from "@/lib/models";

export default function Chat() {
  const [selectedModel, setSelectedModel] = useState(getDefaultModel());
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const mockChats = [
    {
      id: '1',
      userId: 'user1',
      title: 'Quantum Computing Explained',
      model: AI_MODELS[0].id,
      isPinned: true,
      createdAt: new Date(Date.now() - 86400000),
      updatedAt: new Date(Date.now() - 3600000),
    },
    {
      id: '2',
      userId: 'user1',
      title: 'Build a React Component',
      model: AI_MODELS[1].id,
      isPinned: false,
      createdAt: new Date(Date.now() - 172800000),
      updatedAt: new Date(Date.now() - 7200000),
    },
    {
      id: '3',
      userId: 'user1',
      title: 'Machine Learning Basics',
      model: AI_MODELS[2].id,
      isPinned: false,
      createdAt: new Date(Date.now() - 259200000),
      updatedAt: new Date(Date.now() - 10800000),
    },
  ];

  const mockMessages = [
    {
      id: '1',
      chatId: 'chat1',
      role: 'user',
      content: 'Can you explain how quantum computing works?',
      model: null,
      createdAt: new Date(Date.now() - 300000),
    },
    {
      id: '2',
      chatId: 'chat1',
      role: 'assistant',
      content: 'Quantum computing leverages quantum mechanics principles like superposition and entanglement to process information. Unlike classical bits that are either 0 or 1, quantum bits (qubits) can exist in multiple states simultaneously, allowing quantum computers to solve certain problems exponentially faster than classical computers.',
      model: AI_MODELS[0].id,
      createdAt: new Date(Date.now() - 240000),
    },
  ];

  return (
    <div className="flex h-screen">
      {sidebarOpen && (
        <div className="w-80 bg-sidebar border-r border-sidebar-border flex flex-col">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Chats</h2>
              <Button size="icon" variant="ghost" data-testid="button-new-chat">
                <Plus className="h-5 w-5" />
              </Button>
            </div>
            <Separator />
          </div>
          
          <ScrollArea className="flex-1 px-4">
            <div className="space-y-1 pb-4">
              {mockChats.filter(c => c.isPinned).length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Pinned
                  </h3>
                  {mockChats.filter(c => c.isPinned).map(chat => (
                    <ChatHistoryItem
                      key={chat.id}
                      chat={chat}
                      onClick={() => console.log('Chat clicked:', chat.title)}
                      onPin={() => console.log('Toggle pin')}
                      onRename={() => console.log('Rename')}
                      onExport={() => console.log('Export')}
                      onDelete={() => console.log('Delete')}
                    />
                  ))}
                </div>
              )}
              
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Recent
              </h3>
              {mockChats.filter(c => !c.isPinned).map(chat => (
                <ChatHistoryItem
                  key={chat.id}
                  chat={chat}
                  onClick={() => console.log('Chat clicked:', chat.title)}
                  onPin={() => console.log('Toggle pin')}
                  onRename={() => console.log('Rename')}
                  onExport={() => console.log('Export')}
                  onDelete={() => console.log('Delete')}
                />
              ))}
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
            <div className="text-sm text-muted-foreground">
              <span className="font-medium">245ms</span> avg latency
            </div>
            <Separator orientation="vertical" className="h-6" />
            <div className="text-sm text-muted-foreground">
              <span className="font-medium">1,247</span> tokens
            </div>
          </div>
        </header>

        <ScrollArea className="flex-1">
          <div className="max-w-4xl mx-auto py-8">
            {mockMessages.map(msg => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
          </div>
        </ScrollArea>

        <ChatInput
          onSend={(msg) => console.log('Send message:', msg)}
          placeholder={`Ask ${selectedModel.name} anything...`}
        />
      </div>
    </div>
  );
}
