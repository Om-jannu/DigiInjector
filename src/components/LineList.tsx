"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Line } from "@/lib/sketch";
import SortableLine from "./SortableLine";

export default function LineList({
  lines,
  onChange,
}: {
  lines: Line[];
  onChange: (lines: Line[]) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = lines.findIndex((l) => l.id === active.id);
    const to = lines.findIndex((l) => l.id === over.id);
    if (from < 0 || to < 0) return;
    onChange(arrayMove(lines, from, to));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={lines.map((l) => l.id)} strategy={verticalListSortingStrategy}>
        <ul className="line-list">
          {lines.map((line) => (
            <SortableLine key={line.id} line={line} onDelete={(id) => onChange(lines.filter((l) => l.id !== id))} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
