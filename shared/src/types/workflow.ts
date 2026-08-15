import type { NodeData } from './nodes';

// React Flow node position
export interface NodePosition {
  x: number;
  y: number;
}

// Workflow node (stored in database)
export interface WorkflowNode {
  id: string;
  type: string;
  position: NodePosition;
  data: NodeData;
}

// Workflow edge (connection between nodes)
export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle: string;
  targetHandle: string;
}

// Complete workflow data structure
export interface WorkflowData {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  viewport?: {
    x: number;
    y: number;
    zoom: number;
  };
}

// Workflow metadata
export interface Workflow {
  id: string;
  name: string;
  data: WorkflowData;
  thumbnail?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// Workflow list item (for listing)
export interface WorkflowListItem {
  id: string;
  name: string;
  thumbnail?: string;
  createdAt: string;
  updatedAt: string;
}

// Create workflow request
export interface CreateWorkflowRequest {
  name: string;
  data: WorkflowData;
}

// Update workflow request
export interface UpdateWorkflowRequest {
  name?: string;
  data?: WorkflowData;
  thumbnail?: string;
}

// Execution status
export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed';

// Node execution result
export interface NodeExecutionResult {
  nodeId: string;
  status: ExecutionStatus;
  output?: Record<string, unknown>;
  error?: string;
  startTime?: string;
  endTime?: string;
}

// Workflow execution job
export interface ExecutionJob {
  id: string;
  workflowId: string;
  status: ExecutionStatus;
  nodeResults: Record<string, NodeExecutionResult>;
  startTime: string;
  endTime?: string;
  error?: string;
}

// Execute workflow request
export interface ExecuteWorkflowRequest {
  workflowData: WorkflowData;
}

// Execute workflow response
export interface ExecuteWorkflowResponse {
  jobId: string;
  status: ExecutionStatus;
}
