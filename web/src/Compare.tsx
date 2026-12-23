import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { History, type Version } from "./lib";
import { usePlayer } from "./hooks";
import { Comparison } from "./Comparison";
import { Top } from "./Chrome";

// ver beside an earlier version, played in step: the earlier one follows across every cut in between.
export function Compare({ project, h, A, B }: { project: string; h: History; A: Version; B: Version }) {
  const ver = A.id;
  const base = B.id;
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");
  const [D, setD] = useState(A.dur);
  const { t, paused, seek, toggle } = usePlayer(a, D);
  const items = useMemo(() => h.changesSince(ver, base), [h, ver, base]);
  // The earlier version is only re-seeked when it's really off (after a seek, or a jump over a cut).
  const sync = useCallback(
    (force: boolean) => {
      const v = b.current;
      if (!a.current || !v) return;
      const want = h.back(ver, base, a.current.currentTime);
      if (force || Math.abs(v.currentTime - want) > 0.3) v.currentTime = Math.min(want, v.duration || want);
    },
    [h, ver, base],
  );
  useEffect(() => {
    if (!paused) sync(false);
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- t re-runs the sync on every playhead tick
  }, [t, paused, sync]);
  useEffect(() => {
    const v = a.current;
    if (!v) return;
    const play = () => {
      sync(true);
      b.current?.play().catch((reason: Error) => {
        if (reason.name !== "AbortError") setError("The earlier render could not play.");
      });
    };
    const pause = () => {
      b.current?.pause();
      sync(true);
    };
    const seeked = () => sync(true);
    v.addEventListener("play", play);
    v.addEventListener("pause", pause);
    v.addEventListener("seeked", seeked);
    return () => {
      v.removeEventListener("play", play);
      v.removeEventListener("pause", pause);
      v.removeEventListener("seeked", seeked);
    };
  }, [sync]);

  return (
    <>
      <Top crumbs={[project, `${ver} vs ${base}`]} back={{ href: "#", label: "All versions" }}>
        <a className="btn" href={`#${ver}`}>
          Stop comparing
        </a>
      </Top>
      {error && (
        <p role="alert" className="err">
          {error}
        </p>
      )}
      <Comparison
        title={A.prompt}
        before={{
          label: base,
          aspect: B.ar,
          frame: (
            <video
              ref={b}
              src={`/video/${base}`}
              onError={() => setError(`Could not load ${base}. Check the saved render and reload.`)}
              title={B.saved}
              playsInline
              preload="auto"
              muted
            />
          ),
        }}
        after={{
          label: ver,
          aspect: A.ar,
          frame: (
            // oxlint-disable-next-line jsx-a11y/media-has-caption -- local renders have no caption track
            <video
              ref={a}
              src={`/video/${ver}`}
              onError={() => setError(`Could not load ${ver}. Check the saved render and reload.`)}
              title={A.saved}
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => setD(A.dur || e.currentTarget.duration)}
            />
          ),
        }}
        t={t}
        duration={D}
        items={items}
        paused={paused}
        toggle={toggle}
        seek={seek}
        jump={(x) => {
          seek(x);
          a.current?.play().catch((reason: Error) => {
            if (reason.name !== "AbortError") setError("The new render could not play.");
          });
        }}
      />
    </>
  );
}
