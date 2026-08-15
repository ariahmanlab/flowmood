// API Response wrapper
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Pagination
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// User
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

// Auth requests/responses
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// API Key provider types
export type ApiKeyProvider = 'openai' | 'gemini' | 'replicate' | 'elevenlabs';

// API Key (masked for frontend)
export interface ApiKeyInfo {
  id: string;
  provider: ApiKeyProvider;
  maskedKey: string;
  createdAt: string;
  updatedAt: string;
}

// Add API Key request
export interface AddApiKeyRequest {
  provider: ApiKeyProvider;
  key: string;
}

// File upload response
export interface FileUploadResponse {
  id: string;
  url: string;
  type: string;
  fileName: string;
  size: number;
}

// AI Generation request base
export interface GenerationRequestBase {
  nodeId: string;
  nodeType: string;
}

// Image generation request
export interface ImageGenerationRequest extends GenerationRequestBase {
  prompt: string;
  provider: 'openai' | 'gemini';
  model?: string;
  size?: string;
  quality?: string;
  style?: string;
}

// Image edit request
export interface ImageEditRequest extends GenerationRequestBase {
  imageUrl: string;
  prompt: string;
  maskUrl?: string;
  provider: 'openai' | 'gemini';
  editType: 'inpaint' | 'outpaint' | 'variation';
}

// Video generation request
export interface VideoGenerationRequest extends GenerationRequestBase {
  imageUrl: string;
  prompt?: string;
  provider: 'gemini' | 'runway';
  duration?: number;
  fps?: number;
}

// Audio generation request
export interface AudioGenerationRequest extends GenerationRequestBase {
  text: string;
  provider: 'openai';
  voice?: string;
  speed?: number;
}

// Generation response
export interface GenerationResponse {
  success: boolean;
  url?: string;
  error?: string;
}

// WebSocket message types
export type WSMessageType =
  | 'execution_start'
  | 'node_start'
  | 'node_progress'
  | 'node_complete'
  | 'node_error'
  | 'execution_complete'
  | 'execution_error';

export interface WSMessage {
  type: WSMessageType;
  jobId: string;
  nodeId?: string;
  data?: Record<string, unknown>;
  error?: string;
  progress?: number;
  timestamp: string;
}
