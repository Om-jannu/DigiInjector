import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Timeline from "@/components/Timeline";
import { newLine } from "@/lib/sketch";
import { TEMPLATES } from "@/lib/templates";
import { CAPTION_BASE, buildTimeline } from "@/lib/timeline";

const html = (id: string | null, sweepKey = 0) => {
  const lines = id ? TEMPLATES.find((t) => t.id === id)!.lines.map(newLine) : [];
  return renderToStaticMarkup(createElement(Timeline, { timeline: buildTimeline(lines), sweepKey }));
};

describe("Timeline component", () => {
  it("is one named region with one focusable group and hidden drawing", () => {
    const m = html("notepad-message");
    expect(m).toContain('aria-label="Timeline preview"');
    expect(m.match(/role="group"/g)).toHaveLength(1);
    expect(m.match(/tabindex="0"/g)).toHaveLength(1);
    expect(m).toContain('aria-hidden="true" class="tl-inner"');
    const id = /aria-labelledby="([^"]+)"/.exec(m)![1];
    expect(m).toContain(`id="${id}"`);
    for (const bad of ['role="img"', 'role="list"', 'role="listitem"', 'role="progressbar"', 'role="alert"', "Delete line", "Drag to reorder"]) {
      expect(m).not.toContain(bad);
    }
    expect(m).not.toContain("translateX(-100%)");
  });

  it("sizes the grid and lane", () => {
    const m = html("notepad-message");
    expect(m.match(/minmax\(0, /g)).toHaveLength(8);
    expect(m).toContain("max(946.75px, min(100%, 1623px))");
    expect(html("lock-screen")).toContain("max(252px, min(100%, 432px))");
  });

  it("renders empty state and playhead only after a template load", () => {
    const empty = html(null);
    expect(empty).toContain("No events yet. Add an action or load a template to see it here.");
    expect(empty).not.toContain("minmax(");
    expect(empty).toContain("0 events");
    expect(html("lock-screen")).not.toContain("tl-playhead");
    expect(html("lock-screen", 2)).toContain("tl-playhead");
  });

  it("shows captions, compression note only when needed", () => {
    const m = html("notepad-message").replaceAll("&#x27;", "'");
    expect(m).toContain(CAPTION_BASE);
    expect(m).not.toContain("compressed (//)");
    expect(m).toContain("Wait labels are rounded");
    const long = renderToStaticMarkup(
      createElement(Timeline, {
        timeline: buildTimeline([newLine({ fn: "delay", value: "5000" })]),
        sweepKey: 0,
      }),
    );
    expect(long).toContain("Delays over 2 s are compressed (//).");
  });
});
