"use client";

import { useState } from "react";
import { compileSketch, FLASH_LIMIT } from "@/lib/compile";
import { flashHex } from "@/lib/flash";
import { FASE_ETIQUETAS } from "@/vendor/flasher/micronucleus.js";

type Busy = "compiling" | "flashing" | null;

/**
 * The parent passes `key={sketch}` so any edit remounts this panel and drops the compiled
 * hex. Flash can therefore never write code that differs from the visible sketch.
 */
export default function CompilePanel({ sketch, disabled }: { sketch: string; disabled: boolean }) {
  const [busy, setBusy] = useState<Busy>(null);
  const [hex, setHex] = useState<string | null>(null);
  const [bytes, setBytes] = useState<number | null>(null);
  const [fraction, setFraction] = useState(0);
  const [log, setLog] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const compile = async () => {
    setBusy("compiling");
    setHex(null);
    setBytes(null);
    setError("");
    setStatus("");
    setFraction(0);
    setLog("Loading compiler...");
    try {
      const result = await compileSketch(sketch, (line, f) => {
        if (line) setLog(line);
        if (typeof f === "number") setFraction(f);
      });
      setHex(result.hex);
      setBytes(result.bytesFlash);
      setFraction(1);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  const flash = () => {
    if (!hex) return;
    setBusy("flashing");
    setError("");
    setFraction(0);
    setStatus("");
    flashHex(hex, {
      onLog: (line) => setLog(line),
      onProgress: ({ phase, percentage }) => {
        setFraction(percentage / 100);
        setStatus(FASE_ETIQUETAS[phase as keyof typeof FASE_ETIQUETAS] ?? phase);
      },
    })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setBusy(null));
  };

  return (
    <section className="mt-4 rounded-panel border border-line bg-panel p-4 sm:p-5" aria-label="Compile and flash">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={compile}
          disabled={disabled || busy !== null}
          className="btn btn-primary"
        >
          Compile
        </button>
        <button
          type="button"
          onClick={flash}
          disabled={!hex || busy !== null}
          className="btn btn-flash"
        >
          Flash
        </button>
        <span className="flex items-center gap-1.5 rounded-control border border-caution/30 bg-caution-tint px-2.5 py-1.5 text-xs text-caution sm:ml-auto">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 2L1.5 13.5h13L8 2zM8 6.5v3.5M8 12v.01" />
          </svg>
          Flashing is unverified on real hardware.
        </span>
      </div>
      <p className="mt-3 text-xs text-dim">
        The compiler downloads about 20 MB on first use, then the browser caches it.
      </p>

      {busy && (
        <div className="mt-3">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(fraction * 100)}
            className={`meter ${busy === "flashing" ? "meter-flash" : ""} ${fraction === 0 ? "shimmer" : ""}`}
          >
            <div className="meter-fill" style={{ width: `${fraction * 100}%` }} />
          </div>
          <p className={`meter-log data mt-2 truncate text-dim ${busy === "flashing" ? "meter-log-flash" : ""}`}>
            {status || log}
          </p>
        </div>
      )}

      {bytes !== null && !busy && (
        <div className="notice-success fade-in mt-3 rounded-control border border-ok/30 bg-ok-tint px-3 py-2 text-ok">
          <div className="flex items-center gap-2 font-mono text-sm tabular-nums">
            <svg aria-hidden="true" className="shrink-0" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8.5l3.5 3.5L13 4.5" />
            </svg>
            <span>Compiled: {bytes} / {FLASH_LIMIT} bytes</span>
          </div>
          <div className="meter meter-ok mt-2" aria-hidden="true">
            <div className="meter-fill" style={{ width: `${Math.min(1, bytes / FLASH_LIMIT) * 100}%` }} />
          </div>
        </div>
      )}
      {error && (
        <pre role="alert" tabIndex={0} className="notice-error fade-in mt-3 max-h-60 overflow-auto whitespace-pre-wrap rounded-control p-3 font-mono text-xs">
          {error}
        </pre>
      )}

      <p className="mt-4 border-t border-line pt-3 text-xs text-dim">
        When you click Flash, the browser asks you to pick the device. Plug the Digispark in while that
        dialog is open (the bootloader only listens for about 5 seconds). Windows needs the WinUSB driver
        (install it with Zadig). Linux needs the micronucleus udev rule.
      </p>
    </section>
  );
}
