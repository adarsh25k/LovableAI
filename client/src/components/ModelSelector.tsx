import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { AIModel, AI_MODELS } from "@/lib/models";
import ModelAvatar from "./ModelAvatar";
import { useState } from "react";

interface ModelSelectorProps {
  selectedModel: AIModel;
  onModelChange: (model: AIModel) => void;
}

export default function ModelSelector({ selectedModel, onModelChange }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-64 justify-start gap-3 hover-elevate active-elevate-2"
          data-testid="button-model-selector"
        >
          <ModelAvatar model={selectedModel} size="sm" />
          <div className="flex flex-col items-start flex-1 min-w-0">
            <span className="font-medium text-sm truncate w-full">{selectedModel.name}</span>
            <span className="text-xs text-muted-foreground truncate w-full">{selectedModel.description}</span>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <Command>
          <CommandInput placeholder="Search models..." data-testid="input-search-models" />
          <CommandList>
            <CommandEmpty>No model found.</CommandEmpty>
            <CommandGroup>
              {AI_MODELS.map((model) => (
                <CommandItem
                  key={model.id}
                  value={model.id}
                  onSelect={() => {
                    onModelChange(model);
                    setOpen(false);
                  }}
                  className="flex items-center gap-3 p-3"
                  data-testid={`option-model-${model.id}`}
                >
                  <ModelAvatar model={model} size="sm" />
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="font-medium text-sm">{model.name}</span>
                    <span className="text-xs text-muted-foreground">{model.description}</span>
                  </div>
                  {selectedModel.id === model.id && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
