export type LineFn = "sendKeyStroke" | "delay" | "print";

export type Line = {
  id: string;
  fn: LineFn;
  /** sendKeyStroke: a KEY_* constant, or "0" for modifier-only. */
  key?: string;
  /** sendKeyStroke: optional MOD_* constant. */
  mod?: string;
  /** delay: milliseconds. print: the text to type. */
  value?: string;
};

export const MAX_DELAY_MS = 2147483647;

/** Escape text for use inside a C string literal. */
export function escapeCString(s: string): string {
  let out = "";
  for (const ch of s) {
    const code = ch.codePointAt(0)!;
    if (ch === "\\") out += "\\\\";
    else if (ch === '"') out += '\\"';
    else if (ch === "\n") out += "\\n";
    else if (ch === "\r") out += "\\r";
    else if (ch === "\t") out += "\\t";
    else if (code < 0x20 || code === 0x7f) out += "\\" + code.toString(8).padStart(3, "0");
    else out += ch;
  }
  return out;
}

/** Returns an error message, or null when the delay is a valid non-negative integer. */
export function validateDelay(v: string | undefined): string | null {
  if (v === undefined || v === "") return "Enter a delay in milliseconds.";
  if (!/^\d+$/.test(v)) return "Delay must be a non-negative whole number.";
  if (Number(v) > MAX_DELAY_MS) return `Delay must be at most ${MAX_DELAY_MS} ms.`;
  return null;
}

export function generateLine(line: Line): string {
  switch (line.fn) {
    case "sendKeyStroke": {
      if (!line.key) throw new Error("sendKeyStroke needs a key.");
      return line.mod
        ? ` DigiKeyboard.sendKeyStroke(${line.key}, ${line.mod});`
        : ` DigiKeyboard.sendKeyStroke(${line.key});`;
    }
    case "delay": {
      const error = validateDelay(line.value);
      if (error) throw new Error(error);
      // Normalise so "010" is not emitted as a C octal literal.
      return ` DigiKeyboard.delay(${String(Number(line.value))});`;
    }
    case "print": {
      if (!line.value) throw new Error("print needs some text.");
      return ` DigiKeyboard.print("${escapeCString(line.value)}");`;
    }
    default:
      throw new Error("Unknown line type.");
  }
}

export function generateSketch(lines: Line[]): string {
  const body = lines.map(generateLine).join("\n");
  return `#include "DigiKeyboard.h"\n\nvoid setup() {\n${body}\n}\n\nvoid loop() {\n  // Nothing to do here\n}\n`;
}

export function newLine(partial: Omit<Line, "id">): Line {
  return { ...partial, id: crypto.randomUUID() };
}

export function downloadSketch(lines: Line[]): void {
  const blob = new Blob([generateSketch(lines)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "generated_code.ino";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
