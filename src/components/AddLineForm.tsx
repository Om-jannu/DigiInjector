"use client";

import { useState } from "react";
import { KEY_OPTIONS, MOD_OPTIONS } from "@/lib/keys";
import { newLine, validateDelay, type Line, type LineFn } from "@/lib/sketch";

const FN_LABELS: Record<LineFn, string> = {
  sendKeyStroke: "Send Key Stroke",
  delay: "Delay",
  print: "Print",
};

const field = "field field-mono fade-in";

export default function AddLineForm({ onAdd }: { onAdd: (line: Line) => void }) {
  const [fn, setFn] = useState<LineFn | "">("");
  const [key, setKey] = useState("");
  const [mod, setMod] = useState("");
  const [text, setText] = useState("");

  const delayError = fn === "delay" && text !== "" ? validateDelay(text) : null;
  const valid =
    (fn === "sendKeyStroke" && key !== "") ||
    (fn === "delay" && validateDelay(text) === null) ||
    (fn === "print" && text !== "");

  const reset = () => {
    setFn("");
    setKey("");
    setMod("");
    setText("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fn || !valid) return;
    if (fn === "sendKeyStroke") onAdd(newLine({ fn, key, mod: mod || undefined }));
    else onAdd(newLine({ fn, value: text }));
    reset();
  };

  return (
    <form onSubmit={submit} className="mb-4 flex flex-wrap items-start gap-2 rounded-panel border border-line bg-panel p-3">
      <select
        aria-label="Function"
        className="field"
        value={fn}
        onChange={(e) => {
          setFn(e.target.value as LineFn | "");
          setKey("");
          setMod("");
          setText("");
        }}
      >
        <option value="">Select a function</option>
        {(Object.keys(FN_LABELS) as LineFn[]).map((f) => (
          <option key={f} value={f}>
            {FN_LABELS[f]}
          </option>
        ))}
      </select>

      {fn === "sendKeyStroke" && (
        <>
          <select aria-label="Key" className={field} value={key} onChange={(e) => setKey(e.target.value)}>
            <option value="">Select a key</option>
            <option value="0">(none, modifier only)</option>
            {KEY_OPTIONS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <select
            aria-label="Modifier"
            className={field}
            value={mod}
            onChange={(e) => setMod(e.target.value)}
          >
            <option value="">No modifier</option>
            {MOD_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </>
      )}

      {fn === "delay" && (
        <div className="fade-in">
          <input
            aria-label="Delay in milliseconds"
            inputMode="numeric"
            className="field field-mono"
            placeholder="Milliseconds"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {delayError && (
            <p className="fade-in mt-1 flex items-center gap-1.5 text-xs text-danger">
              <svg aria-hidden="true" className="shrink-0" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 2L1.5 13.5h13L8 2zM8 6.5v3.5M8 12v.01" />
              </svg>
              {delayError}
            </p>
          )}
        </div>
      )}

      {fn === "print" && (
        <input
          aria-label="Text to type"
          className={field}
          placeholder="Text to type"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      )}

      <button
        type="submit"
        disabled={!valid}
        className="btn btn-primary"
      >
        Add line
      </button>
    </form>
  );
}
