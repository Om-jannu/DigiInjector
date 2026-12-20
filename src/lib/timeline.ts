import { escapeCString, generateLine, type Line } from "./sketch";

/**
 * Read-only timeline model derived from the same Line[] the sketch is generated from.
 *
 * Width choice: delays consume their millisecond value (25 ms per layout unit, log-compressed
 * above 2 s). sendKeyStroke and print lines take no time in the model, so they are drawn as
 * fixed-width marks (keystroke 8 lu, print 8.75 to 26 lu by text length). Widths are layout
 * units, not time, except inside waits.
 */

export type SegmentKind = "wait" | "keystroke" | "print" | "invalid";

export type TimelineSegment = {
  id: string;
  index: number;
  kind: SegmentKind;
  startMs: number;
  durationMs: number;
  startUnits: number;
  units: number;
  label: string;
  description: string;
  compressed: boolean;
};

export type TimelineTick = {
  ms: number;
  units: number;
  /** Empty when the label would collide with the previous label or the right edge. */
  label: string;
};

export type TimelineData = {
  segments: TimelineSegment[];
  totalMs: number;
  totalUnits: number;
  ticks: TimelineTick[];
  counts: { wait: number; keystroke: number; print: number; invalid: number };
  hasCompressed: boolean;
};

export const KEYSTROKE_UNITS = 8;
export const PRINT_BASE_UNITS = 8;
export const PRINT_UNITS_PER_CHAR = 0.75;
export const PRINT_MAX_CHARS_FOR_WIDTH = 24;
export const INVALID_UNITS = 4;
export const MIN_WAIT_UNITS = 2;
export const WAIT_LINEAR_MS_PER_UNIT = 25;
export const WAIT_KNEE_MS = 2000;
export const WAIT_LOG_UNITS_PER_DOUBLING = 20;
export const WAIT_MAX_UNITS = 160;
export const PRINT_LABEL_MAX_CHARS = 14;
export const PX_PER_UNIT_MIN = 7;
export const PX_PER_UNIT_MAX = 12;
export const LANE_FIT_PX = 974;
export const CAPTION_BASE =
  "Gap width shows delay time (waits under 50 ms are drawn at a minimum width). Keystrokes and typed text take no time on this ruler and are drawn as marks. Scale adjusts to fit as events are added.";

const TICK_STEPS = [
  100, 200, 500, 1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000, 300000, 600000, 1800000,
  3600000, 7200000, 21600000, 86400000,
];
const MAX_TICKS = 12;
const MIN_LABEL_GAP_UNITS = 48 / PX_PER_UNIT_MIN;
const MIN_EDGE_GAP_UNITS = 24 / PX_PER_UNIT_MIN;

const MOD_LABELS: Record<string, string> = {
  CONTROL: "Ctrl",
  SHIFT: "Shift",
  ALT: "Alt",
  GUI: "Win",
};
const KEY_LABELS: Record<string, string> = {
  ENTER: "Enter",
  SPACE: "Space",
  ARROW_LEFT: "Left",
};

function modLabel(mod: string): string {
  const m = /^MOD_(.+?)(?:_(LEFT|RIGHT))?$/.exec(mod);
  if (!m) return mod;
  const base = MOD_LABELS[m[1]] ?? m[1];
  return m[2] === "RIGHT" ? `R-${base}` : base;
}

function keyLabel(key: string): string {
  const name = key.startsWith("KEY_") ? key.slice(4) : key;
  return KEY_LABELS[name] ?? name;
}

function pad(n: number, unit: string): string {
  return `${n} ${unit}${n === 1 ? "" : "s"}`;
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) {
    const s = Math.round(ms / 100) / 10;
    if (s < 60) return `${s}s`;
  }
  if (ms < 3600000) {
    const total = Math.round(ms / 1000);
    if (total < 3600) {
      const m = Math.floor(total / 60);
      const s = total % 60;
      return s === 0 ? `${m}m` : `${m}m ${s}s`;
    }
    return "1h";
  }
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function spellDuration(ms: number): string {
  if (ms < 1000) return pad(ms, "millisecond");
  if (ms < 60000) {
    const s = Math.round(ms / 100) / 10;
    if (s < 60) return pad(s, "second");
  }
  if (ms < 3600000) {
    const total = Math.round(ms / 1000);
    if (total < 3600) {
      const m = Math.floor(total / 60);
      const s = total % 60;
      return s === 0 ? pad(m, "minute") : `${pad(m, "minute")} ${pad(s, "second")}`;
    }
    return pad(1, "hour");
  }
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m === 0 ? pad(h, "hour") : `${pad(h, "hour")} ${pad(m, "minute")}`;
}

function waitUnits(ms: number): { units: number; compressed: boolean } {
  if (ms <= 0) return { units: MIN_WAIT_UNITS, compressed: false };
  if (ms <= WAIT_KNEE_MS) {
    return { units: Math.max(MIN_WAIT_UNITS, ms / WAIT_LINEAR_MS_PER_UNIT), compressed: false };
  }
  const knee = WAIT_KNEE_MS / WAIT_LINEAR_MS_PER_UNIT;
  return {
    units: Math.min(WAIT_MAX_UNITS, knee + WAIT_LOG_UNITS_PER_DOUBLING * Math.log2(ms / WAIT_KNEE_MS)),
    compressed: true,
  };
}

function printLabel(escaped: string): string {
  const chars = Array.from(escaped);
  if (chars.length <= PRINT_LABEL_MAX_CHARS) return `"${escaped}"`;
  let cut = chars.slice(0, PRINT_LABEL_MAX_CHARS - 1);
  let run = 0;
  for (let i = cut.length - 1; i >= 0 && cut[i] === "\\"; i--) run++;
  if (run % 2 === 1) cut = cut.slice(0, -1);
  return `"${cut.join("")}…"`;
}

function buildTicks(segments: TimelineSegment[], totalMs: number, totalUnits: number): TimelineTick[] {
  if (totalMs <= 0) return [];
  const step = TICK_STEPS.find((s) => totalMs / s <= 8) ?? TICK_STEPS[TICK_STEPS.length - 1];
  const ticks: TimelineTick[] = [];
  for (let t = step; t <= totalMs && ticks.length < MAX_TICKS; t += step) {
    const w = segments.find(
      (s) => s.kind === "wait" && s.durationMs > 0 && s.startMs < t && t <= s.startMs + s.durationMs,
    );
    if (!w) continue;
    let units: number;
    if (w.compressed) {
      if (t === w.startMs + w.durationMs) units = w.startUnits + w.units;
      else continue;
    } else {
      units = w.startUnits + ((t - w.startMs) / w.durationMs) * w.units;
    }
    ticks.push({ ms: t, units, label: formatDuration(t) });
  }
  let lastLabelled = -Infinity;
  for (const tick of ticks) {
    if (tick.units - lastLabelled >= MIN_LABEL_GAP_UNITS && totalUnits - tick.units >= MIN_EDGE_GAP_UNITS) {
      lastLabelled = tick.units;
    } else {
      tick.label = "";
    }
  }
  return ticks;
}

export function buildTimeline(lines: readonly Line[]): TimelineData {
  const segments: TimelineSegment[] = [];
  const counts = { wait: 0, keystroke: 0, print: 0, invalid: 0 };
  let ms = 0;
  let units = 0;
  let hasCompressed = false;

  lines.forEach((line, index) => {
    let seg: Pick<TimelineSegment, "kind" | "durationMs" | "units" | "label" | "description" | "compressed">;
    let valid = true;
    try {
      generateLine(line);
    } catch {
      valid = false;
    }
    const invalid = {
      kind: "invalid" as const,
      durationMs: 0,
      units: INVALID_UNITS,
      label: "?",
      description: "Invalid line (the sketch would reject it)",
      compressed: false,
    };
    if (!valid) {
      seg = invalid;
    } else if (line.fn === "delay") {
      const d = Number(line.value);
      if (!Number.isFinite(d) || d < 0) {
        seg = invalid;
      } else {
        const w = waitUnits(d);
        seg = {
          kind: "wait",
          durationMs: d,
          units: w.units,
          label: formatDuration(d),
          description: `Wait ${d} ms`,
          compressed: w.compressed,
        };
      }
    } else if (line.fn === "sendKeyStroke") {
      const key = line.key ?? "";
      const parts: string[] = [];
      if (line.mod) parts.push(modLabel(line.mod));
      if (key !== "0") parts.push(keyLabel(key));
      const label = parts.length ? parts.join("+") : "Null";
      const consts = [line.mod, key !== "0" ? key : undefined].filter(Boolean).join(" + ") || "0";
      seg = {
        kind: "keystroke",
        durationMs: 0,
        units: KEYSTROKE_UNITS,
        label,
        description: `Key stroke ${label} (${consts})`,
        compressed: false,
      };
    } else {
      const escaped = escapeCString(line.value ?? "");
      const n = Math.min(Array.from(line.value ?? "").length, PRINT_MAX_CHARS_FOR_WIDTH);
      seg = {
        kind: "print",
        durationMs: 0,
        units: PRINT_BASE_UNITS + PRINT_UNITS_PER_CHAR * n,
        label: printLabel(escaped),
        description: `Type "${escaped}"`,
        compressed: false,
      };
    }
    segments.push({ id: line.id, index, startMs: ms, startUnits: units, ...seg });
    counts[seg.kind]++;
    if (seg.compressed) hasCompressed = true;
    ms += seg.durationMs;
    units += seg.units;
  });

  return {
    segments,
    totalMs: ms,
    totalUnits: units,
    ticks: buildTicks(segments, ms, units),
    counts,
    hasCompressed,
  };
}

/** One sentence for screen readers. */
export function describeTimeline(t: TimelineData): string {
  const n = t.segments.length;
  if (n === 0) return "Timeline preview. No events yet.";
  const parts: string[] = [];
  const { wait, keystroke, print, invalid } = t.counts;
  if (wait) parts.push(`${pad(wait, "delay")} totalling ${spellDuration(t.totalMs)}`);
  if (keystroke) parts.push(pad(keystroke, "key stroke"));
  if (print) parts.push(print === 1 ? "1 text entry" : `${print} text entries`);
  if (invalid) parts.push(pad(invalid, "invalid line"));
  return `Timeline preview, in the same order as the list below. ${pad(n, "event")}: ${parts.join(", ")}.`;
}
