"use client";

import { useEffect, useState } from "react";

function remaining(endsAt) {
  const ms = new Date(endsAt).getTime() - Date.now();
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return d > 0 ? `${d}d ${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

export default function SaleCountdown({ endsAt }) {
  // null on the server AND on the very first client render -> both sides
  // agree on the HTML, React stays calm. Ticking starts after hydration.
  const [left, setLeft] = useState(null);

  useEffect(() => {
    const tick = () => setLeft(remaining(endsAt) ?? "over");
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsAt]);

  if (left === "over") return null; // sale ended -> vanishes, honestly
  if (left === null) {
    // Server-rendered placeholder: stable text, no seconds, no mismatch.
    return <span className="countdown">⏳ Limited-time sale</span>;
  }
  return <span className="countdown">⏳ Sale ends in {left}</span>;
}
