import type { Line } from "./sketch";

export type Template = {
  id: string;
  name: string;
  description: string;
  lines: Omit<Line, "id">[];
};

const start: Omit<Line, "id">[] = [
  { fn: "delay", value: "500" },
  { fn: "sendKeyStroke", key: "0" },
];

const runDialog: Omit<Line, "id">[] = [
  { fn: "sendKeyStroke", key: "KEY_R", mod: "MOD_GUI_LEFT" },
  { fn: "delay", value: "300" },
];

export const TEMPLATES: Template[] = [
  {
    id: "open-notepad",
    name: "Open Notepad",
    description: "Windows: Win+R, type notepad, press Enter.",
    lines: [
      ...start,
      ...runDialog,
      { fn: "print", value: "notepad" },
      { fn: "sendKeyStroke", key: "KEY_ENTER" },
    ],
  },
  {
    id: "notepad-message",
    name: "Type a message in Notepad",
    description: "Windows: open Notepad, wait, then type a greeting.",
    lines: [
      ...start,
      ...runDialog,
      { fn: "print", value: "notepad" },
      { fn: "sendKeyStroke", key: "KEY_ENTER" },
      { fn: "delay", value: "1000" },
      { fn: "print", value: "Hello from my Digispark!" },
    ],
  },
  {
    id: "open-website",
    name: "Open a website",
    description: "Windows: Win+R, type a URL, press Enter.",
    lines: [
      ...start,
      ...runDialog,
      { fn: "print", value: "https://example.com" },
      { fn: "sendKeyStroke", key: "KEY_ENTER" },
    ],
  },
  {
    id: "lock-screen",
    name: "Lock the screen",
    description: "Windows: Win+L.",
    lines: [...start, { fn: "sendKeyStroke", key: "KEY_L", mod: "MOD_GUI_LEFT" }],
  },
];
