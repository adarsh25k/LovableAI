import { AIModel } from "@/lib/models";

interface ModelAvatarProps {
  model: AIModel;
  size?: 'sm' | 'md' | 'lg';
}

export default function ModelAvatar({ model, size = 'md' }: ModelAvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-base',
    md: 'h-10 w-10 text-xl',
    lg: 'h-12 w-12 text-2xl',
  };

  return (
    <div 
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-medium`}
      style={{ backgroundColor: model.color + '20', color: model.color }}
      data-testid={`avatar-${model.id}`}
    >
      {model.emoji}
    </div>
  );
}
