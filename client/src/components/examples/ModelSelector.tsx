import ModelSelector from '../ModelSelector';
import { getDefaultModel } from '@/lib/models';
import { useState } from 'react';

export default function ModelSelectorExample() {
  const [selectedModel, setSelectedModel] = useState(getDefaultModel());

  return (
    <div className="p-8">
      <ModelSelector 
        selectedModel={selectedModel} 
        onModelChange={(model) => {
          setSelectedModel(model);
          console.log('Model changed to:', model.name);
        }} 
      />
    </div>
  );
}
