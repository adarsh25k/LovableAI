import ChatInput from '../ChatInput';

export default function ChatInputExample() {
  return (
    <div className="h-48 flex items-end">
      <div className="w-full">
        <ChatInput 
          onSend={(msg) => console.log('Sending message:', msg)} 
          placeholder="Ask me anything..."
        />
      </div>
    </div>
  );
}
