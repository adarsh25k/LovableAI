import ApiKeyRow from '../ApiKeyRow';

export default function ApiKeyRowExample() {
  const mockApiKeys = [
    {
      id: '1',
      provider: 'OpenRouter',
      model: 'DeepSeek R1 Distill',
      keyName: 'Production Key',
      apiKey: 'sk-or-v1-1234567890abcdef1234567890abcdef1234567890abcdef1234',
      status: 'active',
      usageCount: 1247,
      createdAt: new Date(Date.now() - 2592000000),
      updatedAt: new Date(Date.now() - 86400000),
    },
    {
      id: '2',
      provider: 'OpenRouter',
      model: 'Qwen Coder',
      keyName: 'Development Key',
      apiKey: 'sk-or-v1-abcdef1234567890abcdef1234567890abcdef1234567890ab',
      status: 'inactive',
      usageCount: 453,
      createdAt: new Date(Date.now() - 1296000000),
      updatedAt: new Date(Date.now() - 43200000),
    },
  ];

  return (
    <div className="p-8 overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Key Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Provider
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              API Key
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Usage
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Enable
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {mockApiKeys.map((key) => (
            <ApiKeyRow
              key={key.id}
              apiKey={key}
              onToggleStatus={(id, enabled) => console.log('Toggle status:', id, enabled)}
              onRotate={(id) => console.log('Rotate key:', id)}
              onDelete={(id) => console.log('Delete key:', id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
