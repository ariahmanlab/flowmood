import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ApiKeyInfo, ApiKeyProvider } from 'shared/types/api';
import { api } from '@/services/api';

interface SettingsState {
  apiKeys: ApiKeyInfo[];
  isLoadingKeys: boolean;
  defaultProvider: ApiKeyProvider;

  // API Key operations
  loadApiKeys: () => Promise<void>;
  addApiKey: (provider: ApiKeyProvider, key: string) => Promise<void>;
  deleteApiKey: (provider: ApiKeyProvider) => Promise<void>;
  hasApiKey: (provider: ApiKeyProvider) => boolean;

  // Settings
  setDefaultProvider: (provider: ApiKeyProvider) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      apiKeys: [],
      isLoadingKeys: false,
      defaultProvider: 'openai',

      loadApiKeys: async () => {
        set({ isLoadingKeys: true });
        try {
          const keys = await api.settings.getApiKeys();
          set({ apiKeys: keys, isLoadingKeys: false });
        } catch (error) {
          console.error('Failed to load API keys:', error);
          set({ isLoadingKeys: false });
        }
      },

      addApiKey: async (provider, key) => {
        await api.settings.addApiKey(provider, key);
        await get().loadApiKeys();
      },

      deleteApiKey: async (provider) => {
        await api.settings.deleteApiKey(provider);
        await get().loadApiKeys();
      },

      hasApiKey: (provider) => {
        return get().apiKeys.some((k) => k.provider === provider);
      },

      setDefaultProvider: (provider) => {
        set({ defaultProvider: provider });
      },
    }),
    {
      name: 'flowmood-settings',
      partialize: (state) => ({
        defaultProvider: state.defaultProvider,
      }),
    }
  )
);
