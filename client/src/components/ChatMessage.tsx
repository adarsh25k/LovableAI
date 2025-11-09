import { Message } from "@shared/schema";
import { AIModel, getModelById } from "@/lib/models";
import ModelAvatar from "./ModelAvatar";
import { User } from "lucide-react";

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
}

export default function ChatMessage({ message, isStreaming = false }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const model = message.model ? getModelById(message.model) : null;

  return (
    <div 
      className={`flex gap-4 p-4 ${isUser ? 'justify-end' : 'justify-start'}`}
      data-testid={`message-${message.id}`}
    >
      {!isUser && model && (
        <div className="flex-shrink-0">
          <ModelAvatar model={model} size="sm" />
        </div>
      )}
      
      <div className={`flex flex-col gap-1 max-w-2xl ${isUser ? 'items-end' : 'items-start'}`}>
        {!isUser && model && (
          <span className="text-xs font-medium text-muted-foreground">{model.name}</span>
        )}
        <div 
          className={`rounded-lg px-4 py-3 ${
            isUser 
              ? 'bg-primary text-primary-foreground' 
              : 'bg-card border border-card-border'
          }`}
        >
          <p className="text-base whitespace-pre-wrap break-words">
            {message.content}
            {isStreaming && <span className="inline-block w-1 h-4 ml-1 bg-current animate-pulse" />}
          </p>
        </div>
        <span className="text-xs text-muted-foreground">
          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {isUser && (
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
