import { create } from 'zustand';
import {
  Node,
  Edge,
  Connection,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
} from '@xyflow/react';
import { NODE_TYPES, isConnectionValid, type HandleType } from 'shared/types/nodes';
import type { WorkflowData } from 'shared/types/workflow';
import { generateId } from '@/lib/utils';

interface FlowState {
  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;
  isExecuting: boolean;
  executingNodes: Set<string>;

  // Node operations
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (type: string, position: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Record<string, unknown>) => void;
  deleteNode: (nodeId: string) => void;
  deleteEdge: (edgeId: string) => void;
  selectNode: (nodeId: string | null) => void;

  // Workflow operations
  loadWorkflow: (data: WorkflowData) => void;
  getWorkflowData: () => WorkflowData;
  clearWorkflow: () => void;

  // Execution
  setExecuting: (executing: boolean) => void;
  setNodeExecuting: (nodeId: string, executing: boolean) => void;
}

// Get handle type color class
export const getHandleColor = (type: HandleType): string => {
  const colors: Record<HandleType, string> = {
    text: 'bg-handle-text',
    image: 'bg-handle-image',
    video: 'bg-handle-video',
    audio: 'bg-handle-audio',
    number: 'bg-handle-number',
    any: 'bg-handle-any',
  };
  return colors[type] || colors.any;
};

export const useFlowStore = create<FlowState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  isExecuting: false,
  executingNodes: new Set(),

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },

  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },

  onConnect: (connection) => {
    // Validate connection types
    const sourceNode = get().nodes.find((n) => n.id === connection.source);
    const targetNode = get().nodes.find((n) => n.id === connection.target);

    if (!sourceNode || !targetNode) return;

    const sourceNodeDef = NODE_TYPES[sourceNode.type!];
    const targetNodeDef = NODE_TYPES[targetNode.type!];

    if (!sourceNodeDef || !targetNodeDef) return;

    const sourceHandle = sourceNodeDef.outputs.find(
      (h) => h.id === connection.sourceHandle
    );
    const targetHandle = targetNodeDef.inputs.find(
      (h) => h.id === connection.targetHandle
    );

    if (!sourceHandle || !targetHandle) return;

    // Check if types are compatible
    if (!isConnectionValid(sourceHandle.type, targetHandle.type)) {
      console.warn('Invalid connection: type mismatch');
      return;
    }

    // Create edge with type-based styling
    const newEdge: Edge = {
      ...connection,
      id: `e-${connection.source}-${connection.target}-${generateId()}`,
      type: 'smoothstep',
      animated: true,
      style: {
        stroke: `hsl(var(--handle-${sourceHandle.type}))`,
      },
    } as Edge;

    set({
      edges: addEdge(newEdge, get().edges),
    });
  },

  addNode: (type, position) => {
    const nodeDef = NODE_TYPES[type];
    if (!nodeDef) return;

    const newNode: Node = {
      id: `node-${generateId()}`,
      type,
      position,
      data: { ...nodeDef.defaultData },
    };

    set({
      nodes: [...get().nodes, newNode],
    });
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...data } }
          : node
      ),
    });
  },

  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((n) => n.id !== nodeId),
      edges: get().edges.filter(
        (e) => e.source !== nodeId && e.target !== nodeId
      ),
      selectedNodeId:
        get().selectedNodeId === nodeId ? null : get().selectedNodeId,
    });
  },

  deleteEdge: (edgeId) => {
    set({
      edges: get().edges.filter((e) => e.id !== edgeId),
    });
  },

  selectNode: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  loadWorkflow: (data) => {
    set({
      nodes: data.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: n.data,
      })),
      edges: data.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle,
        targetHandle: e.targetHandle,
        type: 'smoothstep',
        animated: true,
      })),
      selectedNodeId: null,
    });
  },

  getWorkflowData: () => {
    const { nodes, edges } = get();
    return {
      nodes: nodes.map((n) => ({
        id: n.id,
        type: n.type!,
        position: n.position,
        data: n.data,
      })),
      edges: edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle || '',
        targetHandle: e.targetHandle || '',
      })),
    };
  },

  clearWorkflow: () => {
    set({
      nodes: [],
      edges: [],
      selectedNodeId: null,
    });
  },

  setExecuting: (executing) => {
    set({ isExecuting: executing });
    if (!executing) {
      set({ executingNodes: new Set() });
    }
  },

  setNodeExecuting: (nodeId, executing) => {
    const executingNodes = new Set(get().executingNodes);
    if (executing) {
      executingNodes.add(nodeId);
    } else {
      executingNodes.delete(nodeId);
    }
    set({ executingNodes });
  },
}));
