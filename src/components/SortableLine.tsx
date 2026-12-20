"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { generateLine, type Line } from "@/lib/sketch";

function render(line: Line): string {
  try {
    return generateLine(line);
  } catch {
    return " // invalid line";
  }
}

export default function SortableLine({ line, onDelete }: { line: Line; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: line.id });

  const code = render(line);
  return (
    <li
      ref={setNodeRef}
      data-fn={code === " // invalid line" ? "invalid" : line.fn}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`row-in flex min-h-9 min-w-0 items-center gap-2 rounded-control px-2 py-0.5 ${
        isDragging
          ? "relative z-10 bg-raised outline outline-1 outline-accent shadow-[0_10px_24px_-12px_rgb(0_0_0/0.6)]"
          : "hover:bg-raised"
      }`}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="flex size-9 shrink-0 cursor-grab touch-none sm:size-7 items-center justify-center rounded-control text-faint transition-colors hover:text-ink active:cursor-grabbing"
        >
          <svg aria-hidden="true" width="10" height="16" viewBox="0 0 10 16" fill="currentColor">
            <circle cx="2" cy="3" r="1.5" />
            <circle cx="8" cy="3" r="1.5" />
            <circle cx="2" cy="8" r="1.5" />
            <circle cx="8" cy="8" r="1.5" />
            <circle cx="2" cy="13" r="1.5" />
            <circle cx="8" cy="13" r="1.5" />
          </svg>
        </button>
        <code className="overflow-x-auto whitespace-pre text-ink">{code}</code>
      </span>
      <button
        type="button"
        onClick={() => onDelete(line.id)}
        aria-label="Delete line"
        className="flex size-9 shrink-0 items-center justify-center rounded-control text-faint sm:size-7 transition-colors hover:bg-danger-tint hover:text-danger"
      >
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <path d="M2 2l8 8M10 2l-8 8" />
        </svg>
      </button>
    </li>
  );
}
