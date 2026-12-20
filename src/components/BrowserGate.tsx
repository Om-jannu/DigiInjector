"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

type Support = "pending" | "yes" | "no";

function getSnapshot(): Support {
  return "usb" in navigator ? "yes" : "no";
}

export default function BrowserGate({ children }: { children: React.ReactNode }) {
  // Server snapshot is "pending" so the first client render matches the server HTML.
  const support = useSyncExternalStore<Support>(subscribe, getSnapshot, () => "pending");

  if (support === "pending") return null;
  if (support === "no") {
    return (
      <div
        className="fade-in mx-auto max-w-xl rounded-panel border border-line bg-panel p-8 text-center"
        role="alert"
      >
        <svg aria-hidden="true" className="mx-auto mb-6" width="280" height="64" viewBox="0 0 280 64" fill="none">
          <defs>
            <pattern id="gate-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0V6" stroke="#FF6B63" strokeWidth="1" />
            </pattern>
          </defs>
          <path d="M0.5 18.5H279.5" stroke="#252936" />
          <path d="M0.5 12V18M40.5 14V18M80.5 14V18M120.5 14V18M160.5 14V18M200.5 14V18M240.5 14V18M279.5 12V18" stroke="#6A7086" />
          <rect x="0.5" y="24.5" width="279" height="36" rx="5.5" fill="#0E1016" stroke="#252936" />
          <rect x="8" y="29" width="46" height="27" rx="3" fill="#363B4D" />
          <rect x="58" y="29" width="30" height="27" rx="3" fill="#363B4D" />
          <rect x="92" y="29" width="62" height="27" rx="3" fill="#363B4D" />
          <rect x="160.5" y="29.5" width="108" height="26" rx="3" fill="url(#gate-hatch)" stroke="#FF6B63" strokeDasharray="4 3" />
        </svg>
        <p className="mb-4 text-2xl font-extrabold tracking-[-0.02em] text-ink">Your browser does not support WebUSB</p>
        <p className="mb-4 text-dim">
          Digi Injector flashes the Digispark over WebUSB (the Micronucleus bootloader is not a serial
          port). Use desktop <span className="text-ink">Chrome</span>, <span className="text-ink">Edge</span> or{" "}
          <span className="text-ink">Opera</span>.
        </p>
        <p className="text-xs text-dim">Firefox, Safari, iOS and Android browsers are not supported.</p>
      </div>
    );
  }
  return <div className="fade-in">{children}</div>;
}
