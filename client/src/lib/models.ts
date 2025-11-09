export interface AIModel {
  id: string;
  name: string;
  emoji: string;
  description: string;
  category: 'reasoning' | 'code' | 'study' | 'creative' | 'research';
  color: string;
}

export const AI_MODELS: AIModel[] = [
  {
    id: 'deepseek-r1-distill-70b',
    name: 'DeepSeek R1 Distill',
    emoji: '🧠',
    description: 'Reasoning & General Chat',
    category: 'reasoning',
    color: 'hsl(217, 91%, 60%)',
  },
  {
    id: 'qwen-2.5-coder',
    name: 'Qwen Coder',
    emoji: '💻',
    description: 'Code Generation & Debugging',
    category: 'code',
    color: 'hsl(142, 76%, 36%)',
  },
  {
    id: 'llama-4-maverick',
    name: 'Llama Maverick',
    emoji: '📘',
    description: 'Study & Tutoring',
    category: 'study',
    color: 'hsl(262, 83%, 58%)',
  },
  {
    id: 'nous-hermes-3',
    name: 'Nous Hermes',
    emoji: '🎨',
    description: 'Creative Writing',
    category: 'creative',
    color: 'hsl(340, 82%, 52%)',
  },
  {
    id: 'qwen3-235b',
    name: 'Qwen3 Research',
    emoji: '🔍',
    description: 'Research & Summarization',
    category: 'research',
    color: 'hsl(32, 95%, 44%)',
  },
];

export const getModelById = (id: string): AIModel | undefined => {
  return AI_MODELS.find(model => model.id === id);
};

export const getDefaultModel = (): AIModel => {
  return AI_MODELS[0];
};
