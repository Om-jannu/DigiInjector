import { useId } from "react";
import {
  CAPTION_BASE,
  PX_PER_UNIT_MAX,
  PX_PER_UNIT_MIN,
  describeTimeline,
  formatDuration,
  type TimelineData,
} from "@/lib/timeline";

type TimelineProps = { timeline: TimelineData; sweepKey: number };

const GHOST_TICKS = [10, 20, 30, 40, 50, 60, 70, 80, 90];

/** Read-only drawing of the sketch as a timed event track. The line list below owns editing. */
export default function Timeline({ timeline, sweepKey }: TimelineProps) {
  const summaryId = useId();
  const { segments, totalMs, totalUnits, ticks, hasCompressed } = timeline;
  const n = segments.length;
  const empty = n === 0;
  const hasWait = segments.some((s) => s.kind === "wait" && s.durationMs > 0);
  const innerWidth = empty
    ? "100%"
    : `max(${totalUnits * PX_PER_UNIT_MIN}px, min(100%, ${totalUnits * PX_PER_UNIT_MAX}px))`;

  return (
    <section aria-label="Timeline preview" className="tl-panel">
      <div className="tl-head">
        <h2 className="text-base font-[650] tracking-[-0.005em] text-ink">Timeline</h2>
        <span className="data text-dim">
          setup() · {n} {n === 1 ? "event" : "events"}
        </span>
        <span className="data ml-auto text-dim">Delays total {formatDuration(totalMs)}</span>
      </div>
      <p id={summaryId} className="sr-only">
        {describeTimeline(timeline)}
      </p>
      <div className="tl-scroll" tabIndex={0} role="group" aria-labelledby={summaryId}>
        <div aria-hidden="true" className="tl-inner" style={{ width: innerWidth }}>
          <div className="tl-ruler">
            <span className="tl-tick-label" style={{ left: "0%", transform: "translateX(0)" }}>
              0
            </span>
            {empty
              ? GHOST_TICKS.map((p) => <span key={p} className="tl-tick" style={{ left: `${p}%` }} />)
              : ticks.map((t) => (
                  <span
                    key={t.ms}
                    className="tl-tick"
                    style={{ left: `${(t.units / totalUnits) * 100}%` }}
                  >
                    {t.label && (
                      <span className="tl-tick-label" style={{ transform: "translateX(-50%)" }}>
                        {t.label}
                      </span>
                    )}
                  </span>
                ))}
          </div>
          <div className={`tl-lane ${empty ? "tl-lane-empty" : ""}`}>
            {empty ? (
              <p className="tl-empty">No events yet. Add an action or load a template to see it here.</p>
            ) : (
              <div
                className="tl-grid"
                style={{ gridTemplateColumns: segments.map((s) => `minmax(0, ${s.units}fr)`).join(" ") }}
              >
                {segments.map((s) => (
                  <div key={s.id} className={`tl-seg tl-${s.kind}`} title={s.description}>
                    {s.compressed && (
                      <svg className="tl-break" aria-hidden="true" width="10" height="12" viewBox="0 0 10 12">
                        <path d="M3 1 L1 11 M8 1 L6 11" stroke="currentColor" strokeWidth="1.5" fill="none" />
                      </svg>
                    )}
                    <span className="tl-label">{s.label}</span>
                  </div>
                ))}
              </div>
            )}
            {sweepKey > 0 && <div key={sweepKey} className="tl-playhead" />}
          </div>
        </div>
      </div>
      <div className="tl-foot">
        <ul className="tl-legend" aria-hidden="true">
          <li>
            <i className="tl-swatch tl-swatch-wait" />
            wait
          </li>
          <li>
            <i className="tl-swatch tl-swatch-key" />
            keystroke
          </li>
          <li>
            <i className="tl-swatch tl-swatch-print" />
            print
          </li>
        </ul>
        <p className="tl-caption">
          {CAPTION_BASE}
          {hasCompressed && " Delays over 2 s are compressed (//)."}
          {hasWait && " Wait labels are rounded to the nearest tenth of a second; the exact value is in the block's title."}
        </p>
      </div>
    </section>
  );
}
