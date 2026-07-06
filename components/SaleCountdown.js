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
  const [left, setLeft] = useState(() => remaining(endsAt));

  useEffect(() => {
    const t = setInterval(() => setLeft(remaining(endsAt)), 1000);
    return () => clearInterval(t);
  }, [endsAt]);

  if (!left) return null; // sale over -> countdown disappears, honestly
  return <span className="countdown">⏳ Sale ends in {left}</span>;
}
