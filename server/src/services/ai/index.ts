import * as openai from './openai.js';
import * as gemini from './gemini.js';

export type Provider = 'openai' | 'gemini';

export interface ImageGenerationOptions {
  size?: '1024x1024' | '1792x1024' | '1024x1792';
  quality?: 'standard' | 'hd';
  style?: 'vivid' | 'natural';
  aspectRatio?: '1:1' | '16:9' | '9:16';
}

export interface VideoGenerationOptions {
  duration?: number;
  fps?: number;
}

export interface TTSOptions {
  voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  speed?: number;
}

export async function generateImage(
  provider: Provider,
  apiKey: string,
  prompt: string,
  options: ImageGenerationOptions = {}
): Promise<string> {
  switch (provider) {
    case 'openai':
      return openai.generateImage(apiKey, prompt, options);
    case 'gemini':
      return gemini.generateImage(apiKey, prompt, options);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

export async function editImage(
  provider: Provider,
  apiKey: string,
  imageUrl: string,
  prompt: string,
  maskUrl?: string
): Promise<string> {
  switch (provider) {
    case 'openai':
      return openai.editImage(apiKey, imageUrl, prompt, maskUrl);
    case 'gemini':
      // Gemini doesn't have native image editing, use alternative approach
      throw new Error('Gemini image editing not supported');
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

export async function generateVideo(
  provider: Provider,
  apiKey: string,
  imageUrl: string,
  prompt?: string,
  options: VideoGenerationOptions = {}
): Promise<string> {
  switch (provider) {
    case 'gemini':
      return gemini.generateVideo(apiKey, imageUrl, prompt, options);
    default:
      throw new Error(`Video generation not supported for provider: ${provider}`);
  }
}

export async function textToSpeech(
  provider: Provider,
  apiKey: string,
  text: string,
  options: TTSOptions = {}
): Promise<Buffer> {
  switch (provider) {
    case 'openai':
      return openai.textToSpeech(apiKey, text, options);
    default:
      throw new Error(`TTS not supported for provider: ${provider}`);
  }
}

export async function analyzeImage(
  provider: Provider,
  apiKey: string,
  imageUrl: string,
  prompt: string
): Promise<string> {
  switch (provider) {
    case 'openai':
      return openai.analyzeImage(apiKey, imageUrl, prompt);
    case 'gemini':
      return gemini.analyzeImage(apiKey, imageUrl, prompt);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

export async function interpolateFrames(
  provider: Provider,
  apiKey: string,
  startFrameUrl: string,
  endFrameUrl: string,
  frames: number
): Promise<string> {
  switch (provider) {
    case 'gemini':
      return gemini.interpolateFrames(apiKey, startFrameUrl, endFrameUrl, frames);
    default:
      throw new Error(`Frame interpolation not supported for provider: ${provider}`);
  }
}
