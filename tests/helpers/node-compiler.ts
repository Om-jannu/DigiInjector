import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";

export const COMPILER_DIR = fileURLToPath(new URL("../../public/compiler/", import.meta.url));
export const COMPILER_URL = pathToFileURL(COMPILER_DIR).href;

export type CompileOutput = {
  ok: boolean;
  exito: boolean;
  hex: string;
  bytesFlash: number;
  flashLimite: number;
};

type Compiler = {
  compilar: (
    source: string,
    opts: { progreso?: (line: string, meta?: { fraccion?: number; fase?: string }) => void },
  ) => Promise<CompileOutput>;
  fijarBaseAssets: (base: string) => void;
};

const fileCache = new Map<string, Record<string, unknown>>();
let patched = false;

/** Same file:// fetch patch as upstream tools/compiler-selftest.mjs. */
function patchFetch() {
  if (patched) return;
  patched = true;
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input instanceof Request ? input.url : input);
    if (!url.startsWith("file://")) return original(input);
    const path = fileURLToPath(url);
    let entry = fileCache.get(path);
    if (!entry) {
      try {
        const content = await readFile(path);
        const buffer = content.buffer.slice(content.byteOffset, content.byteOffset + content.byteLength);
        entry = {
          ok: true,
          status: 200,
          arrayBuffer: async () => buffer,
          json: async () => JSON.parse(new TextDecoder().decode(buffer)),
          text: async () => new TextDecoder().decode(buffer),
        };
      } catch {
        entry = {
          ok: false,
          status: 404,
          arrayBuffer: async () => new ArrayBuffer(0),
          json: async () => {
            throw new Error("404");
          },
          text: async () => "",
        };
      }
      fileCache.set(path, entry);
    }
    return entry as unknown as Response;
  }) as typeof fetch;
}

let loaded: Promise<Compiler> | null = null;

export function loadCompiler(): Promise<Compiler> {
  if (!loaded) {
    patchFetch();
    loaded = (async () => {
      const mod = (await import(
        /* @vite-ignore */ pathToFileURL(join(COMPILER_DIR, "compiler.js")).href
      )) as Compiler;
      mod.fijarBaseAssets(COMPILER_URL);
      return mod;
    })();
  }
  return loaded;
}

export async function compileSource(source: string): Promise<CompileOutput> {
  const { compilar, fijarBaseAssets } = await loadCompiler();
  fijarBaseAssets(COMPILER_URL);
  return compilar(source, { progreso: () => {} });
}
