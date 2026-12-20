import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { validateHex } from "./helpers/hex";

const fixture = (name: string) => readFile(fileURLToPath(new URL(`./fixtures/compiler/${name}`, import.meta.url)), "utf8");

function record(addr: number, bytes: number[], type = 0): string {
  const raw = [bytes.length, addr >> 8, addr & 0xff, type, ...bytes];
  const sum = raw.reduce((a, b) => a + b, 0);
  raw.push((256 - (sum % 256)) % 256);
  return ":" + raw.map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

const EOF = ":00000001FF";

function image(totalBytes: number, firstWord = [0x8e, 0xc0]): string {
  const out: string[] = [];
  let addr = 0;
  while (addr < totalBytes) {
    const n = Math.min(16, totalBytes - addr);
    const bytes = Array.from({ length: n }, (_, i) => (addr + i < 2 ? firstWord[addr + i] : 0x11));
    out.push(record(addr, bytes));
    addr += n;
  }
  return [...out, EOF].join("\n") + "\n";
}

describe("validateHex", () => {
  for (const name of ["DigisparkMouse", "DigisparkUSB", "DigisparkKeyboard", "DigisparkJoystick", "DigisparkCDC"]) {
    it(`accepts the upstream reference ${name}.hex`, async () => {
      const result = validateHex(await fixture(`${name}.hex`));
      expect(result.errors).toEqual([]);
      expect(result.ok).toBe(true);
    });
  }

  it("accepts a synthetic image of exactly 6012 bytes", () => {
    expect(validateHex(image(6012))).toMatchObject({ ok: true, bytes: 6012 });
  });

  it("rejects a flipped data byte (bad checksum)", async () => {
    const hex = await fixture("DigisparkKeyboard.hex");
    const lines = hex.split("\n");
    const target = lines.findIndex((l, i) => i > 0 && l.length > 20);
    const line = lines[target];
    const flipped = line.slice(0, 9) + (line.slice(9, 11) === "00" ? "01" : "00") + line.slice(11);
    lines[target] = flipped;
    const result = validateHex(lines.join("\n"));
    expect(result.ok).toBe(false);
    expect(result.errors.join()).toMatch(/checksum/);
  });

  it("rejects a missing EOF record", () => {
    const result = validateHex(image(32).replace(EOF + "\n", ""));
    expect(result.ok).toBe(false);
    expect(result.errors.join()).toMatch(/EOF/);
  });

  it("rejects a first word that is not a jump", () => {
    const result = validateHex(image(32, [0x00, 0x00]));
    expect(result.ok).toBe(false);
    expect(result.errors.join()).toMatch(/rjmp/);
  });

  it("rejects more than 6012 bytes", () => {
    const result = validateHex(image(6013));
    expect(result.ok).toBe(false);
    expect(result.errors.join()).toMatch(/exceeds/);
  });
});
