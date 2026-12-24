import { useCallback, useEffect, useState } from "react";
import { Top } from "./Chrome";
import { Comparison } from "./Comparison";
import { Coast } from "./Coast";
import { History, type Version } from "./lib";
import { isTyping } from "./hooks";

const previous: Version = {
  id: "v1",
  prompt: "Open on the coast",
  prompts: [],
  saved: "",
  video: true,
  dur: 10,
  ar: 16 / 9,
  changes: [],
  whole: [],
  cuts: [],
};
const latest: Version = {
  ...previous,
  id: "v2",
  dur: 8,
  prompt: "Pacific — Opening titles",
  changes: [
    { from: 0, to: 1.2, text: "Bring the title up over the ridge" },
    { from: 1.2, to: 4, text: "Open up the title spacing" },
    { from: 4, to: 8, text: "Skip ahead to the sailboat crossing" },
  ],
  cuts: [{ at: 4, removed: 2, text: "Trim the hold on the bay" }],
  whole: [{ text: "Shift the coast from morning blue to sunset" }],
};
const history = new History([previous, latest]);
const items = history.changesSince(latest.id, previous.id);

export function Demo() {
  const [{ time, playing }, setClock] = useState({ time: 2, playing: false });
  const toggle = useCallback(() => {
    setClock((clock) => ({ time: clock.time >= latest.dur ? 0 : clock.time, playing: !clock.playing }));
  }, []);
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const seconds = (now - last) / 1000;
      last = now;
      setClock((clock) => {
        const next = Math.min(clock.time + seconds, latest.dur);
        return clock.playing ? { time: next, playing: next < latest.dur } : clock;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (isTyping(e) || e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest("button")) return;
      if (e.key === " ") {
        e.preventDefault();
        toggle();
      }
    };
    const hide = () => {
      if (document.hidden) setClock((clock) => ({ ...clock, playing: false }));
    };
    document.addEventListener("keydown", keys);
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("keydown", keys);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [toggle]);
  return (
    <>
      <Top crumbs={["Sample project"]}>
        <a className="btn primary" href="https://v2.video" target="_blank" rel="noreferrer">
          Get v2 ↗
        </a>
      </Top>
      <Comparison
        title={latest.prompt}
        t={time}
        duration={latest.dur}
        items={items}
        before={{
          label: previous.id,
          aspect: previous.ar,
          frame: <Coast grade={false} time={history.back(latest.id, previous.id, time)} />,
        }}
        after={{ label: latest.id, aspect: latest.ar, frame: <Coast grade time={time} /> }}
        paused={!playing}
        toggle={toggle}
        seek={(value) => setClock((clock) => ({ ...clock, time: Math.min(latest.dur, Math.max(0, value)) }))}
        jump={(value) => {
          setClock({ time: value, playing: true });
        }}
      />
    </>
  );
}
