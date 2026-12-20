import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { COMPILER_DIR, COMPILER_URL, loadCompiler } from "./helpers/node-compiler";
import { validateHex } from "./helpers/hex";

const fixture = (name: string) => readFile(fileURLToPath(new URL(`./fixtures/compiler/${name}`, import.meta.url)), "utf8");
const strip = (s: string) => s.replace(/\r/g, "");

describe("ported compiler self-test", () => {
  it("DigisparkMouse HEX equals the arduino-cli reference", async () => {
    const { compilar, fijarBaseAssets } = await loadCompiler();
    fijarBaseAssets(COMPILER_URL);
    const metas: Array<{ fraccion?: number } | undefined> = [];
    const result = await compilar(await fixture("DigisparkMouse.ino"), {
      progreso: (_line, meta) => metas.push(meta),
    });
    expect(result.exito).toBe(true);
    expect(strip(result.hex)).toBe(strip(await fixture("DigisparkMouse.hex")));

    // Progress fractions are monotonic and end at 1.
    const fractions = metas.map((m) => m?.fraccion).filter((f): f is number => Number.isFinite(f));
    expect(fractions.length).toBeGreaterThanOrEqual(5);
    for (let i = 1; i < fractions.length; i++) expect(fractions[i]).toBeGreaterThanOrEqual(fractions[i - 1]);
    expect(fractions.at(-1)).toBe(1);
  });

  for (const lib of ["DigisparkUSB", "DigisparkKeyboard", "DigisparkJoystick", "DigisparkCDC"]) {
    it(`${lib} HEX equals the arduino-cli reference`, async () => {
      const { compilar, fijarBaseAssets } = await loadCompiler();
      fijarBaseAssets(COMPILER_URL);
      const result = await compilar(await fixture(`${lib}.ino`), { progreso: () => {} });
      expect(result.exito).toBe(true);
      expect(strip(result.hex)).toBe(strip(await fixture(`${lib}.hex`)));
    });
  }

  it("compiles a Wire sketch with a valid reset vector", async () => {
    const { compilar, fijarBaseAssets } = await loadCompiler();
    fijarBaseAssets(COMPILER_URL);
    const result = await compilar(
      "#include <Wire.h>\nvoid setup() { Wire.begin(); }\nvoid loop() { Wire.beginTransmission(0x48); Wire.endTransmission(); }\n",
      { progreso: () => {} },
    );
    expect(validateHex(result.hex)).toMatchObject({ ok: true });
  });

  it("reports compiler diagnostics for a broken sketch", async () => {
    const { compilar, fijarBaseAssets } = await loadCompiler();
    fijarBaseAssets(COMPILER_URL);
    const error = await compilar("#include <Arduino.h>\nvoid setup() { noExisteEstaFuncion(); }\nvoid loop() {}\n", {
      progreso: () => {},
    }).then(
      () => null,
      (e: unknown) => e,
    );
    const message = String((error as Error | null)?.message ?? error);
    expect(error).not.toBeNull();
    expect(message).toMatch(/error:/);
    expect(message).not.toMatch(/ErrnoError|ENOENT/);
  });

  it("names a missing header", async () => {
    const { compilar, fijarBaseAssets } = await loadCompiler();
    fijarBaseAssets(COMPILER_URL);
    await expect(
      compilar("#include <NoExisteEstaLibreria.h>\nvoid setup() {}\nvoid loop() {}\n", { progreso: () => {} }),
    ).rejects.toThrow(/NoExisteEstaLibreria\.h/);
  });

  it("accepts a base URL without a trailing slash", async () => {
    const { compilar, fijarBaseAssets } = await loadCompiler();
    fijarBaseAssets(COMPILER_URL.replace(/\/$/, ""));
    const result = await compilar(await fixture("DigisparkMouse.ino"), { progreso: () => {} });
    expect(strip(result.hex)).toBe(strip(await fixture("DigisparkMouse.hex")));
    fijarBaseAssets(COMPILER_URL);
  });

  it("speaks the worker protocol (progreso then resultado)", async () => {
    await loadCompiler();
    let handler: ((e: { data: unknown }) => void) | null = null;
    const messages: Array<{ id: number; tipo: string; resultado?: { ok: boolean; hex: string } }> = [];
    (globalThis as unknown as { self: unknown }).self = {
      addEventListener: (type: string, cb: typeof handler) => {
        if (type === "message") handler = cb;
      },
      postMessage: (data: (typeof messages)[number]) => messages.push(data),
    };
    await import(/* @vite-ignore */ pathToFileURL(`${COMPILER_DIR}worker.js`).href);
    expect(typeof handler).toBe("function");
    handler!({ data: { id: 7, tipo: "compilar", fuente: await fixture("DigisparkMouse.ino"), base: COMPILER_URL } });
    await expect
      .poll(() => messages.some((m) => m.id === 7 && (m.tipo === "resultado" || m.tipo === "fallo")), {
        timeout: 120000,
        interval: 50,
      })
      .toBe(true);
    const types = messages.filter((m) => m.id === 7).map((m) => m.tipo);
    expect(types.filter((t) => t === "progreso").length).toBeGreaterThanOrEqual(5);
    expect(types.at(-1)).toBe("resultado");
    const final = messages.find((m) => m.tipo === "resultado")!;
    expect(final.resultado!.ok).toBe(true);
    expect(strip(final.resultado!.hex)).toBe(strip(await fixture("DigisparkMouse.hex")));
  });
});
