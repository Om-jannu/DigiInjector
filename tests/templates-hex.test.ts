import { describe, expect, it } from "vitest";
import { KEY_OPTIONS, MOD_OPTIONS } from "@/lib/keys";
import { generateSketch, newLine, type Line } from "@/lib/sketch";
import { TEMPLATES } from "@/lib/templates";
import { validateHex } from "./helpers/hex";
import { compileSource } from "./helpers/node-compiler";

async function compileAndValidate(lines: Line[]) {
  const result = await compileSource(generateSketch(lines));
  expect(result.exito).toBe(true);
  const validation = validateHex(result.hex);
  expect(validation.errors).toEqual([]);
  expect(validation.ok).toBe(true);
  return result;
}

describe("generated sketches compile to valid hex", () => {
  for (const template of TEMPLATES) {
    it(`template: ${template.name}`, async () => {
      await compileAndValidate(template.lines.map(newLine));
    });
  }

  it("custom sketch with a modifier, a delay and a print containing quote and backslash", async () => {
    await compileAndValidate([
      newLine({ fn: "sendKeyStroke", key: "KEY_R", mod: "MOD_GUI_LEFT" }),
      newLine({ fn: "delay", value: "250" }),
      newLine({ fn: "print", value: 'say "hi" \\o/' }),
    ]);
  });

  it("every key and modifier constant exists in the vendored DigiKeyboard.h", async () => {
    const keyLines = KEY_OPTIONS.map((key) => newLine({ fn: "sendKeyStroke", key }));
    const modLines = MOD_OPTIONS.map((mod) => newLine({ fn: "sendKeyStroke", key: "KEY_A", mod }));
    // Split in two so neither compile can exceed the 6012-byte flash.
    const half = Math.ceil(keyLines.length / 2);
    for (const lines of [keyLines.slice(0, half), [...keyLines.slice(half), ...modLines]]) {
      await compileAndValidate(lines);
    }
  });
});
