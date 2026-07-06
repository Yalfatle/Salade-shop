"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SaleCountdown from "@/components/SaleCountdown";
import { formatPrice, salePercent } from "@/lib/format";

export default function SaleBanner({ items }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // Respect people who asked their OS for less motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (paused || items.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [paused, items.length]);

  if (!items.length) return null;
  const p = items[index];

  return (
    <section
      id="sales"
      className="sale-banner"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Current sales"
    >
      <Link href={`/product/${p.id}`} className="sale-banner-img-wrap">
        {p.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image_url} alt={p.name} className="sale-banner-img" />
        ) : (
          <div className="sale-banner-img" aria-hidden="true" />
        )}
      </Link>
      <div className="sale-banner-body">
        <span className="sale-word">SALE −{salePercent(p)}%</span>
        <h2><Link href={`/product/${p.id}`}>{p.name}</Link></h2>
        {p.stores?.name && <p className="sale-banner-store">at {p.stores.name}</p>}
        <div className="price-row">
          <span className="price price-sale" style={{ fontSize: "1.5rem" }}>
            {formatPrice(p.sale_price_cents, p.currency)}
          </span>
          <span className="price-old">{formatPrice(p.price_cents, p.currency)}</span>
        </div>
        <SaleCountdown endsAt={p.sale_ends_at} />
        <div className="banner-dots" role="tablist" aria-label="Sale slides">
          {items.map((item, i) => (
            <button
              key={item.id}
              className={`dot ${i === index ? "active" : ""}`}
              aria-label={`Show sale ${i + 1}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
