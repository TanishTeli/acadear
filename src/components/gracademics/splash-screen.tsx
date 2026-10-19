import { useEffect, useState } from "react";
import symbol from "@/assets/acadear-splash-symbol.png.asset.json";
import wordmark from "@/assets/acadear-wordmark.png.asset.json";

let launchFinished = false;

/** Present in initial HTML, before hydration can reveal the page. */
export function SplashScreen() {
  const [phase, setPhase] = useState<"hidden" | "show" | "leave">("show");
  useEffect(() => {
    if (launchFinished) { setPhase("hidden"); return; }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let leaveTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const images = Array.from(document.querySelectorAll<HTMLImageElement>(".acadear-splash img"));
    const ready = Promise.allSettled(images.map((image) => image.decode()));
    void Promise.race([ready, new Promise((resolve) => setTimeout(resolve, 3000))]).then(() => {
      if (cancelled) return;
      leaveTimer = setTimeout(() => setPhase("leave"), reduce ? 300 : 1600);
      hideTimer = setTimeout(() => { launchFinished = true; setPhase("hidden"); }, reduce ? 600 : 2050);
    });
    return () => { cancelled = true; clearTimeout(leaveTimer); clearTimeout(hideTimer); };
  }, []);
  if (phase === "hidden") return null;
  return (
    <div className={`acadear-splash ${phase === "leave" ? "is-leaving" : ""}`} role="status" aria-label="Opening Acadear">
      <img className="acadear-splash-symbol" src={symbol.url} alt="" />
      <img className="acadear-splash-word" src={wordmark.url} alt="ACADEAR" />
      <p className="acadear-splash-tag">Learn · Collaborate · Build</p>
    </div>
  );
}
