import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { prisma } from '../lib/prisma.js';
import { getApiKey } from '../routes/settings.js';
import * as ai from './ai/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface WorkflowNode {
  id: string;
  type: string;
  data: Record<string, unknown>;
}

interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle: string;
  targetHandle: string;
}

interface WorkflowData {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

interface NodeResult {
  nodeId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  output?: Record<string, unknown>;
  error?: string;
}

interface ExecutionContext {
  userId: string;
  results: Map<string, NodeResult>;
  onProgress?: (nodeId: string, progress: number) => void;
  onNodeComplete?: (nodeId: string, result: NodeResult) => void;
}

// Topological sort for execution order
function getExecutionOrder(nodes: WorkflowNode[], edges: WorkflowEdge[]): string[] {
  const graph = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  // Initialize
  for (const node of nodes) {
    graph.set(node.id, []);
    inDegree.set(node.id, 0);
  }

  // Build graph
  for (const edge of edges) {
    graph.get(edge.source)?.push(edge.target);
    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
  }

  // Find nodes with no dependencies
  const queue: string[] = [];
  for (const [nodeId, degree] of inDegree) {
    if (degree === 0) {
      queue.push(nodeId);
    }
  }

  // Process
  const order: string[] = [];
  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    order.push(nodeId);

    for (const neighbor of graph.get(nodeId) || []) {
      const newDegree = (inDegree.get(neighbor) || 0) - 1;
      inDegree.set(neighbor, newDegree);
      if (newDegree === 0) {
        queue.push(neighbor);
      }
    }
  }

  return order;
}

// Get input value for a node based on edges
function getInputValue(
  nodeId: string,
  handleId: string,
  edges: WorkflowEdge[],
  results: Map<string, NodeResult>
): unknown {
  const edge = edges.find(
    (e) => e.target === nodeId && e.targetHandle === handleId
  );

  if (!edge) return undefined;

  const sourceResult = results.get(edge.source);
  if (!sourceResult?.output) return undefined;

  return sourceResult.output[edge.sourceHandle];
}

// Execute a single node
async function executeNode(
  node: WorkflowNode,
  edges: WorkflowEdge[],
  context: ExecutionContext
): Promise<NodeResult> {
  const result: NodeResult = {
    nodeId: node.id,
    status: 'running',
  };

  try {
    const data = node.data;

    switch (node.type) {
      case 'textInput': {
        result.output = { text: data.text as string };
        break;
      }

      case 'numberInput': {
        result.output = { number: data.value as number };
        break;
      }

      case 'imageUpload': {
        result.output = { image: data.imageUrl as string };
        break;
      }

      case 'imageGen': {
        const prompt = getInputValue(node.id, 'prompt', edges, context.results) as string;
        if (!prompt) throw new Error('No prompt provided');

        const provider = (data.provider as string) || 'openai';
        const apiKey = await getApiKey(context.userId, provider);
        if (!apiKey) throw new Error(`No API key configured for ${provider}`);

        const imageUrl = await ai.generateImage(
          provider as ai.Provider,
          apiKey,
          prompt,
          {
            size: data.size as '1024x1024' | '1792x1024' | '1024x1792',
            quality: data.quality as 'standard' | 'hd',
            style: data.style as 'vivid' | 'natural',
          }
        );

        result.output = { image: imageUrl };
        break;
      }

      case 'imageEdit': {
        const image = getInputValue(node.id, 'image', edges, context.results) as string;
        const prompt = getInputValue(node.id, 'prompt', edges, context.results) as string;
        const mask = getInputValue(node.id, 'mask', edges, context.results) as string | undefined;

        if (!image) throw new Error('No image provided');
        if (!prompt) throw new Error('No prompt provided');

        const provider = (data.provider as string) || 'openai';
        const apiKey = await getApiKey(context.userId, provider);
        if (!apiKey) throw new Error(`No API key configured for ${provider}`);

        const imageUrl = await ai.editImage(
          provider as ai.Provider,
          apiKey,
          image,
          prompt,
          mask
        );

        result.output = { image: imageUrl };
        break;
      }

      case 'imageToVideo': {
        const image = getInputValue(node.id, 'image', edges, context.results) as string;
        const prompt = getInputValue(node.id, 'prompt', edges, context.results) as string | undefined;

        if (!image) throw new Error('No image provided');

        const provider = (data.provider as string) || 'gemini';
        const apiKey = await getApiKey(context.userId, provider);
        if (!apiKey) throw new Error(`No API key configured for ${provider}`);

        const videoUrl = await ai.generateVideo(
          provider as ai.Provider,
          apiKey,
          image,
          prompt,
          {
            duration: data.duration as number,
            fps: data.fps as number,
          }
        );

        result.output = { video: videoUrl };
        break;
      }

      case 'frameInterpolation': {
        const startFrame = getInputValue(node.id, 'startFrame', edges, context.results) as string;
        const endFrame = getInputValue(node.id, 'endFrame', edges, context.results) as string;

        if (!startFrame) throw new Error('No start frame provided');
        if (!endFrame) throw new Error('No end frame provided');

        const apiKey = await getApiKey(context.userId, 'gemini');
        if (!apiKey) throw new Error('No API key configured for gemini');

        const videoUrl = await ai.interpolateFrames(
          'gemini',
          apiKey,
          startFrame,
          endFrame,
          data.frames as number
        );

        result.output = { video: videoUrl };
        break;
      }

      case 'textToSpeech': {
        const text = getInputValue(node.id, 'text', edges, context.results) as string;
        if (!text) throw new Error('No text provided');

        const apiKey = await getApiKey(context.userId, 'openai');
        if (!apiKey) throw new Error('No API key configured for openai');

        const audioBuffer = await ai.textToSpeech('openai', apiKey, text, {
          voice: data.voice as 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer',
          speed: data.speed as number,
        });

        // Save audio file
        const uploadsDir = path.join(__dirname, '../../uploads');
        const fileName = `tts-${Date.now()}.mp3`;
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, audioBuffer);

        // Save to database
        const file = await prisma.generatedFile.create({
          data: {
            type: 'audio',
            path: fileName,
            fileName: `${data.label || 'speech'}.mp3`,
            size: audioBuffer.length,
            userId: context.userId,
          },
        });

        result.output = { audio: `/api/files/${file.id}` };
        break;
      }

      case 'imageCombine': {
        const image1 = getInputValue(node.id, 'image1', edges, context.results) as string;
        const image2 = getInputValue(node.id, 'image2', edges, context.results) as string;

        if (!image1 || !image2) throw new Error('Both images required');

        // For now, just pass through the first image
        // TODO: Implement actual image combination
        result.output = { image: image1 };
        break;
      }

      case 'imageUpscale': {
        const image = getInputValue(node.id, 'image', edges, context.results) as string;
        if (!image) throw new Error('No image provided');

        // For now, just pass through
        // TODO: Implement actual upscaling
        result.output = { image };
        break;
      }

      case 'preview': {
        const input = getInputValue(node.id, 'input', edges, context.results);
        result.output = { preview: input };
        break;
      }

      case 'download': {
        const input = getInputValue(node.id, 'input', edges, context.results);
        result.output = { file: input, fileName: data.fileName as string };
        break;
      }

      default:
        throw new Error(`Unknown node type: ${node.type}`);
    }

    result.status = 'completed';
  } catch (error) {
    result.status = 'failed';
    result.error = error instanceof Error ? error.message : 'Unknown error';
  }

  return result;
}

// Execute entire workflow
export async function executeWorkflow(
  workflowData: WorkflowData,
  userId: string,
  callbacks?: {
    onProgress?: (nodeId: string, progress: number) => void;
    onNodeComplete?: (nodeId: string, result: NodeResult) => void;
    onComplete?: (results: Map<string, NodeResult>) => void;
    onError?: (error: Error) => void;
  }
): Promise<Map<string, NodeResult>> {
  const context: ExecutionContext = {
    userId,
    results: new Map(),
    onProgress: callbacks?.onProgress,
    onNodeComplete: callbacks?.onNodeComplete,
  };

  try {
    const { nodes, edges } = workflowData;
    const executionOrder = getExecutionOrder(nodes, edges);

    for (const nodeId of executionOrder) {
      const node = nodes.find((n) => n.id === nodeId);
      if (!node) continue;

      const result = await executeNode(node, edges, context);
      context.results.set(nodeId, result);

      if (callbacks?.onNodeComplete) {
        callbacks.onNodeComplete(nodeId, result);
      }

      if (result.status === 'failed') {
        console.error(`Node ${nodeId} failed:`, result.error);
        // Continue with other nodes that don't depend on this one
      }
    }

    if (callbacks?.onComplete) {
      callbacks.onComplete(context.results);
    }

    return context.results;
  } catch (error) {
    if (callbacks?.onError) {
      callbacks.onError(error instanceof Error ? error : new Error('Unknown error'));
    }
    throw error;
  }
}
