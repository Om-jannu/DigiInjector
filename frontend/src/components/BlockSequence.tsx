import { useState } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Trash2, Settings, ArrowDown } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { BlockConfigDialog } from './BlockConfigDialog';
import type { Block } from '@/types';

function SortableBlock({ block }: { block: Block }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const { removeBlock, updateBlock } = useProjectStore();
  const [showConfig, setShowConfig] = useState(false);

  const handleConfigSave = (config: Record<string, any>) => {
    updateBlock(block.id, { config });
  };

  return (
    <>
      <div ref={setNodeRef} style={style} className="relative">
        <Card className="p-4 mb-2">
          <div className="flex items-center gap-3">
            <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
              <div className="w-2 h-8 rounded bg-muted" />
            </div>
            <div className="flex-1">
              <p className="font-medium">{block.label}</p>
              <p className="text-sm text-muted-foreground">
                {block.type}
                {block.type === 'text' && block.config.text && `: "${block.config.text}"`}
                {block.type === 'delay' && block.config.duration && `: ${block.config.duration}ms`}
              </p>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowConfig(true)}
              >
                <Settings className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeBlock(block.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
        <div className="flex justify-center mb-2">
          <ArrowDown className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
      <BlockConfigDialog
        block={block}
        open={showConfig}
        onOpenChange={setShowConfig}
        onSave={handleConfigSave}
      />
    </>
  );
}

export function BlockSequence() {
  const { currentProject } = useProjectStore();
  const { setNodeRef, isOver } = useDroppable({
    id: 'workflow-area',
  });

  if (!currentProject) {
    return null;
  }

  const blocks = currentProject.blocks || [];

  return (
    <div className="h-full" ref={setNodeRef}>
      <h2 className="font-semibold mb-4">Workflow</h2>
      {blocks.length === 0 ? (
        <div
          className={`text-center text-muted-foreground py-12 border-2 border-dashed rounded-lg transition-colors ${
            isOver ? 'border-primary bg-primary/5' : ''
          }`}
        >
          <p>No blocks in workflow.</p>
          <p className="text-sm mt-2">Drag blocks from the library to get started.</p>
        </div>
      ) : (
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {blocks.map((block, index) => (
            <div key={block.id}>
              <SortableBlock block={block} />
              {index === blocks.length - 1 && (
                <div className="flex justify-center mb-2">
                  <div className="w-8 h-8 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">End</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </SortableContext>
      )}
    </div>
  );
}
