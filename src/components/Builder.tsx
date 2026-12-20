"use client";

import { useMemo, useState } from "react";
import { downloadSketch, generateSketch, newLine, type Line } from "@/lib/sketch";
import { buildTimeline } from "@/lib/timeline";
import { TEMPLATES } from "@/lib/templates";
import AddLineForm from "./AddLineForm";
import CompilePanel from "./CompilePanel";
import LineList from "./LineList";
import Timeline from "./Timeline";

export default function Builder() {
  const [lines, setLines] = useState<Line[]>([]);

  const [sweep, setSweep] = useState(0);
  const timeline = useMemo(() => buildTimeline(lines), [lines]);
  const loadTemplate = (id: string) => {
    const template = TEMPLATES.find((t) => t.id === id);
    if (template) {
      setLines(template.lines.map(newLine));
      setSweep((n) => n + 1);
    }
  };

  const sketch = generateSketch(lines);

  return (
    <div>
      <h2 className="display mb-2 mt-2 text-ink">A payload is a sequence of timed events.</h2>
      <p className="mb-6 max-w-[62ch] text-sm text-dim">
        Pick actions or a template, then compile in this tab. No Arduino IDE, no C.
      </p>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => downloadSketch(lines)}
        >
          Download .ino File
        </button>
        <button type="button" className="btn btn-danger" onClick={() => setLines([])}>
          Clear Screen
        </button>
        <select
          aria-label="Load a template"
          className="field w-full sm:ml-auto sm:w-72"
          value=""
          onChange={(e) => loadTemplate(e.target.value)}
        >
          <option value="">Load a template...</option>
          {TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.description})
            </option>
          ))}
        </select>
      </div>

      <Timeline timeline={timeline} sweepKey={sweep} />
      <AddLineForm onAdd={(line) => setLines((prev) => [...prev, line])} />

      <div className="overflow-hidden rounded-panel border border-line bg-panel">
        <div className="data flex h-9 items-center border-b border-line px-4 text-dim sm:px-5" aria-hidden="true">
          generated_code.ino
        </div>
        <div className="overflow-x-auto p-4 font-mono text-[0.8125rem] leading-[1.7] sm:p-5">
          <pre className="text-dim">{'#include "DigiKeyboard.h"\n\nvoid setup() {'}</pre>
          <LineList lines={lines} onChange={setLines} />
          <pre className="text-dim">{"}\n\nvoid loop() {\n  // Nothing to do here\n}"}</pre>
        </div>
      </div>

      <CompilePanel key={sketch} sketch={sketch} disabled={lines.length === 0} />
    </div>
  );
}
