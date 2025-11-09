import ModelAvatar from '../ModelAvatar';
import { AI_MODELS } from '@/lib/models';

export default function ModelAvatarExample() {
  return (
    <div className="p-8 space-y-6">
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Small</h3>
        <div className="flex gap-4">
          {AI_MODELS.map(model => (
            <ModelAvatar key={model.id} model={model} size="sm" />
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Medium</h3>
        <div className="flex gap-4">
          {AI_MODELS.map(model => (
            <ModelAvatar key={model.id} model={model} size="md" />
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Large</h3>
        <div className="flex gap-4">
          {AI_MODELS.map(model => (
            <ModelAvatar key={model.id} model={model} size="lg" />
          ))}
        </div>
      </div>
    </div>
  );
}
