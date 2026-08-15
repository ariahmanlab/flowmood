import { memo, useCallback, useRef } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { NODE_TYPES, type HandleType } from 'shared/types/nodes';
import { useFlowStore } from '@/stores/flowStore';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';
import { toast } from '@/components/ui/toaster';
import {
  Type,
  Image,
  Video,
  Volume2,
  Download,
  Upload,
  Hash,
  Wand2,
  Paintbrush,
  Layers,
  ArrowUpCircle,
  Film,
  Mic,
  Eye,
  Loader2,
} from 'lucide-react';

const nodeIcons: Record<string, React.ElementType> = {
  textInput: Type,
  numberInput: Hash,
  imageUpload: Upload,
  imageGen: Wand2,
  imageEdit: Paintbrush,
  imageCombine: Layers,
  imageUpscale: ArrowUpCircle,
  imageToVideo: Film,
  frameInterpolation: Film,
  textToSpeech: Mic,
  preview: Eye,
  download: Download,
};

const categoryColors: Record<string, string> = {
  input: 'border-node-input bg-node-input/10',
  image: 'border-node-image bg-node-image/10',
  video: 'border-node-video bg-node-video/10',
  audio: 'border-node-audio bg-node-audio/10',
  output: 'border-node-output bg-node-output/10',
};

const handleColors: Record<HandleType, string> = {
  text: 'bg-handle-text',
  image: 'bg-handle-image',
  video: 'bg-handle-video',
  audio: 'bg-handle-audio',
  number: 'bg-handle-number',
  any: 'bg-handle-any',
};

interface BaseNodeProps extends NodeProps {
  selected?: boolean;
}

export const BaseNode = memo(({ id, type, data, selected }: BaseNodeProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nodeDef = type ? NODE_TYPES[type] : null;
  const { updateNodeData, executingNodes } = useFlowStore();
  const isExecuting = executingNodes.has(id);

  const Icon = type ? nodeIcons[type] : null;

  const handleFileUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        const response = await api.files.upload(file);
        updateNodeData(id, {
          imageUrl: response.url,
          fileName: response.fileName,
        });
        toast({ title: 'Image uploaded' });
      } catch (error) {
        toast({
          title: 'Upload failed',
          description: error instanceof Error ? error.message : 'Unknown error',
          variant: 'destructive',
        });
      }
    },
    [id, updateNodeData]
  );

  if (!nodeDef) return null;

  const nodeData = data as Record<string, unknown>;

  return (
    <div
      className={cn(
        'min-w-[180px] rounded-lg border-2 bg-card shadow-lg',
        categoryColors[nodeDef.category],
        selected && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
        isExecuting && 'node-executing'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border/50">
        {Icon && <Icon className="w-4 h-4 text-muted-foreground" />}
        <span className="text-sm font-medium truncate">
          {(nodeData.label as string) || nodeDef.label}
        </span>
        {isExecuting && (
          <Loader2 className="w-3 h-3 ml-auto animate-spin text-primary" />
        )}
      </div>

      {/* Content */}
      <div className="p-3 min-h-[40px]">
        {/* Text Input Preview */}
        {type === 'textInput' && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {(nodeData.text as string) || 'No text entered'}
          </p>
        )}

        {/* Number Input Preview */}
        {type === 'numberInput' && (
          <p className="text-lg font-mono font-bold text-center">
            {nodeData.value as number}
          </p>
        )}

        {/* Image Upload */}
        {type === 'imageUpload' && (
          <div>
            {nodeData.imageUrl ? (
              <img
                src={nodeData.imageUrl as string}
                alt="Uploaded"
                className="w-full h-20 object-cover rounded"
              />
            ) : (
              <button
                className="w-full h-16 border-2 border-dashed border-border rounded flex items-center justify-center text-xs text-muted-foreground hover:bg-accent transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Image
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        )}

        {/* Image Generation Preview */}
        {(type === 'imageGen' || type === 'imageEdit' || type === 'imageCombine' || type === 'imageUpscale') && (
          <div>
            {nodeData.generatedImageUrl ? (
              <img
                src={nodeData.generatedImageUrl as string}
                alt="Generated"
                className="w-full h-20 object-cover rounded"
              />
            ) : (
              <div className="w-full h-16 bg-muted rounded flex items-center justify-center">
                <Image className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
          </div>
        )}

        {/* Video Preview */}
        {(type === 'imageToVideo' || type === 'frameInterpolation') && (
          <div>
            {nodeData.generatedVideoUrl ? (
              <video
                src={nodeData.generatedVideoUrl as string}
                className="w-full h-20 object-cover rounded"
                muted
                loop
                autoPlay
              />
            ) : (
              <div className="w-full h-16 bg-muted rounded flex items-center justify-center">
                <Video className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
          </div>
        )}

        {/* Audio Preview */}
        {type === 'textToSpeech' && (
          <div>
            {nodeData.generatedAudioUrl ? (
              <audio
                src={nodeData.generatedAudioUrl as string}
                controls
                className="w-full h-8"
              />
            ) : (
              <div className="w-full h-12 bg-muted rounded flex items-center justify-center">
                <Volume2 className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
          </div>
        )}

        {/* Preview Node */}
        {type === 'preview' && (
          <div>
            {nodeData.previewUrl ? (
              nodeData.previewType === 'video' ? (
                <video
                  src={nodeData.previewUrl as string}
                  className="w-full h-20 object-cover rounded"
                  controls
                />
              ) : nodeData.previewType === 'audio' ? (
                <audio
                  src={nodeData.previewUrl as string}
                  controls
                  className="w-full"
                />
              ) : (
                <img
                  src={nodeData.previewUrl as string}
                  alt="Preview"
                  className="w-full h-20 object-cover rounded"
                />
              )
            ) : (
              <div className="w-full h-16 bg-muted rounded flex items-center justify-center">
                <Eye className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
          </div>
        )}

        {/* Download Node */}
        {type === 'download' && (
          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              {nodeData.fileName || 'output'}.{nodeData.fileType || 'png'}
            </p>
          </div>
        )}
      </div>

      {/* Input Handles */}
      {nodeDef.inputs.map((handle, index) => (
        <Handle
          key={handle.id}
          type="target"
          position={Position.Left}
          id={handle.id}
          className={cn('!w-3 !h-3', handleColors[handle.type])}
          style={{
            top: `${((index + 1) / (nodeDef.inputs.length + 1)) * 100}%`,
          }}
        />
      ))}

      {/* Output Handles */}
      {nodeDef.outputs.map((handle, index) => (
        <Handle
          key={handle.id}
          type="source"
          position={Position.Right}
          id={handle.id}
          className={cn('!w-3 !h-3', handleColors[handle.type])}
          style={{
            top: `${((index + 1) / (nodeDef.outputs.length + 1)) * 100}%`,
          }}
        />
      ))}

      {/* Handle Labels (optional hover tooltips) */}
      {nodeDef.inputs.length > 0 && (
        <div className="absolute -left-1 top-0 h-full pointer-events-none">
          {nodeDef.inputs.map((handle, index) => (
            <div
              key={handle.id}
              className="absolute text-[10px] text-muted-foreground -translate-x-full pr-3"
              style={{
                top: `${((index + 1) / (nodeDef.inputs.length + 1)) * 100}%`,
                transform: 'translateY(-50%) translateX(-100%)',
              }}
            >
              {handle.label}
            </div>
          ))}
        </div>
      )}

      {nodeDef.outputs.length > 0 && (
        <div className="absolute -right-1 top-0 h-full pointer-events-none">
          {nodeDef.outputs.map((handle, index) => (
            <div
              key={handle.id}
              className="absolute text-[10px] text-muted-foreground translate-x-full pl-3"
              style={{
                top: `${((index + 1) / (nodeDef.outputs.length + 1)) * 100}%`,
                transform: 'translateY(-50%)',
              }}
            >
              {handle.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

BaseNode.displayName = 'BaseNode';
