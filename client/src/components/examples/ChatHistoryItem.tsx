import ChatHistoryItem from '../ChatHistoryItem';
import { AI_MODELS } from '@/lib/models';

export default function ChatHistoryItemExample() {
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
      title: 'Creative Story Writing',
      model: AI_MODELS[3].id,
      isPinned: false,
      createdAt: new Date(Date.now() - 259200000),
      updatedAt: new Date(Date.now() - 10800000),
    },
  ];

  return (
    <div className="p-4 space-y-2 w-80 bg-sidebar">
      {mockChats.map((chat, idx) => (
        <ChatHistoryItem
          key={chat.id}
          chat={chat}
          isActive={idx === 0}
          onClick={() => console.log('Chat clicked:', chat.title)}
          onPin={() => console.log('Pin toggled')}
          onRename={() => console.log('Rename clicked')}
          onExport={() => console.log('Export clicked')}
          onDelete={() => console.log('Delete clicked')}
        />
      ))}
    </div>
  );
}
