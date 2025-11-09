import { ApiKey } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, RefreshCw, Trash2, Eye, EyeOff } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

interface ApiKeyRowProps {
  apiKey: ApiKey;
  onToggleStatus?: (id: string, enabled: boolean) => void;
  onRotate?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function ApiKeyRow({ apiKey, onToggleStatus, onRotate, onDelete }: ApiKeyRowProps) {
  const [showKey, setShowKey] = useState(false);
  const isActive = apiKey.status === 'active';

  const maskedKey = apiKey.apiKey.slice(0, 8) + '•'.repeat(20) + apiKey.apiKey.slice(-4);

  return (
    <tr className="border-b border-border hover:bg-accent/50 transition-colors" data-testid={`api-key-row-${apiKey.id}`}>
      <td className="px-6 py-4">
        <div className="flex flex-col gap-1">
          <span className="font-medium text-sm">{apiKey.keyName}</span>
          <span className="text-xs text-muted-foreground">{apiKey.model}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="text-sm text-muted-foreground">{apiKey.provider}</span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
            {showKey ? apiKey.apiKey : maskedKey}
          </code>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => setShowKey(!showKey)}
            data-testid={`button-toggle-key-${apiKey.id}`}
          >
            {showKey ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          </Button>
        </div>
      </td>
      <td className="px-6 py-4">
        <Badge variant={isActive ? "default" : "secondary"} data-testid={`status-${apiKey.id}`}>
          {apiKey.status}
        </Badge>
      </td>
      <td className="px-6 py-4">
        <span className="text-sm">{apiKey.usageCount.toLocaleString()}</span>
      </td>
      <td className="px-6 py-4">
        <Switch
          checked={isActive}
          onCheckedChange={(checked) => onToggleStatus?.(apiKey.id, checked)}
          data-testid={`switch-status-${apiKey.id}`}
        />
      </td>
      <td className="px-6 py-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-actions-${apiKey.id}`}>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onRotate?.(apiKey.id)} data-testid="menu-rotate">
              <RefreshCw className="h-4 w-4 mr-2" />
              Rotate Key
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => onDelete?.(apiKey.id)}
              className="text-destructive"
              data-testid="menu-delete-key"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
}
