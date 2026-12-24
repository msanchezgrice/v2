import { useState, type ReactNode } from "react";
import { Box } from "./Chrome";
import { mmssd, secs, type Item } from "./lib";
import { PlayButton, Scrub, type Mark } from "./Player";

type Cut = { label: string; aspect: number; frame: ReactNode };
type Props = {
  before: Cut;
  after: Cut;
  title: string;
  items: Item[];
  t: number;
  duration: number;
  paused: boolean;
  toggle: () => void;
  seek: (time: number) => void;
  jump: (time: number) => void;
};

// The two players stay mounted when the layout changes, so a wipe never loses sync.
export function Comparison({ before, after, title, items, t, duration, paused, toggle, seek, jump }: Props) {
  const [wipe, setWipe] = useState(before.aspect === after.aspect);
  const [position, setPosition] = useState(46);
  const visible = items.filter((x) => !x.gone);
  const marks = visible
    .filter((x) => !x.whole)
    .map((x): Mark => ({ at: x.from, kind: x.cut ? "cut" : "chg", key: x.k }));
  const skipped = visible.find((x) => x.cut && t >= x.from && t < x.from + 1.6);
  const cutTotal = visible.reduce((sum, x) => sum + (x.removed ?? 0), 0);
  const ratio = wipe ? after.aspect : before.aspect + after.aspect;
  return (
    <main className="review">
      <div className="review-head">
        <div>
          <div className="eyeline">Compare versions</div>
          <h1>{title}</h1>
        </div>
        <div className="modes">
          <button aria-pressed={wipe} onClick={() => setWipe(true)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 1v18M7 4H2v12h5m6 0h5V4h-5" />
            </svg>
            Wipe
          </button>
          <button aria-pressed={!wipe} onClick={() => setWipe(false)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M1 4h7v12H1zm11 0h7v12h-7z" />
            </svg>
            Side by side
          </button>
        </div>
      </div>
      <div className="review-grid">
        <div className="monitor">
          <div
            className={wipe ? "frames wipe" : "frames split"}
            style={{
              aspectRatio: ratio,
              width: `min(100%, calc(60dvh * ${ratio}))`,
              gridTemplateColumns: `${before.aspect}fr ${after.aspect}fr`,
            }}
          >
            <div className="take earlier" style={wipe ? { clipPath: `inset(0 ${100 - position}% 0 0)` } : undefined}>
              {before.frame}
            </div>
            <div className="take newer">{after.frame}</div>
            <span className="take-name left">{before.label}</span>
            <span className="take-name right">{after.label}</span>
            {skipped && (
              <span className="skip-note">
                Skipped {secs(skipped.removed ?? 0)} from {before.label}
              </span>
            )}
            {wipe && (
              <>
                <div className="divider" style={{ left: `${position}%` }} aria-hidden="true">
                  <svg viewBox="0 0 40 40">
                    <circle cx="20" cy="20" r="20" />
                    <path d="m16 15-5 5 5 5m8-10 5 5-5 5" fill="none" stroke="#1b1c1f" strokeWidth="2" />
                  </svg>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  aria-label="Reveal earlier version"
                  value={position}
                  aria-valuetext={`${position}% ${before.label}, ${100 - position}% ${after.label}`}
                  onChange={(e) => setPosition(e.currentTarget.valueAsNumber)}
                />
              </>
            )}
          </div>
          <div className="scrub">
            <PlayButton paused={paused} onClick={toggle} />
            <span className="mono time">
              {mmssd(t)} <span className="muted">/ {mmssd(duration)}</span>
            </span>
            {duration > 0 && <Scrub t={t} dur={duration} onSeek={seek} marks={marks} />}
          </div>
          <div className="hint">
            <span>{wipe ? "Drag across the frame to compare" : "Both cuts play in sync"}</span>
            <span className="keys">
              <kbd>Space</kbd> Play / pause
            </span>
          </div>
        </div>
        <aside>
          <Box title="Changes" action={<span className="count">{visible.length}</span>}>
            <div className="revision">
              <span className="mono">
                {before.label} → {after.label}
              </span>
              {cutTotal > 0 && <span>{secs(cutTotal)} removed</span>}
            </div>
            {items.length === 0 && <p className="box-body muted">No changes logged between these versions.</p>}
            <ol className="changes">
              {items.map((x) => {
                const active = !x.whole && !x.gone && t >= x.from && t < Math.max(x.to, x.from + 0.3);
                const when = x.gone ? "Cut later" : x.whole ? "Whole video" : mmssd(x.from);
                const body = (
                  <>
                    <span className="change-meta">
                      <span className="mono">{when}</span>
                      <span>{x.by}</span>
                    </span>
                    <span>
                      {x.text}
                      {x.cut && ` · ${secs(x.removed ?? 0)}`}
                    </span>
                  </>
                );
                return (
                  <li key={x.k}>
                    {x.whole || x.gone ? (
                      <div>{body}</div>
                    ) : (
                      <button
                        className={active ? "active" : ""}
                        onClick={() => jump(x.cut ? Math.max(0, x.from - 1.5) : x.from)}
                      >
                        {body}
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
          </Box>
        </aside>
      </div>
    </main>
  );
}
