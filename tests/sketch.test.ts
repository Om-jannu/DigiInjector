import { describe, expect, it } from "vitest";
import { escapeCString, generateLine, generateSketch, newLine, validateDelay } from "@/lib/sketch";
import { TEMPLATES } from "@/lib/templates";

describe("generateSketch", () => {
  it("matches the original template for an empty list", () => {
    expect(generateSketch([])).toBe(
      '#include "DigiKeyboard.h"\n\nvoid setup() {\n\n}\n\nvoid loop() {\n  // Nothing to do here\n}\n',
    );
  });

  it("matches the original format with one of each function", () => {
    const sketch = generateSketch([
      newLine({ fn: "sendKeyStroke", key: "KEY_A" }),
      newLine({ fn: "delay", value: "500" }),
      newLine({ fn: "print", value: "hi" }),
    ]);
    expect(sketch).toBe(
      '#include "DigiKeyboard.h"\n\nvoid setup() {\n' +
        " DigiKeyboard.sendKeyStroke(KEY_A);\n" +
        " DigiKeyboard.delay(500);\n" +
        ' DigiKeyboard.print("hi");\n' +
        "}\n\nvoid loop() {\n  // Nothing to do here\n}\n",
    );
  });
});

describe("escaping", () => {
  it("escapes quotes, backslashes, newline, tab and control characters", () => {
    expect(escapeCString('a"b')).toBe('a\\"b');
    expect(escapeCString("a\\b")).toBe("a\\\\b");
    expect(escapeCString("a\nb")).toBe("a\\nb");
    expect(escapeCString("a\tb")).toBe("a\\tb");
    expect(escapeCString("a\rb")).toBe("a\\rb");
    expect(escapeCString("a\x01b")).toBe("a\\001b");
  });

  it("round-trips a tricky print line", () => {
    const line = newLine({ fn: "print", value: 'say "hi" \\o/' });
    expect(generateLine(line)).toBe(' DigiKeyboard.print("say \\"hi\\" \\\\o/");');
  });

  it("rejects empty print text", () => {
    expect(() => generateLine(newLine({ fn: "print", value: "" }))).toThrow();
  });
});

describe("delay validation", () => {
  it("accepts non-negative integers", () => {
    expect(validateDelay("0")).toBeNull();
    expect(validateDelay("500")).toBeNull();
    expect(validateDelay("2147483647")).toBeNull();
  });

  it("rejects everything else", () => {
    for (const v of ["-1", "1.5", "abc", "", "2147483648", " 5", "1e3"]) {
      expect(validateDelay(v), v).not.toBeNull();
    }
    expect(validateDelay(undefined)).not.toBeNull();
  });

  it("normalises leading zeros so C does not read octal", () => {
    expect(generateLine(newLine({ fn: "delay", value: "010" }))).toBe(" DigiKeyboard.delay(10);");
  });

  it("refuses to generate an invalid delay", () => {
    expect(() => generateLine(newLine({ fn: "delay", value: "-1" }))).toThrow();
  });
});

describe("sendKeyStroke forms", () => {
  it("emits key with modifier", () => {
    expect(generateLine(newLine({ fn: "sendKeyStroke", key: "KEY_R", mod: "MOD_GUI_LEFT" }))).toBe(
      " DigiKeyboard.sendKeyStroke(KEY_R, MOD_GUI_LEFT);",
    );
  });

  it("emits modifier only as sendKeyStroke(0, MOD)", () => {
    expect(generateLine(newLine({ fn: "sendKeyStroke", key: "0", mod: "MOD_GUI_LEFT" }))).toBe(
      " DigiKeyboard.sendKeyStroke(0, MOD_GUI_LEFT);",
    );
  });
});

describe("ids and templates", () => {
  it("assigns unique ids", () => {
    const ids = new Set(Array.from({ length: 200 }, () => newLine({ fn: "delay", value: "1" }).id));
    expect(ids.size).toBe(200);
  });

  it("has 3 to 5 templates that all generate", () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(3);
    expect(TEMPLATES.length).toBeLessThanOrEqual(5);
    for (const t of TEMPLATES) {
      expect(() => generateSketch(t.lines.map(newLine)), t.id).not.toThrow();
    }
  });
});
