import { NODE_TYPES, type NodeCategory, getNodesByCategory } from 'shared/types/nodes';
import { cn } from '@/lib/utils';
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
} from 'lucide-react';

const categoryConfig: Record<
  NodeCategory,
  { label: string; color: string; icon: React.ElementType }
> = {
  input: { label: 'Input', color: 'bg-node-input', icon: Upload },
  image: { label: 'Image', color: 'bg-node-image', icon: Image },
  video: { label: 'Video', color: 'bg-node-video', icon: Video },
  audio: { label: 'Audio', color: 'bg-node-audio', icon: Volume2 },
  output: { label: 'Output', color: 'bg-node-output', icon: Download },
  utility: { label: 'Utility', color: 'bg-muted', icon: Wand2 },
};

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

interface DraggableNodeProps {
  type: string;
  label: string;
  description: string;
  category: NodeCategory;
}

function DraggableNode({ type, label, description, category }: DraggableNodeProps) {
  const config = categoryConfig[category];
  const Icon = nodeIcons[type] || config.icon;

  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow', type);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className={cn(
        'p-3 rounded-lg border bg-card hover:bg-accent cursor-grab active:cursor-grabbing transition-colors',
        'flex items-start gap-3'
      )}
      draggable
      onDragStart={onDragStart}
    >
      <div
        className={cn(
          'w-8 h-8 rounded-md flex items-center justify-center shrink-0',
          config.color
        )}
      >
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div className="min-w-0">
        <p className="font-medium text-sm">{label}</p>
        <p className="text-xs text-muted-foreground truncate">{description}</p>
      </div>
    </div>
  );
}

export function NodePalette() {
  const categories: NodeCategory[] = ['input', 'image', 'video', 'audio', 'output'];

  return (
    <div className="h-full overflow-y-auto p-4">
      <h2 className="font-semibold mb-4">Nodes</h2>
      <p className="text-xs text-muted-foreground mb-4">
        Drag and drop nodes to the canvas
      </p>

      <div className="space-y-6">
        {categories.map((category) => {
          const config = categoryConfig[category];
          const nodes = getNodesByCategory(category);

          if (nodes.length === 0) return null;

          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-2">
                <div
                  className={cn(
                    'w-3 h-3 rounded-full',
                    config.color
                  )}
                />
                <span className="text-xs font-medium uppercase text-muted-foreground">
                  {config.label}
                </span>
              </div>
              <div className="space-y-2">
                {nodes.map((node) => (
                  <DraggableNode
                    key={node.type}
                    type={node.type}
                    label={node.label}
                    description={node.description}
                    category={node.category}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
