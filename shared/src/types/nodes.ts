// Handle types for node connections
export type HandleType = 'text' | 'image' | 'video' | 'audio' | 'number' | 'any';

// Base handle definition
export interface HandleDefinition {
  id: string;
  type: HandleType;
  label: string;
  required?: boolean;
}

// Node categories
export type NodeCategory = 'input' | 'image' | 'video' | 'audio' | 'output' | 'utility';

// Base node type definition
export interface NodeTypeDefinition {
  type: string;
  label: string;
  category: NodeCategory;
  description: string;
  inputs: HandleDefinition[];
  outputs: HandleDefinition[];
  defaultData: Record<string, unknown>;
}

// Node data stored in React Flow
export interface BaseNodeData {
  label: string;
  [key: string]: unknown;
}

// Text Input Node
export interface TextInputNodeData extends BaseNodeData {
  text: string;
  placeholder?: string;
}

// Number Input Node
export interface NumberInputNodeData extends BaseNodeData {
  value: number;
  min?: number;
  max?: number;
  step?: number;
}

// Image Upload Node
export interface ImageUploadNodeData extends BaseNodeData {
  imageUrl?: string;
  fileName?: string;
}

// Image Generate Node
export interface ImageGenNodeData extends BaseNodeData {
  provider: 'openai' | 'gemini';
  model: string;
  size: '1024x1024' | '1792x1024' | '1024x1792';
  quality: 'standard' | 'hd';
  style?: 'vivid' | 'natural';
  generatedImageUrl?: string;
}

// Image Edit Node
export interface ImageEditNodeData extends BaseNodeData {
  provider: 'openai' | 'gemini';
  editType: 'inpaint' | 'outpaint' | 'variation';
  strength?: number;
  generatedImageUrl?: string;
}

// Image Combine Node
export interface ImageCombineNodeData extends BaseNodeData {
  mode: 'blend' | 'overlay' | 'side-by-side' | 'grid';
  blendOpacity?: number;
  generatedImageUrl?: string;
}

// Image Upscale Node
export interface ImageUpscaleNodeData extends BaseNodeData {
  scale: 2 | 4;
  generatedImageUrl?: string;
}

// Image to Video Node
export interface ImageToVideoNodeData extends BaseNodeData {
  provider: 'gemini' | 'runway';
  duration: number;
  fps: number;
  generatedVideoUrl?: string;
}

// Frame Interpolation Node
export interface FrameInterpolationNodeData extends BaseNodeData {
  frames: number;
  fps: number;
  generatedVideoUrl?: string;
}

// Text to Speech Node
export interface TextToSpeechNodeData extends BaseNodeData {
  provider: 'openai';
  voice: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  speed: number;
  generatedAudioUrl?: string;
}

// Preview Node
export interface PreviewNodeData extends BaseNodeData {
  previewType?: 'image' | 'video' | 'audio' | 'text';
  previewUrl?: string;
  previewText?: string;
}

// Download Node
export interface DownloadNodeData extends BaseNodeData {
  fileName?: string;
  fileType?: string;
  fileUrl?: string;
}

// Union type for all node data
export type NodeData =
  | TextInputNodeData
  | NumberInputNodeData
  | ImageUploadNodeData
  | ImageGenNodeData
  | ImageEditNodeData
  | ImageCombineNodeData
  | ImageUpscaleNodeData
  | ImageToVideoNodeData
  | FrameInterpolationNodeData
  | TextToSpeechNodeData
  | PreviewNodeData
  | DownloadNodeData;

// Node type registry
export const NODE_TYPES: Record<string, NodeTypeDefinition> = {
  // Input Nodes
  textInput: {
    type: 'textInput',
    label: 'Text Input',
    category: 'input',
    description: 'Input text or prompt',
    inputs: [],
    outputs: [{ id: 'text', type: 'text', label: 'Text' }],
    defaultData: { label: 'Text Input', text: '', placeholder: 'Enter your prompt...' },
  },
  numberInput: {
    type: 'numberInput',
    label: 'Number',
    category: 'input',
    description: 'Input a numeric value',
    inputs: [],
    outputs: [{ id: 'number', type: 'number', label: 'Number' }],
    defaultData: { label: 'Number', value: 0, min: 0, max: 100, step: 1 },
  },
  imageUpload: {
    type: 'imageUpload',
    label: 'Image Upload',
    category: 'input',
    description: 'Upload an image file',
    inputs: [],
    outputs: [{ id: 'image', type: 'image', label: 'Image' }],
    defaultData: { label: 'Image Upload' },
  },

  // Image Nodes
  imageGen: {
    type: 'imageGen',
    label: 'Image Generate',
    category: 'image',
    description: 'Generate image from text prompt',
    inputs: [
      { id: 'prompt', type: 'text', label: 'Prompt', required: true },
    ],
    outputs: [{ id: 'image', type: 'image', label: 'Image' }],
    defaultData: {
      label: 'Image Generate',
      provider: 'openai',
      model: 'dall-e-3',
      size: '1024x1024',
      quality: 'standard',
      style: 'vivid',
    },
  },
  imageEdit: {
    type: 'imageEdit',
    label: 'Image Edit',
    category: 'image',
    description: 'Edit image with AI',
    inputs: [
      { id: 'image', type: 'image', label: 'Image', required: true },
      { id: 'prompt', type: 'text', label: 'Prompt', required: true },
      { id: 'mask', type: 'image', label: 'Mask' },
    ],
    outputs: [{ id: 'image', type: 'image', label: 'Image' }],
    defaultData: {
      label: 'Image Edit',
      provider: 'openai',
      editType: 'inpaint',
      strength: 0.8,
    },
  },
  imageCombine: {
    type: 'imageCombine',
    label: 'Image Combine',
    category: 'image',
    description: 'Combine two images',
    inputs: [
      { id: 'image1', type: 'image', label: 'Image 1', required: true },
      { id: 'image2', type: 'image', label: 'Image 2', required: true },
    ],
    outputs: [{ id: 'image', type: 'image', label: 'Image' }],
    defaultData: {
      label: 'Image Combine',
      mode: 'blend',
      blendOpacity: 0.5,
    },
  },
  imageUpscale: {
    type: 'imageUpscale',
    label: 'Image Upscale',
    category: 'image',
    description: 'Upscale image resolution',
    inputs: [
      { id: 'image', type: 'image', label: 'Image', required: true },
    ],
    outputs: [{ id: 'image', type: 'image', label: 'Image' }],
    defaultData: {
      label: 'Image Upscale',
      scale: 2,
    },
  },

  // Video Nodes
  imageToVideo: {
    type: 'imageToVideo',
    label: 'Image to Video',
    category: 'video',
    description: 'Generate video from image',
    inputs: [
      { id: 'image', type: 'image', label: 'Image', required: true },
      { id: 'prompt', type: 'text', label: 'Prompt' },
    ],
    outputs: [{ id: 'video', type: 'video', label: 'Video' }],
    defaultData: {
      label: 'Image to Video',
      provider: 'gemini',
      duration: 4,
      fps: 24,
    },
  },
  frameInterpolation: {
    type: 'frameInterpolation',
    label: 'Frame Interpolation',
    category: 'video',
    description: 'Animate between two frames',
    inputs: [
      { id: 'startFrame', type: 'image', label: 'Start Frame', required: true },
      { id: 'endFrame', type: 'image', label: 'End Frame', required: true },
    ],
    outputs: [{ id: 'video', type: 'video', label: 'Video' }],
    defaultData: {
      label: 'Frame Interpolation',
      frames: 30,
      fps: 24,
    },
  },

  // Audio Nodes
  textToSpeech: {
    type: 'textToSpeech',
    label: 'Text to Speech',
    category: 'audio',
    description: 'Convert text to speech',
    inputs: [
      { id: 'text', type: 'text', label: 'Text', required: true },
    ],
    outputs: [{ id: 'audio', type: 'audio', label: 'Audio' }],
    defaultData: {
      label: 'Text to Speech',
      provider: 'openai',
      voice: 'alloy',
      speed: 1.0,
    },
  },

  // Output Nodes
  preview: {
    type: 'preview',
    label: 'Preview',
    category: 'output',
    description: 'Preview any media type',
    inputs: [
      { id: 'input', type: 'any', label: 'Input', required: true },
    ],
    outputs: [],
    defaultData: { label: 'Preview' },
  },
  download: {
    type: 'download',
    label: 'Download',
    category: 'output',
    description: 'Download generated file',
    inputs: [
      { id: 'input', type: 'any', label: 'Input', required: true },
    ],
    outputs: [],
    defaultData: { label: 'Download', fileName: 'output' },
  },
};

// Get nodes by category
export const getNodesByCategory = (category: NodeCategory): NodeTypeDefinition[] => {
  return Object.values(NODE_TYPES).filter((node) => node.category === category);
};

// Check if connection is valid based on handle types
export const isConnectionValid = (sourceType: HandleType, targetType: HandleType): boolean => {
  if (targetType === 'any') return true;
  if (sourceType === 'any') return true;
  return sourceType === targetType;
};
