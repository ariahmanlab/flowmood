import { useCallback } from 'react';
import type { Node } from '@xyflow/react';
import { NODE_TYPES } from 'shared/types/nodes';
import { useFlowStore } from '@/stores/flowStore';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Trash2, Settings2 } from 'lucide-react';

interface PropertiesPanelProps {
  nodeId: string | null;
  nodes: Node[];
}

export function PropertiesPanel({ nodeId, nodes }: PropertiesPanelProps) {
  const { updateNodeData, deleteNode } = useFlowStore();

  const selectedNode = nodeId ? nodes.find((n) => n.id === nodeId) : null;
  const nodeDef = selectedNode?.type ? NODE_TYPES[selectedNode.type] : null;

  const handleChange = useCallback(
    (key: string, value: unknown) => {
      if (nodeId) {
        updateNodeData(nodeId, { [key]: value });
      }
    },
    [nodeId, updateNodeData]
  );

  const handleDelete = useCallback(() => {
    if (nodeId && confirm('Delete this node?')) {
      deleteNode(nodeId);
    }
  }, [nodeId, deleteNode]);

  if (!selectedNode || !nodeDef) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="text-center text-muted-foreground">
          <Settings2 className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Select a node to edit its properties</p>
        </div>
      </div>
    );
  }

  const data = selectedNode.data as Record<string, unknown>;

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold">{nodeDef.label}</h2>
          <p className="text-xs text-muted-foreground">{nodeDef.description}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive"
          onClick={handleDelete}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <Separator className="my-4" />

      <div className="space-y-4">
        {/* Common label field */}
        <div className="space-y-2">
          <Label>Label</Label>
          <Input
            value={(data.label as string) || ''}
            onChange={(e) => handleChange('label', e.target.value)}
            placeholder="Node label"
          />
        </div>

        {/* Node-specific fields based on type */}
        {selectedNode.type === 'textInput' && (
          <>
            <div className="space-y-2">
              <Label>Text</Label>
              <Textarea
                value={(data.text as string) || ''}
                onChange={(e) => handleChange('text', e.target.value)}
                placeholder="Enter your text or prompt..."
                rows={4}
              />
            </div>
          </>
        )}

        {selectedNode.type === 'numberInput' && (
          <>
            <div className="space-y-2">
              <Label>Value: {data.value as number}</Label>
              <Slider
                value={[data.value as number]}
                onValueChange={([value]) => handleChange('value', value)}
                min={(data.min as number) || 0}
                max={(data.max as number) || 100}
                step={(data.step as number) || 1}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Min</Label>
                <Input
                  type="number"
                  value={(data.min as number) || 0}
                  onChange={(e) => handleChange('min', Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label>Max</Label>
                <Input
                  type="number"
                  value={(data.max as number) || 100}
                  onChange={(e) => handleChange('max', Number(e.target.value))}
                />
              </div>
            </div>
          </>
        )}

        {selectedNode.type === 'imageGen' && (
          <>
            <div className="space-y-2">
              <Label>Provider</Label>
              <Select
                value={(data.provider as string) || 'openai'}
                onValueChange={(value) => handleChange('provider', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI (DALL-E 3)</SelectItem>
                  <SelectItem value="gemini">Google (Imagen)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Size</Label>
              <Select
                value={(data.size as string) || '1024x1024'}
                onValueChange={(value) => handleChange('size', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1024x1024">1024 x 1024</SelectItem>
                  <SelectItem value="1792x1024">1792 x 1024</SelectItem>
                  <SelectItem value="1024x1792">1024 x 1792</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quality</Label>
              <Select
                value={(data.quality as string) || 'standard'}
                onValueChange={(value) => handleChange('quality', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="hd">HD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Style</Label>
              <Select
                value={(data.style as string) || 'vivid'}
                onValueChange={(value) => handleChange('style', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vivid">Vivid</SelectItem>
                  <SelectItem value="natural">Natural</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {selectedNode.type === 'imageEdit' && (
          <>
            <div className="space-y-2">
              <Label>Provider</Label>
              <Select
                value={(data.provider as string) || 'openai'}
                onValueChange={(value) => handleChange('provider', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI</SelectItem>
                  <SelectItem value="gemini">Google</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Edit Type</Label>
              <Select
                value={(data.editType as string) || 'inpaint'}
                onValueChange={(value) => handleChange('editType', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inpaint">Inpaint</SelectItem>
                  <SelectItem value="outpaint">Outpaint</SelectItem>
                  <SelectItem value="variation">Variation</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Strength: {((data.strength as number) || 0.8) * 100}%</Label>
              <Slider
                value={[(data.strength as number) || 0.8]}
                onValueChange={([value]) => handleChange('strength', value)}
                min={0}
                max={1}
                step={0.1}
              />
            </div>
          </>
        )}

        {selectedNode.type === 'imageCombine' && (
          <>
            <div className="space-y-2">
              <Label>Mode</Label>
              <Select
                value={(data.mode as string) || 'blend'}
                onValueChange={(value) => handleChange('mode', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blend">Blend</SelectItem>
                  <SelectItem value="overlay">Overlay</SelectItem>
                  <SelectItem value="side-by-side">Side by Side</SelectItem>
                  <SelectItem value="grid">Grid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {data.mode === 'blend' && (
              <div className="space-y-2">
                <Label>Opacity: {((data.blendOpacity as number) || 0.5) * 100}%</Label>
                <Slider
                  value={[(data.blendOpacity as number) || 0.5]}
                  onValueChange={([value]) => handleChange('blendOpacity', value)}
                  min={0}
                  max={1}
                  step={0.1}
                />
              </div>
            )}
          </>
        )}

        {selectedNode.type === 'imageUpscale' && (
          <div className="space-y-2">
            <Label>Scale</Label>
            <Select
              value={String((data.scale as number) || 2)}
              onValueChange={(value) => handleChange('scale', Number(value))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2x</SelectItem>
                <SelectItem value="4">4x</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {selectedNode.type === 'imageToVideo' && (
          <>
            <div className="space-y-2">
              <Label>Provider</Label>
              <Select
                value={(data.provider as string) || 'gemini'}
                onValueChange={(value) => handleChange('provider', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gemini">Google Gemini</SelectItem>
                  <SelectItem value="runway">Runway</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Duration: {(data.duration as number) || 4}s</Label>
              <Slider
                value={[(data.duration as number) || 4]}
                onValueChange={([value]) => handleChange('duration', value)}
                min={1}
                max={10}
                step={1}
              />
            </div>
            <div className="space-y-2">
              <Label>FPS: {(data.fps as number) || 24}</Label>
              <Slider
                value={[(data.fps as number) || 24]}
                onValueChange={([value]) => handleChange('fps', value)}
                min={12}
                max={60}
                step={6}
              />
            </div>
          </>
        )}

        {selectedNode.type === 'frameInterpolation' && (
          <>
            <div className="space-y-2">
              <Label>Frames: {(data.frames as number) || 30}</Label>
              <Slider
                value={[(data.frames as number) || 30]}
                onValueChange={([value]) => handleChange('frames', value)}
                min={10}
                max={120}
                step={5}
              />
            </div>
            <div className="space-y-2">
              <Label>FPS: {(data.fps as number) || 24}</Label>
              <Slider
                value={[(data.fps as number) || 24]}
                onValueChange={([value]) => handleChange('fps', value)}
                min={12}
                max={60}
                step={6}
              />
            </div>
          </>
        )}

        {selectedNode.type === 'textToSpeech' && (
          <>
            <div className="space-y-2">
              <Label>Voice</Label>
              <Select
                value={(data.voice as string) || 'alloy'}
                onValueChange={(value) => handleChange('voice', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alloy">Alloy</SelectItem>
                  <SelectItem value="echo">Echo</SelectItem>
                  <SelectItem value="fable">Fable</SelectItem>
                  <SelectItem value="onyx">Onyx</SelectItem>
                  <SelectItem value="nova">Nova</SelectItem>
                  <SelectItem value="shimmer">Shimmer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Speed: {(data.speed as number) || 1}x</Label>
              <Slider
                value={[(data.speed as number) || 1]}
                onValueChange={([value]) => handleChange('speed', value)}
                min={0.25}
                max={4}
                step={0.25}
              />
            </div>
          </>
        )}

        {selectedNode.type === 'download' && (
          <div className="space-y-2">
            <Label>File Name</Label>
            <Input
              value={(data.fileName as string) || 'output'}
              onChange={(e) => handleChange('fileName', e.target.value)}
              placeholder="File name"
            />
          </div>
        )}

        {/* Preview for generated content */}
        {(data.generatedImageUrl || data.generatedVideoUrl || data.generatedAudioUrl) && (
          <>
            <Separator className="my-4" />
            <div className="space-y-2">
              <Label>Generated Output</Label>
              {data.generatedImageUrl && (
                <img
                  src={data.generatedImageUrl as string}
                  alt="Generated"
                  className="w-full rounded-lg border"
                />
              )}
              {data.generatedVideoUrl && (
                <video
                  src={data.generatedVideoUrl as string}
                  controls
                  className="w-full rounded-lg border"
                />
              )}
              {data.generatedAudioUrl && (
                <audio
                  src={data.generatedAudioUrl as string}
                  controls
                  className="w-full"
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
