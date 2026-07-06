"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function MenuDrawer({ stores }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    // Freeze page scroll while the drawer is open
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        className="menu-btn"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        ☰
      </button>

      <div
        className={`drawer-overlay ${open ? "open" : ""}`}
        onClick={close}
        aria-hidden="true"
      />

      <aside className={`drawer ${open ? "open" : ""}`} aria-label="Site menu">
        <div className="drawer-head">
          <span className="drawer-title">Salade<span>Shop</span> 🥗</span>
          <button className="menu-btn" aria-label="Close menu" onClick={close}>✕</button>
        </div>
        <nav>
          <p className="side-head">Browse</p>
          <Link href="/" className="side-link" onClick={close}>🏠 Home</Link>
          <a href="/#sales" className="side-link side-sale" onClick={close}>🍅 On sale</a>

          {stores.length > 0 && (
            <>
              <p className="side-head">Stores</p>
              {stores.map((s) => (
                <Link key={s.slug} href={`/store/${s.slug}`} className="side-link" onClick={close}>
                  {s.name}
                </Link>
              ))}
            </>
          )}
        </nav>
      </aside>
    </>
  );
}
