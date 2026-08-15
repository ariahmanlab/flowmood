import { BaseNode } from './BaseNode';

// Node types registry for React Flow
export const nodeTypes = {
  // Input nodes
  textInput: BaseNode,
  numberInput: BaseNode,
  imageUpload: BaseNode,

  // Image nodes
  imageGen: BaseNode,
  imageEdit: BaseNode,
  imageCombine: BaseNode,
  imageUpscale: BaseNode,

  // Video nodes
  imageToVideo: BaseNode,
  frameInterpolation: BaseNode,

  // Audio nodes
  textToSpeech: BaseNode,

  // Output nodes
  preview: BaseNode,
  download: BaseNode,
};
