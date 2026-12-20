# Social preview image

One static, committed image for the "Timeline" brand (see `/DESIGN.md`), so
no live render step is needed to use it anywhere.

- `social-preview.png` (1280x640) — used by the app itself via
  `openGraph.images` / `twitter.images` in `src/app/layout.tsx` (Open Graph /
  Twitter card for any link to the deployed app), and reusable as-is for
  GitHub's repo social preview (Settings -> General -> Social preview;
  GitHub has no API for this, upload the file by hand) or anywhere else a
  "Digi Injector" social card is needed.

## Regenerating

If the brand/design changes and this needs to be redrawn: temporarily add a
Next.js route handler that renders the card markup (the same JSX structure
used here — logo mark, headline, timeline strip, footer disclosure, see
`DESIGN.md` for the exact palette/type tokens) through `next/og`'s
`ImageResponse` at `{ width: 1280, height: 640 }`, fetch it once locally,
save the PNG here, then remove the temporary route again. It only needs to
exist for that one capture, not as a long-lived endpoint.
