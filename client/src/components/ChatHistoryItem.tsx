import { Chat } from "@shared/schema";
import { MoreVertical, Pin, Pencil, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getModelById } from "@/lib/models";
import ModelAvatar from "./ModelAvatar";

interface ChatHistoryItemProps {
  chat: Chat;
  isActive?: boolean;
  onClick?: () => void;
  onPin?: () => void;
  onRename?: () => void;
  onExport?: () => void;
  onDelete?: () => void;
}

export default function ChatHistoryItem({
  chat,
  isActive = false,
  onClick,
  onPin,
  onRename,
  onExport,
  onDelete,
}: ChatHistoryItemProps) {
  const model = getModelById(chat.model);

  return (
    <div
      className={`group flex items-center gap-3 p-3 rounded-lg cursor-pointer hover-elevate active-elevate-2 ${
        isActive ? 'bg-sidebar-accent' : ''
      }`}
      onClick={onClick}
      data-testid={`chat-item-${chat.id}`}
    >
      {model && <ModelAvatar model={model} size="sm" />}
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{chat.title}</span>
          {chat.isPinned && <Pin className="h-3 w-3 text-primary flex-shrink-0" />}
        </div>
        <span className="text-xs text-muted-foreground">
          {new Date(chat.updatedAt).toLocaleDateString()}
        </span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
            data-testid={`button-chat-menu-${chat.id}`}
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onPin?.(); }} data-testid="menu-pin">
            <Pin className="h-4 w-4 mr-2" />
            {chat.isPinned ? 'Unpin' : 'Pin'} Chat
          </DropdownMenuItem>
          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRename?.(); }} data-testid="menu-rename">
            <Pencil className="h-4 w-4 mr-2" />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onExport?.(); }} data-testid="menu-export">
            <Download className="h-4 w-4 mr-2" />
            Export
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={(e) => { e.stopPropagation(); onDelete?.(); }}
            className="text-destructive"
            data-testid="menu-delete"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
