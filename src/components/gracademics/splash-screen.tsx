import { useEffect, useState } from "react";
import symbol from "@/assets/acadear-splash-symbol.png.asset.json";
import wordmark from "@/assets/acadear-wordmark.png.asset.json";

const KEY = "acadear-splash-shown";

/** Animated Acadear logo shown once per app launch / browser session. */
export function SplashScreen() {
  const [phase, setPhase] = useState<"hidden" | "show" | "leave">("hidden");
  useEffect(() => {
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, "1");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase("show");
    const t1 = setTimeout(() => setPhase("leave"), reduce ? 600 : 1900);
    const t2 = setTimeout(() => setPhase("hidden"), reduce ? 900 : 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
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
