# Digi Injector

A small no-code tool for building Digispark (ATtiny85) `DigiKeyboard` sketches in the browser.

- Build a sketch from lines: `sendKeyStroke`, `delay`, `print`. Drag lines to reorder them.
- Start from one of 4 prebuilt templates (all assume Windows).
- Download the result as `generated_code.ino`.
- Compile the sketch in the browser with a WebAssembly AVR toolchain (runs in a Web Worker).
- Flash the compiled firmware to a Digispark over WebUSB, using the Micronucleus bootloader protocol.

There is no backend. The compiler is only downloaded when you click Compile or Flash (about 20 MB on first use, then cached by the browser).

## Development

```
npm install
npm run dev     # development server
npm run build   # production build
npm run lint
npm test
```

## Browsers

WebUSB is required, so use desktop Chrome, Edge or Opera. The app checks for `navigator.usb` and shows a message when it is missing. Firefox, Safari and mobile browsers are not supported.

To flash a board:

1. Click Compile, then Flash.
2. When the browser device picker opens, plug the Digispark in. The Micronucleus bootloader only listens for about 5 seconds after power-up.
3. Windows needs the WinUSB driver for the bootloader device (install it with [Zadig](https://zadig.akeo.ie/)). Linux needs the micronucleus udev rule.

## Hardware status

**Flashing has not been verified on real silicon.** No Digispark was available. What is covered:

- Compiler parity tests: the vendored compiler's HEX output is byte-identical to the `arduino-cli` reference HEX for the upstream sample sketches.
- HEX validation (checksums, reset vector, size under 6012 bytes) on every template's sketch and one custom sketch.
- Flasher protocol tests against a mocked WebUSB device (control transfers, the 6012-byte limit, error handling).

The first real flash is pending access to a board. Until then, treat the Flash button as untested.

## Third-party code and licensing

`public/compiler/` and `src/vendor/flasher/` are unmodified copies of
<https://github.com/rdvt/Arduino_attiny85_web_compiler\> at commit
`ad0ffa319c2b0f8eb0fea28e3f13eca465ecf732`. The app has no live dependency on upstream.

**Open licensing question.** The upstream repository has no LICENSE file, so its redistribution terms are unconfirmed. The compiler also bundles GPL-licensed components (`cc1plus` and binutils as WebAssembly), which carry source-availability obligations if redistributed. This is unresolved: the author has not been asked yet, and the build does not depend on the answer. Resolve it before publishing or deploying this app publicly.

The two `VENDORED.md` files in those directories record the same provenance. The type declaration files next to the flasher (`*.d.ts`) are hand-written and not part of the upstream copy.
