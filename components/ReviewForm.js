"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ReviewForm({ productId }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [rating, setRating] = useState("5");
  const [body, setBody] = useState("");
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  async function submit() {
    setSending(true);
    setError(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, author_name: name, rating, body })
    });
    const data = await res.json();
    setSending(false);
    if (!res.ok) return setError(data.error || "Could not save your review.");
    setName(""); setBody(""); setRating("5");
    router.refresh(); // reloads the server-rendered review list
  }

  return (
    <>
      <h3 style={{ marginTop: 0 }}>Leave a review</h3>
      {error && <div className="notice error">{error}</div>}
      <div className="field-row">
        <div className="field">
          <label htmlFor="rev-name">Your name</label>
          <input id="rev-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="e.g. Camille" />
        </div>
        <div className="field">
          <label htmlFor="rev-rating">Rating</label>
          <select id="rev-rating" value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="5">★★★★★ Loved it</option>
            <option value="4">★★★★☆ Good</option>
            <option value="3">★★★☆☆ Fine</option>
            <option value="2">★★☆☆☆ Meh</option>
            <option value="1">★☆☆☆☆ Nope</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="rev-body">Review</label>
        <textarea id="rev-body" rows={3} value={body} onChange={(e) => setBody(e.target.value)} maxLength={600} placeholder="What did you think?" />
      </div>
      <button className="btn" onClick={submit} disabled={sending || !name.trim() || !body.trim()}>
        {sending ? "Sending…" : "Post review"}
      </button>
    </>
  );
}
