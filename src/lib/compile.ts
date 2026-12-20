export const FLASH_LIMIT = 6012;

export type CompileResult = { hex: string; bytesFlash: number; flashLimit: number };

type WorkerMessage =
  | { id: number; tipo: "progreso"; linea?: string; meta?: { fraccion?: number } }
  | {
      id: number;
      tipo: "resultado";
      resultado: { exito: boolean; hex: string; bytesFlash: number; flashLimite: number };
    }
  | { id: number; tipo: "fallo"; mensaje: string };

let worker: Worker | null = null;
let nextId = 1;

/** The ~57 MB toolchain is only fetched by the worker once this is first called. */
function getWorker(): Worker {
  if (!worker) worker = new Worker("/compiler/worker.js", { type: "module" });
  return worker;
}

export function compileSketch(
  source: string,
  onProgress: (line: string, fraction?: number) => void,
): Promise<CompileResult> {
  const w = getWorker();
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
    };
    const onMessage = (event: MessageEvent<WorkerMessage>) => {
      const msg = event.data;
      if (!msg || msg.id !== id) return;
      if (msg.tipo === "progreso") {
        onProgress(msg.linea ?? "", msg.meta?.fraccion);
      } else if (msg.tipo === "resultado") {
        cleanup();
        const r = msg.resultado;
        if (!r.exito) {
          reject(
            new Error(`Firmware is too big for the Digispark (${r.bytesFlash} of ${r.flashLimite} bytes).`),
          );
          return;
        }
        resolve({ hex: r.hex, bytesFlash: r.bytesFlash, flashLimit: r.flashLimite });
      } else if (msg.tipo === "fallo") {
        cleanup();
        reject(new Error(msg.mensaje));
      }
    };
    const onError = () => {
      cleanup();
      // A dead worker cannot answer again; drop it so the next click starts a fresh one.
      w.terminate();
      if (worker === w) worker = null;
      reject(new Error("The compiler failed to load."));
    };
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError);
    w.postMessage({ id, tipo: "compilar", fuente: source, base: location.origin + "/compiler/" });
  });
}
