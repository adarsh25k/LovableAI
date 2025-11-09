import { useState } from "react";
import { Plus, Key, Activity, Zap, TrendingUp, ArrowLeft } from "lucide-react";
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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApiKeys, createApiKey, updateApiKey, deleteApiKey, fetchAnalytics } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function Admin() {
  const [addKeyOpen, setAddKeyOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [apiKey, setApiKey] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { data: keys = [] } = useQuery({
    queryKey: ['/api/admin/keys'],
    queryFn: fetchApiKeys,
  });

  const { data: analytics } = useQuery({
    queryKey: ['/api/admin/analytics'],
    queryFn: fetchAnalytics,
  });

  const createKeyMutation = useMutation({
    mutationFn: createApiKey,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/keys'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics'] });
      setAddKeyOpen(false);
      setKeyName('');
      setSelectedModel('');
      setApiKey('');
      toast({
        title: "API Key Added",
        description: "The API key has been encrypted and stored successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add API key. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateKeyMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) => updateApiKey(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/keys'] });
      toast({
        title: "API Key Updated",
        description: "The API key status has been updated.",
      });
    },
  });

  const deleteKeyMutation = useMutation({
    mutationFn: deleteApiKey,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/keys'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics'] });
      toast({
        title: "API Key Deleted",
        description: "The API key has been permanently deleted.",
      });
    },
  });

  const handleAddKey = () => {
    if (!keyName || !selectedModel || !apiKey) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    createKeyMutation.mutate({
      provider: 'OpenRouter',
      model: selectedModel,
      keyName,
      apiKey,
    });
  };

  const usageByModel = analytics?.usageByModel || {};
  const totalRequests = analytics?.totalRequests || 0;
  const usageData = Object.entries(usageByModel).map(([model, requests]) => ({
    model: AI_MODELS.find(m => m.id === model)?.name || model,
    requests: requests as number,
    percentage: totalRequests > 0 ? Math.round(((requests as number) / totalRequests) * 100) : 0,
  }));

  return (
    <div className="h-screen overflow-auto bg-background">
      <div className="max-w-7xl mx-auto p-8 space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate('/')}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-4xl font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground mt-2">Manage API keys and monitor usage</p>
            </div>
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
                  Add a new OpenRouter API key to enable additional models. Keys are encrypted with AES-256-CBC.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="key-name">Key Name</Label>
                  <Input 
                    id="key-name" 
                    placeholder="Production Key" 
                    value={keyName}
                    onChange={(e) => setKeyName(e.target.value)}
                    data-testid="input-key-name" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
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
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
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
                  onClick={handleAddKey}
                  disabled={createKeyMutation.isPending}
                  data-testid="button-submit-key"
                >
                  {createKeyMutation.isPending ? 'Adding...' : 'Add Key'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total API Keys"
            value={analytics?.totalKeys || 0}
            icon={Key}
            description={`${analytics?.activeKeys || 0} active`}
          />
          <StatsCard
            title="Requests Total"
            value={totalRequests.toLocaleString()}
            icon={Activity}
            description="Across all models"
          />
          <StatsCard
            title="Active Models"
            value={AI_MODELS.length}
            icon={TrendingUp}
            description="Available models"
          />
          <StatsCard
            title="Encryption"
            value="AES-256"
            icon={Zap}
            description="CBC mode"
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
                <CardDescription>Manage your encrypted OpenRouter API keys</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {keys.length > 0 ? (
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
                        {keys.map((key) => (
                          <ApiKeyRow
                            key={key.id}
                            apiKey={key}
                            onToggleStatus={(id, enabled) => 
                              updateKeyMutation.mutate({ 
                                id, 
                                updates: { status: enabled ? 'active' : 'inactive' } 
                              })
                            }
                            onRotate={(id) => console.log('Rotate key:', id)}
                            onDelete={(id) => deleteKeyMutation.mutate(id)}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-12 text-center">
                    <Key className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No API Keys</h3>
                    <p className="text-muted-foreground mb-4">
                      Add your first OpenRouter API key to start using AI models
                    </p>
                    <Button onClick={() => setAddKeyOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add API Key
                    </Button>
                  </div>
                )}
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
                  {usageData.length > 0 ? (
                    <div className="space-y-4">
                      {usageData.map((item) => (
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
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No usage data available yet
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Security</CardTitle>
                  <CardDescription>API key encryption details</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="h-2 w-2 rounded-full bg-green-500 mt-2" />
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">AES-256-CBC Encryption</p>
                        <p className="text-xs text-muted-foreground">
                          All API keys are encrypted using industry-standard AES-256-CBC encryption before storage
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="h-2 w-2 rounded-full bg-green-500 mt-2" />
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">Server-Side Decryption</p>
                        <p className="text-xs text-muted-foreground">
                          Keys are only decrypted server-side when making API requests, never exposed to the frontend
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="h-2 w-2 rounded-full bg-green-500 mt-2" />
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">Secure Key Derivation</p>
                        <p className="text-xs text-muted-foreground">
                          Encryption keys are derived from ADMIN_SECRET_KEY using scrypt for enhanced security
                        </p>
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
