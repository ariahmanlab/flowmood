import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useFlowStore } from '@/stores/flowStore';
import { useAuthStore } from '@/stores/authStore';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toaster';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { NodePalette } from '@/components/panels/NodePalette';
import { PropertiesPanel } from '@/components/panels/PropertiesPanel';
import { nodeTypes } from '@/components/nodes';

import {
  Save,
  Play,
  FolderOpen,
  Settings,
  Loader2,
  Sparkles,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

function EditorContent() {
  const { workflowId } = useParams();
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    selectedNodeId,
    selectNode,
    loadWorkflow,
    getWorkflowData,
    clearWorkflow,
    isExecuting,
    setExecuting,
  } = useFlowStore();

  const [workflowName, setWorkflowName] = useState('Untitled Workflow');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showPalette, setShowPalette] = useState(true);
  const [showProperties, setShowProperties] = useState(true);

  // Load workflow if ID is provided
  useEffect(() => {
    if (workflowId) {
      loadWorkflowById(workflowId);
    } else {
      clearWorkflow();
      setWorkflowName('Untitled Workflow');
    }
  }, [workflowId]);

  const loadWorkflowById = async (id: string) => {
    setIsLoading(true);
    try {
      const workflow = await api.workflows.get(id);
      setWorkflowName(workflow.name);
      loadWorkflow(workflow.data);
    } catch (error) {
      toast({
        title: 'Failed to load workflow',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!workflowName.trim()) {
      toast({
        title: 'Please enter a workflow name',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      const data = getWorkflowData();
      if (workflowId) {
        await api.workflows.update(workflowId, { name: workflowName, data });
        toast({ title: 'Workflow saved' });
      } else {
        const workflow = await api.workflows.create(workflowName, data);
        navigate(`/editor/${workflow.id}`, { replace: true });
        toast({ title: 'Workflow created' });
      }
      setShowSaveDialog(false);
    } catch (error) {
      toast({
        title: 'Failed to save workflow',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRun = async () => {
    if (nodes.length === 0) {
      toast({
        title: 'No nodes to execute',
        description: 'Add some nodes to your workflow first',
        variant: 'destructive',
      });
      return;
    }

    setExecuting(true);
    try {
      const data = getWorkflowData();
      const { jobId } = await api.execute.run(data);
      toast({ title: 'Workflow started', description: `Job ID: ${jobId}` });
      // TODO: Implement WebSocket for real-time updates
    } catch (error) {
      toast({
        title: 'Failed to run workflow',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setExecuting(false);
    }
  };

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      const reactFlowBounds = document.querySelector('.react-flow')?.getBoundingClientRect();
      if (!reactFlowBounds) return;

      const position = {
        x: event.clientX - reactFlowBounds.left - 100,
        y: event.clientY - reactFlowBounds.top - 20,
      };

      addNode(type, position);
    },
    [addNode]
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const handlePaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <Link to="/workflows" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg bg-gradient-to-r from-primary to-pink-500 bg-clip-text text-transparent hidden sm:inline">
              FlowMood
            </span>
          </Link>
          <div className="h-6 w-px bg-border hidden sm:block" />
          <span className="text-sm text-muted-foreground truncate max-w-[200px]">
            {workflowName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:flex"
            onClick={() => setShowSaveDialog(true)}
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button
            size="sm"
            onClick={handleRun}
            disabled={isExecuting}
            className="hidden sm:flex"
          >
            {isExecuting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Play className="h-4 w-4 mr-2" />
            )}
            Run
          </Button>
          <div className="h-6 w-px bg-border hidden sm:block" />
          <Button variant="ghost" size="icon" asChild>
            <Link to="/workflows">
              <FolderOpen className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link to="/settings">
              <Settings className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Node Palette */}
        <div
          className={`${
            showPalette ? 'w-64' : 'w-0'
          } border-r bg-card transition-all duration-200 overflow-hidden shrink-0`}
        >
          <NodePalette />
        </div>

        {/* Canvas */}
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={handleNodeClick}
            onPaneClick={handlePaneClick}
            onDragOver={onDragOver}
            onDrop={onDrop}
            nodeTypes={nodeTypes}
            fitView
            snapToGrid
            snapGrid={[15, 15]}
            className="bg-background"
          >
            <Background gap={15} size={1} color="hsl(var(--border))" />
            <Controls className="!bg-card !border-border" />
            <MiniMap
              className="!bg-card !border-border"
              nodeColor={(node) => {
                const category = node.type?.includes('input')
                  ? 'input'
                  : node.type?.includes('image')
                  ? 'image'
                  : node.type?.includes('video')
                  ? 'video'
                  : node.type?.includes('audio')
                  ? 'audio'
                  : 'output';
                return `hsl(var(--node-${category}))`;
              }}
            />

            {/* Toggle Buttons */}
            <Panel position="top-left">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowPalette(!showPalette)}
              >
                {showPalette ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </Panel>

            <Panel position="top-right">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowProperties(!showProperties)}
              >
                {showProperties ? <X className="h-4 w-4" /> : <Settings className="h-4 w-4" />}
              </Button>
            </Panel>

            {/* Mobile Actions */}
            <Panel position="bottom-center" className="sm:hidden">
              <div className="flex gap-2 bg-card p-2 rounded-lg border shadow-lg">
                <Button variant="outline" size="sm" onClick={() => setShowSaveDialog(true)}>
                  <Save className="h-4 w-4" />
                </Button>
                <Button size="sm" onClick={handleRun} disabled={isExecuting}>
                  {isExecuting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </Panel>
          </ReactFlow>
        </div>

        {/* Right Panel - Properties */}
        <div
          className={`${
            showProperties ? 'w-72' : 'w-0'
          } border-l bg-card transition-all duration-200 overflow-hidden shrink-0`}
        >
          <PropertiesPanel
            nodeId={selectedNodeId}
            nodes={nodes}
          />
        </div>
      </div>

      {/* Save Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Workflow</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Workflow name"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function Editor() {
  return (
    <ReactFlowProvider>
      <EditorContent />
    </ReactFlowProvider>
  );
}
