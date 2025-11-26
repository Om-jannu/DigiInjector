import { BLOCK_TEMPLATES } from '@/lib/blockTemplates';
import { Card } from './ui/card';
import type { LucideIcon } from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';

function DraggableBlock({ template }: { template: typeof BLOCK_TEMPLATES[0] }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `template-${template.type}`,
    data: { template },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const Icon = template.icon as LucideIcon | undefined;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`p-3 cursor-grab active:cursor-grabbing hover:bg-accent transition-colors ${
        isDragging ? 'opacity-50' : ''
      }`}
      {...listeners}
      {...attributes}
    >
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4" />}
        <span className="text-sm font-medium">{template.label}</span>
      </div>
      {template.description && (
        <p className="text-xs text-muted-foreground mt-1">
          {template.description}
        </p>
      )}
    </Card>
  );
}

export function BlockLibrary() {
  return (
    <div className="space-y-2">
      <h2 className="font-semibold mb-4">Block Library</h2>
      <p className="text-xs text-muted-foreground mb-4">
        Drag blocks to the workflow area
      </p>
      {BLOCK_TEMPLATES.map((template) => (
        <DraggableBlock key={template.type} template={template} />
      ))}
    </div>
  );
}
