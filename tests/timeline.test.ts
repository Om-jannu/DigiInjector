import { describe, expect, it } from "vitest";
import { MAX_DELAY_MS, newLine, type Line } from "@/lib/sketch";
import { TEMPLATES } from "@/lib/templates";
import { KEY_OPTIONS, MOD_OPTIONS } from "@/lib/keys";
import {
  LANE_FIT_PX,
  PX_PER_UNIT_MIN,
  buildTimeline,
  describeTimeline,
  formatDuration,
} from "@/lib/timeline";

const delay = (v: string) => newLine({ fn: "delay", value: v });
const key = (k: string, mod?: string) => newLine({ fn: "sendKeyStroke", key: k, mod });
const print = (v: string) => newLine({ fn: "print", value: v });
const template = (id: string) => TEMPLATES.find((t) => t.id === id)!.lines.map(newLine);

describe("buildTimeline", () => {
  it("returns an empty timeline for no lines", () => {
    expect(buildTimeline([])).toEqual({
      segments: [],
      totalMs: 0,
      totalUnits: 0,
      ticks: [],
      counts: { wait: 0, keystroke: 0, print: 0, invalid: 0 },
      hasCompressed: false,
    });
  });

  it("derives order, durations and labels for the notepad-message template", () => {
    const t = buildTimeline(template("notepad-message"));
    expect(t.segments.map((s) => s.kind)).toEqual([
      "wait", "keystroke", "keystroke", "wait", "print", "keystroke", "wait", "print",
    ]);
    expect(t.segments.map((s) => s.startMs)).toEqual([0, 500, 500, 500, 800, 800, 800, 1800]);
    expect(t.segments.map((s) => s.durationMs)).toEqual([500, 0, 0, 300, 0, 0, 1000, 0]);
    expect(t.segments.map((s) => s.label)).toEqual([
      "500ms", "Null", "Win+R", "300ms", '"notepad"', "Enter", "1s", '"Hello from my…"',
    ]);
    expect(t.totalMs).toBe(1800);
  });

  it("maps delays to layout units, compressing above 2 s", () => {
    const units = (ms: string) => buildTimeline([delay(ms)]).segments[0];
    expect(units("300").units).toBe(12);
    expect(units("500").units).toBe(20);
    expect(units("1000").units).toBe(40);
    expect(units("2000")).toMatchObject({ units: 80, compressed: false });
    expect(units("4000").units).toBe(100);
    expect(units("16000").units).toBe(140);
    expect(units("32000").units).toBe(160);
    expect(units(String(MAX_DELAY_MS))).toMatchObject({ units: 160, compressed: true });
    const t = buildTimeline([delay("500"), key("KEY_A"), delay("300")]);
    expect(t.segments.map((s) => s.startUnits)).toEqual([0, 20, 28]);
    expect(t.totalUnits).toBe(40);
  });

  it("handles zero, padded and tiny delays", () => {
    expect(buildTimeline([delay("0")]).segments[0]).toMatchObject({ kind: "wait", durationMs: 0, units: 2, label: "0ms" });
    expect(buildTimeline([delay("010")]).segments[0].durationMs).toBe(10);
    expect(buildTimeline([delay("1")]).segments[0].units).toBe(2);
  });

  it("keeps invalid lines in place without counting their time", () => {
    const bad: Line[] = [
      delay("abc"), delay(""), delay("-5"), delay(String(MAX_DELAY_MS + 1)),
      newLine({ fn: "sendKeyStroke" }), newLine({ fn: "print", value: "" }),
      newLine({ fn: "bogus" as never }),
    ];
    const t = buildTimeline([delay("100"), ...bad]);
    expect(t.segments).toHaveLength(8);
    for (const s of t.segments.slice(1)) {
      expect(s).toMatchObject({ kind: "invalid", units: 4, durationMs: 0, label: "?" });
    }
    expect(t.totalMs).toBe(100);
    expect(t.counts.invalid).toBe(7);
  });

  it("sizes print blocks by code points up to a cap", () => {
    const u = (s: string) => buildTimeline([print(s)]).segments[0].units;
    expect(u("a")).toBe(8.75);
    expect(u("abcdefg")).toBe(13.25);
    expect(u("a".repeat(24))).toBe(26);
    expect(u("a".repeat(100))).toBe(26);
    expect(u("😀😀😀😀😀")).toBe(8 + 0.75 * 5);
  });

  it("truncates and escapes print labels", () => {
    const label = (s: string) => buildTimeline([print(s)]).segments[0].label;
    expect(label("hi")).toBe('"hi"');
    expect(label("abcdefghijkl\nxyz")).toBe('"abcdefghijkl…"');
    expect(label("abcdefghijklm\nz")).toBe('"abcdefghijklm…"');
    expect(label('a"b')).toBe('"a\\"b"');
    expect(label("a\nb")).toBe('"a\\nb"');
    expect(buildTimeline([print("a\nb")]).segments[0].description).toBe('Type "a\\nb"');
  });

  it("labels key strokes", () => {
    const label = (k: string, mod?: string) => buildTimeline([key(k, mod)]).segments[0].label;
    expect(label("KEY_A")).toBe("A");
    expect(label("KEY_ENTER")).toBe("Enter");
    expect(label("KEY_SPACE")).toBe("Space");
    expect(label("KEY_ARROW_LEFT")).toBe("Left");
    expect(label("KEY_F5")).toBe("F5");
    expect(label("KEY_1")).toBe("1");
    expect(label("KEY_R", "MOD_GUI_LEFT")).toBe("Win+R");
    expect(label("KEY_C", "MOD_CONTROL_RIGHT")).toBe("R-Ctrl+C");
    expect(label("0", "MOD_SHIFT_LEFT")).toBe("Shift");
    expect(label("0")).toBe("Null");
    expect(buildTimeline([key("KEY_R", "MOD_GUI_LEFT")]).segments[0].description).toBe(
      "Key stroke Win+R (MOD_GUI_LEFT + KEY_R)",
    );
    for (const k of KEY_OPTIONS) expect(label(k)).not.toBe("");
    for (const m of MOD_OPTIONS) expect(label("KEY_A", m)).not.toBe("");
  });

  it("is sensitive to order", () => {
    const a = buildTimeline([delay("500"), key("KEY_A")]).segments[1];
    const b = buildTimeline([key("KEY_A"), delay("500")]).segments[0];
    expect(a.startMs).toBe(500);
    expect(b.startMs).toBe(0);
    expect(a.startUnits).not.toBe(b.startUnits);
  });

  it("is pure", () => {
    const lines = template("notepad-message");
    const before = structuredClone(lines);
    expect(buildTimeline(lines)).toEqual(buildTimeline(lines));
    expect(lines).toEqual(before);
  });

  it("matches every template one-to-one and fits the lane", () => {
    for (const tpl of TEMPLATES) {
      const lines = tpl.lines.map(newLine);
      const t = buildTimeline(lines);
      expect(t.segments.map((s) => s.id)).toEqual(lines.map((l) => l.id));
      expect(t.segments.some((s) => s.kind === "invalid")).toBe(false);
      expect(t.counts.wait).toBe(lines.filter((l) => l.fn === "delay").length);
      expect(t.totalUnits * PX_PER_UNIT_MIN).toBeLessThanOrEqual(LANE_FIT_PX);
    }
    expect(buildTimeline(template("notepad-message")).totalUnits).toBe(135.25);
  });
});

describe("ruler ticks", () => {
  it("places ticks at elapsed time on the lane", () => {
    const t = buildTimeline(template("notepad-message"));
    expect(t.ticks.map((x) => x.ms)).toEqual([500, 1000, 1500]);
    expect(t.ticks.map((x) => x.label)).toEqual(["500ms", "1s", "1.5s"]);
  });

  it("emits eight labelled ticks for a 1600 ms wait", () => {
    const t = buildTimeline([delay("1600"), key("KEY_A")]);
    expect(t.ticks.map((x) => x.label)).toEqual(["200ms", "400ms", "600ms", "800ms", "1s", "1.2s", "1.4s", "1.6s"]);
  });

  it("thins labels that would collide", () => {
    const t = buildTimeline([delay("700")]);
    expect(t.ticks).toHaveLength(7);
    expect(t.ticks.map((x) => x.label)).toEqual(["100ms", "", "300ms", "", "500ms", "", ""]);
  });

  it("skips ticks inside compressed waits and has none without time", () => {
    const t = buildTimeline([delay("30000")]);
    expect(t.ticks.every((x) => x.ms === 30000)).toBe(true);
    expect(buildTimeline([key("KEY_A")]).ticks).toEqual([]);
    expect(buildTimeline([delay(String(MAX_DELAY_MS)), delay(String(MAX_DELAY_MS))]).ticks.length).toBeLessThanOrEqual(12);
  });
});

describe("formatDuration", () => {
  it.each([
    [0, "0ms"], [1, "1ms"], [999, "999ms"], [1000, "1s"], [1500, "1.5s"], [1234, "1.2s"],
    [59950, "1m"], [60000, "1m"], [65000, "1m 5s"], [65500, "1m 6s"], [3599960, "1h"],
    [3600000, "1h"], [3720000, "1h 2m"], [2147483647, "596h 31m"],
  ])("%i -> %s", (ms, text) => {
    expect(formatDuration(ms)).toBe(text);
  });
});

describe("describeTimeline", () => {
  it("describes empty, full and invalid timelines", () => {
    expect(describeTimeline(buildTimeline([]))).toBe("Timeline preview. No events yet.");
    expect(describeTimeline(buildTimeline(template("notepad-message")))).toBe(
      "Timeline preview, in the same order as the list below. 8 events: 3 delays totalling 1.8 seconds, 3 key strokes, 2 text entries.",
    );
    expect(describeTimeline(buildTimeline([delay("1000"), key("KEY_A")]))).toContain("1 delay totalling 1 second, 1 key stroke");
    expect(describeTimeline(buildTimeline([delay("x")]))).toContain("1 invalid line");
  });
});
