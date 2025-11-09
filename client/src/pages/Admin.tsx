import { useState } from "react";
import { Plus, Key, Activity, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StatsCard from "@/components/StatsCard";
import ApiKeyRow from "@/components/ApiKeyRow";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AI_MODELS } from "@/lib/models";

export default function Admin() {
  const [addKeyOpen, setAddKeyOpen] = useState(false);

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
      status: 'active',
      usageCount: 453,
      createdAt: new Date(Date.now() - 1296000000),
      updatedAt: new Date(Date.now() - 43200000),
    },
    {
      id: '3',
      provider: 'OpenRouter',
      model: 'Llama Maverick',
      keyName: 'Testing Key',
      apiKey: 'sk-or-v1-xyz789xyz789xyz789xyz789xyz789xyz789xyz789xyz789',
      status: 'inactive',
      usageCount: 89,
      createdAt: new Date(Date.now() - 604800000),
      updatedAt: new Date(Date.now() - 172800000),
    },
  ];

  const mockUsageData = [
    { model: 'DeepSeek R1', requests: 1247, percentage: 45 },
    { model: 'Qwen Coder', requests: 856, percentage: 31 },
    { model: 'Llama Maverick', requests: 445, percentage: 16 },
    { model: 'Nous Hermes', requests: 221, percentage: 8 },
  ];

  return (
    <div className="h-screen overflow-auto bg-background">
      <div className="max-w-7xl mx-auto p-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage API keys and monitor usage</p>
          </div>
          
          <Dialog open={addKeyOpen} onOpenChange={setAddKeyOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-api-key">
                <Plus className="h-4 w-4 mr-2" />
                Add API Key
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New API Key</DialogTitle>
                <DialogDescription>
                  Add a new OpenRouter API key to enable additional models
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="key-name">Key Name</Label>
                  <Input id="key-name" placeholder="Production Key" data-testid="input-key-name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Select>
                    <SelectTrigger id="model" data-testid="select-model">
                      <SelectValue placeholder="Select a model" />
                    </SelectTrigger>
                    <SelectContent>
                      {AI_MODELS.map(model => (
                        <SelectItem key={model.id} value={model.id}>
                          {model.emoji} {model.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="api-key">API Key</Label>
                  <Input 
                    id="api-key" 
                    type="password" 
                    placeholder="sk-or-v1-..." 
                    data-testid="input-api-key"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="provider">Provider</Label>
                  <Input id="provider" value="OpenRouter" disabled />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddKeyOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    console.log('Add API key');
                    setAddKeyOpen(false);
                  }}
                  data-testid="button-submit-key"
                >
                  Add Key
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total API Keys"
            value={mockApiKeys.length}
            icon={Key}
            description={`${mockApiKeys.filter(k => k.status === 'active').length} active`}
            trend={{ value: 8, isPositive: true }}
          />
          <StatsCard
            title="Requests Today"
            value="2,847"
            icon={Activity}
            description="Across all models"
            trend={{ value: 12, isPositive: true }}
          />
          <StatsCard
            title="Avg Latency"
            value="245ms"
            icon={Zap}
            description="Response time"
            trend={{ value: 5, isPositive: false }}
          />
          <StatsCard
            title="Active Models"
            value={AI_MODELS.length}
            icon={TrendingUp}
            description="Available models"
          />
        </div>

        <Tabs defaultValue="keys" className="space-y-6">
          <TabsList>
            <TabsTrigger value="keys" data-testid="tab-keys">API Keys</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="keys" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>Manage your OpenRouter API keys and their status</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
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
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Usage by Model</CardTitle>
                  <CardDescription>Request distribution across AI models</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockUsageData.map((item) => (
                      <div key={item.model} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{item.model}</span>
                          <span className="text-muted-foreground">{item.requests} requests</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest API key operations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="h-2 w-2 rounded-full bg-green-500 mt-2" />
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">Production Key activated</p>
                        <p className="text-xs text-muted-foreground">2 hours ago</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="h-2 w-2 rounded-full bg-blue-500 mt-2" />
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">Development Key rotated</p>
                        <p className="text-xs text-muted-foreground">1 day ago</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="h-2 w-2 rounded-full bg-yellow-500 mt-2" />
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">Testing Key created</p>
                        <p className="text-xs text-muted-foreground">3 days ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
