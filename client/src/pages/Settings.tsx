import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';
import type { ApiKeyProvider } from 'shared/types/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/toaster';
import {
  ArrowLeft,
  Key,
  Loader2,
  Plus,
  Trash2,
  Sparkles,
  Check,
} from 'lucide-react';

const API_PROVIDERS: { id: ApiKeyProvider; name: string; description: string }[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'DALL-E 3, GPT-4 Vision, TTS',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    description: 'Imagen, Video Generation',
  },
  {
    id: 'replicate',
    name: 'Replicate',
    description: 'Stable Diffusion, various models',
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    description: 'Advanced voice synthesis',
  },
];

export default function Settings() {
  const { apiKeys, isLoadingKeys, loadApiKeys, addApiKey, deleteApiKey } =
    useSettingsStore();
  const { user } = useAuthStore();
  const [newKeyProvider, setNewKeyProvider] = useState<ApiKeyProvider | null>(null);
  const [newKeyValue, setNewKeyValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingProvider, setDeletingProvider] = useState<string | null>(null);

  useEffect(() => {
    loadApiKeys();
  }, [loadApiKeys]);

  const handleAddKey = async () => {
    if (!newKeyProvider || !newKeyValue) return;

    setIsSaving(true);
    try {
      await addApiKey(newKeyProvider, newKeyValue);
      toast({ title: 'API key saved' });
      setNewKeyProvider(null);
      setNewKeyValue('');
    } catch (error) {
      toast({
        title: 'Failed to save API key',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteKey = async (provider: ApiKeyProvider) => {
    setDeletingProvider(provider);
    try {
      await deleteApiKey(provider);
      toast({ title: 'API key deleted' });
    } catch (error) {
      toast({
        title: 'Failed to delete API key',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setDeletingProvider(null);
    }
  };

  const hasKey = (provider: ApiKeyProvider) =>
    apiKeys.some((k) => k.provider === provider);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 h-14 flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/workflows">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">Settings</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Profile */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-muted-foreground">Name</Label>
              <p className="font-medium">{user?.name}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Email</Label>
              <p className="font-medium">{user?.email}</p>
            </div>
          </CardContent>
        </Card>

        {/* API Keys */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              API Keys
            </CardTitle>
            <CardDescription>
              Manage your API keys for AI services. Keys are encrypted and stored
              securely.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingKeys ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-4">
                {API_PROVIDERS.map((provider) => (
                  <div key={provider.id}>
                    <div className="flex items-center justify-between py-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{provider.name}</span>
                          {hasKey(provider.id) && (
                            <Check className="h-4 w-4 text-green-500" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {provider.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {hasKey(provider.id) ? (
                          <>
                            <span className="text-sm text-muted-foreground">
                              {apiKeys.find((k) => k.provider === provider.id)?.maskedKey}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive"
                              onClick={() => handleDeleteKey(provider.id)}
                              disabled={deletingProvider === provider.id}
                            >
                              {deletingProvider === provider.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </>
                        ) : newKeyProvider === provider.id ? (
                          <div className="flex items-center gap-2">
                            <Input
                              type="password"
                              placeholder="Enter API key"
                              value={newKeyValue}
                              onChange={(e) => setNewKeyValue(e.target.value)}
                              className="w-64"
                            />
                            <Button
                              size="sm"
                              onClick={handleAddKey}
                              disabled={!newKeyValue || isSaving}
                            >
                              {isSaving ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                'Save'
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setNewKeyProvider(null);
                                setNewKeyValue('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setNewKeyProvider(provider.id)}
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Add Key
                          </Button>
                        )}
                      </div>
                    </div>
                    <Separator />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
