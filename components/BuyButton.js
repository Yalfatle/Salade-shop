"use client";

import { useState } from "react";

export default function BuyButton({ productId, soldOut = false }) {
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  if (soldOut) {
    return <button className="btn" disabled>Out of stock</button>;
  }

  async function buy() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId })
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setMessage(data.error || "Checkout is not available yet.");
      }
    } catch {
      setMessage("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button className="btn" onClick={buy} disabled={loading}>
        {loading ? "One sec…" : "Buy"}
      </button>
      {message && <p style={{ fontSize: "0.85rem", color: "var(--muted)", margin: 0 }}>{message}</p>}
    </>
  );
}
