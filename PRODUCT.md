# Product
<!-- impeccable:product-schema 1 -->

<!-- Captured headlessly from the task brief's PRODUCT TRUTH block (already-decided answers). No separate interview round ran; every fact below comes from that block or from repository evidence and is not inferred beyond it. -->

## Platform
web

## Users
A hobbyist tinkerer or security-minded person who owns a Digispark (ATtiny85) and wants to build keystroke-injection ("rubber ducky") payloads without hand-writing Arduino C or installing the Arduino IDE. They sit at a desktop, usually with the board in a drawer or already in hand, and want a working payload in one browser tab.

## Product Purpose
Digi Injector builds `DigiKeyboard` sketches for the Digispark without code. The user picks actions (key stroke with optional modifier, delay, print text) or a prebuilt template, reorders them, previews the generated sketch, downloads the `.ino`, compiles it in the browser, and flashes the result to a board over WebUSB. Success is a payload the user understood and built without opening the Arduino IDE.

## Positioning
The only reason this exists over "just use the Arduino IDE" is that it removes the whole toolchain: no install, no C syntax. Pick actions or a template, then compile and flash from the browser tab you are already in. A neighbouring tool that still needs the IDE or a CLI cannot truthfully claim that.

## Operating Context
- Desktop Chrome, Edge or Opera over a secure context. WebUSB is required, so this is desktop-only in practice. Firefox, Safari, iOS and Android are unsupported and see a browser gate. This is a product fact, not a style choice.
- The AVR compiler is a vendored WebAssembly toolchain that runs in a Web Worker, lazy-loaded on first Compile or Flash click (about 20 MB, then cached by the browser).
- Flashing uses the Micronucleus bootloader protocol. The bootloader listens for about 5 seconds after power-up. Windows needs the WinUSB driver (Zadig); Linux needs the micronucleus udev rule.
- No backend. Everything runs in the tab.

## Capabilities and Constraints
Preserve exactly; none of this changes in the visual redesign.
- Line builder: `sendKeyStroke` (key plus optional modifier, or modifier-only with key `0`), `delay` (milliseconds, validated 0 to 2147483647), `print` (text). Lines form an ordered list. Drag-reorder uses `@dnd-kit` (pointer and keyboard). Delete per line. "Clear Screen" empties the list.
- Live sketch preview and "Download .ino File" (`generated_code.ino`).
- Four prebuilt templates (all assume Windows) that populate the line list.
- In-browser compile with byte-count result against the 6012-byte flash limit, and progress while the toolchain loads and compiles.
- WebUSB Flash of the compiled hex.
- **Flash status is a disclosed unknown.** Flashing has not been verified on real hardware and is currently blocked on a separately debugged bootloader-timing issue (out of scope here). The UI keeps the "Flashing is unverified on real hardware." note and the footer "Hardware flashing is unverified on real silicon; tested only with mocked WebUSB." These must stay visible, accurate and unsoftened.
- Browser-support gate when `navigator.usb` is missing.
- Existing `aria-label`s, roles and visible button text are relied on by assistive technology and checked by a `git diff` of `src/components` in verification; they must not change. No current test references them; the test gate is "all existing tests pass".
- Known pre-existing quirk, not in scope: flash phase labels from the vendored flasher (`FASE_ETIQUETAS`) are in Spanish.

## Brand Commitments
- The name "Digi Injector" is fixed.
- Nothing else is fixed. Palette, logo, wordmark, favicon and layout are all open. The earlier "Phosphor Terminal" visual world (green-on-black terminal, duck-yellow accent, blinking cursor) is explicitly discarded, not preserved.
- Chosen direction (a user decision, recorded as a binding reference, not an init-time aesthetic expansion): "Timeline / sequencer", where a sketch is shown as a timed event track. Reference mockup: `.agents/tasks/redesign-v2/demo-timeline.html` (illustrative only).

## Evidence on Hand
- Working app in this worktree with a passing test suite (sketch generation, hex validation, compiler self-test, flasher protocol against a mocked WebUSB device).
- No real-hardware flash evidence exists. Do not fabricate any.
- No user testimonials, usage numbers, or benchmarks exist. Do not invent any.

## Product Principles
- Remove the toolchain: every screen should make "no install, no C" true in practice, not just in copy.
- The sketch stays the source of truth. Any visualization is derived from the same line data and never edits it.
- Be honest about hardware. Unverified flashing is stated plainly wherever Flash appears.
- A first-time tinkerer should reach a compiled payload without reading documentation.

## Accessibility & Inclusion
- All existing keyboard paths (drag via keyboard sensor, buttons, selects) keep working.
- Meaning is never carried by color alone; event kinds also differ by shape and label.
- Honor `prefers-reduced-motion`.
- Text contrast at least 4.5:1, large text and non-text UI at least 3:1.
