import { useState } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useProjectStore } from '@/stores/projectStore';
import { BlockLibrary } from './BlockLibrary';
import { WorkflowCanvas } from './WorkflowCanvas';
import { Card } from './ui/card';
import { BLOCK_TEMPLATES } from '@/lib/blockTemplates';
import type { Block } from '@/types';

export function NoCodeBuilder() {
  const { currentProject, reorderBlocks, addBlock } = useProjectStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  );

  if (!currentProject) {
    return null;
  }

  const blocks = currentProject.blocks || [];

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    // Check if dragging from template library to workflow canvas
    if (typeof active.id === 'string' && active.id.startsWith('template-') && over.id === 'workflow-canvas') {
      const templateType = active.id.replace('template-', '');
      const template = BLOCK_TEMPLATES.find((t) => t.type === templateType);
      if (template) {
        const newBlock: Block = {
          id: `block-${Date.now()}-${Math.random()}`,
          type: template.type,
          label: template.label,
          config: { ...template.defaultConfig },
          order: Date.now(),
        };
        addBlock(newBlock);
      }
      return;
    }

    // Reorder existing blocks within workflow
    if (over.id !== 'workflow-canvas' && active.id !== over.id) {
      const oldIndex = blocks.findIndex((b) => b.id === active.id);
      const newIndex = blocks.findIndex((b) => b.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const newBlocks = arrayMove(blocks, oldIndex, newIndex);
        reorderBlocks(newBlocks);
      }
    }
  };

  const activeTemplate = activeId && activeId.startsWith('template-')
    ? BLOCK_TEMPLATES.find((t) => `template-${t.type}` === activeId)
    : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex-1 flex overflow-hidden">
        <div className="w-64 border-r p-4 overflow-y-auto bg-muted/30">
          <BlockLibrary />
        </div>
        <div className="flex-1 p-4 overflow-hidden">
          <WorkflowCanvas />
        </div>
      </div>
      <DragOverlay>
        {activeTemplate && (
          <Card className="p-4 opacity-90 shadow-lg">
            <p className="font-medium">{activeTemplate.label}</p>
          </Card>
        )}
      </DragOverlay>
    </DndContext>
  );
}
