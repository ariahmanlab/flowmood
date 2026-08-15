import axios from 'axios';
import type {
  User,
  AuthResponse,
  ApiKeyInfo,
  ApiKeyProvider,
  FileUploadResponse,
} from 'shared/types/api';
import type { Workflow, WorkflowListItem, WorkflowData } from 'shared/types/workflow';
import { useAuthStore } from '@/stores/authStore';

const axiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    const message = error.response?.data?.error || error.message;
    return Promise.reject(new Error(message));
  }
);

export const api = {
  auth: {
    login: async (email: string, password: string): Promise<AuthResponse> => {
      const { data } = await axiosInstance.post('/auth/login', {
        email,
        password,
      });
      return data.data;
    },

    register: async (
      email: string,
      password: string,
      name: string
    ): Promise<AuthResponse> => {
      const { data } = await axiosInstance.post('/auth/register', {
        email,
        password,
        name,
      });
      return data.data;
    },

    me: async (): Promise<User> => {
      const { data } = await axiosInstance.get('/auth/me');
      return data.data;
    },

    logout: async (): Promise<void> => {
      await axiosInstance.post('/auth/logout');
    },
  },

  workflows: {
    list: async (): Promise<WorkflowListItem[]> => {
      const { data } = await axiosInstance.get('/workflows');
      return data.data;
    },

    get: async (id: string): Promise<Workflow> => {
      const { data } = await axiosInstance.get(`/workflows/${id}`);
      return data.data;
    },

    create: async (name: string, workflowData: WorkflowData): Promise<Workflow> => {
      const { data } = await axiosInstance.post('/workflows', {
        name,
        data: workflowData,
      });
      return data.data;
    },

    update: async (
      id: string,
      updates: { name?: string; data?: WorkflowData; thumbnail?: string }
    ): Promise<Workflow> => {
      const { data } = await axiosInstance.put(`/workflows/${id}`, updates);
      return data.data;
    },

    delete: async (id: string): Promise<void> => {
      await axiosInstance.delete(`/workflows/${id}`);
    },
  },

  execute: {
    run: async (workflowData: WorkflowData): Promise<{ jobId: string }> => {
      const { data } = await axiosInstance.post('/execute', {
        workflowData,
      });
      return data.data;
    },

    getStatus: async (jobId: string): Promise<unknown> => {
      const { data } = await axiosInstance.get(`/execute/${jobId}`);
      return data.data;
    },
  },

  settings: {
    getApiKeys: async (): Promise<ApiKeyInfo[]> => {
      const { data } = await axiosInstance.get('/settings/api-keys');
      return data.data;
    },

    addApiKey: async (provider: ApiKeyProvider, key: string): Promise<void> => {
      await axiosInstance.post('/settings/api-keys', { provider, key });
    },

    deleteApiKey: async (provider: ApiKeyProvider): Promise<void> => {
      await axiosInstance.delete(`/settings/api-keys/${provider}`);
    },
  },

  files: {
    upload: async (file: File): Promise<FileUploadResponse> => {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await axiosInstance.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return data.data;
    },

    getUrl: (fileId: string): string => {
      return `/api/files/${fileId}`;
    },

    delete: async (fileId: string): Promise<void> => {
      await axiosInstance.delete(`/files/${fileId}`);
    },
  },
};
