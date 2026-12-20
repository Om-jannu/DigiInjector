---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

# Surface brief: Digi Injector builder (src/app/page.tsx)

Scope: whole app, all states (builder, empty, template loaded, compile idle/compiling/flashing/success/error, browser gate, header/footer) plus brand assets. Mode: Operate (a task tool; scanability and consistency lead). Replacement of the "Phosphor Terminal" world (anti-reference only).
Audience: hobbyist/security-minded Digispark owner on desktop Chrome/Edge/Opera, evening desk light, building a payload without the Arduino IDE.
Job: assemble ordered key/delay/print lines, see them as timed events, compile, flash.
Proof: the timeline is derived from the same line data as the sketch; the byte budget is the real 6012-byte limit.
Constraints: no changes to logic, state, aria-labels, roles, button text, tests. Timeline is additive and read-only, mounted above the existing list. Flash disclosures stay visible and unsoftened.
Open decisions: none. Fonts load through next/font/google with system fallbacks.

## Direction contract

THESIS: A sketch is a sequence of timed events, so the app draws it as one: a ruled horizontal track where delay is literal gap width and keystrokes and typed text are sized blocks. Refuses the generic "styled list in a card" and the terminal-costume look the tool category defaults to.

OWN-WORLD: Blue-slate instrument ground (#0A0B10 to #171A23, hairline #252936), one blue accent (#5C8DFF) for actions and the playhead, and three event colors that carry meaning: coral-pink keystroke, lilac print, hatched empty slate wait. Amber is reserved for hardware caution and the flashing state. Components are square-cornered (4px controls, 6px panels), flat, bordered, with a one-axis ruler edge as the only texture. Schibsted Grotesk for UI and headlines, Spline Sans Mono only for code, times and byte counts.

STORY: The visitor sees their payload as time, understands that gap width is the delay, trusts that the list below is the same data, then compiles and flashes without leaving the tab. Success is a compiled byte count on a visible 6012-byte budget.

FIRST VIEWPORT: Desktop, max-width 1080px column under a 56px header with a ruler edge. Toolbar (Download, Clear Screen, template select at right), then the Timeline panel as the hero (ruler, 48px event track, legend, total time), then the add-line form, then the code window with the editable list. With a template loaded, the track fills with six to eight blocks and a blue playhead sweeps it once. Primary action: Compile in the dock below the list.

FORM: Timeline / sequencer (pinned by the brief: "Timeline / sequencer"; first-surface experience pinned: "a live visual layered above the existing editable line list"). seed: none (pinned)

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
