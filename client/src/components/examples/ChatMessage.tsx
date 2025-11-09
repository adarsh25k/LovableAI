import ChatMessage from '../ChatMessage';
import { AI_MODELS } from '@/lib/models';

export default function ChatMessageExample() {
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
    {
      id: '3',
      chatId: 'chat1',
      role: 'user',
      content: 'What are some practical applications?',
      model: null,
      createdAt: new Date(Date.now() - 120000),
    },
    {
      id: '4',
      chatId: 'chat1',
      role: 'assistant',
      content: 'Quantum computing has several promising applications...',
      model: AI_MODELS[0].id,
      createdAt: new Date(),
    },
  ];

  return (
    <div className="p-4 space-y-2 max-w-4xl mx-auto">
      {mockMessages.map((msg, idx) => (
        <ChatMessage 
          key={msg.id} 
          message={msg} 
          isStreaming={idx === mockMessages.length - 1}
        />
      ))}
    </div>
  );
}
