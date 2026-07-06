import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import ProductCard from "@/components/ProductCard";
import SaleBanner from "@/components/SaleBanner";
import { saleActive } from "@/lib/format";

export const dynamic = "force-dynamic";

// Interleave: one big SALE tile, then a few small ones, repeat.
function buildMarket(saleItems, regularItems) {
  const sale = [...saleItems];
  const reg = [...regularItems];
  const out = [];
  while (sale.length || reg.length) {
    if (sale.length) out.push({ product: sale.shift(), variant: "big" });
    for (let i = 0; i < 4 && reg.length; i++) {
      out.push({ product: reg.shift(), variant: "normal" });
    }
    if (!sale.length && reg.length) out.push(...reg.splice(0).map((p) => ({ product: p, variant: "normal" })));
  }
  return out;
}

export default async function Home() {
  let stores = [];
  let saleProducts = [];
  let regularProducts = [];
  let setupError = null;

  try {
    const supabase = getSupabase();

    const { data: storeData, error } = await supabase
      .from("stores")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    stores = storeData ?? [];

    const { data: productData } = await supabase
      .from("products")
      .select("*, stores(name)")
      .order("created_at", { ascending: false })
      .limit(60);

    const now = new Date();
    for (const p of productData ?? []) {
      (saleActive(p, now) ? saleProducts : regularProducts).push(p);
    }
    // Soonest-ending sales first: urgency, the honest kind.
    saleProducts.sort((a, b) => new Date(a.sale_ends_at) - new Date(b.sale_ends_at));
  } catch (e) {
    setupError = e.message;
  }

  const market = buildMarket(saleProducts, regularProducts.slice(0, 24));

  return (
    <>
      <section className="hero">
        <h1>Fresh stores, picked daily.</h1>
        <p>Every store sells its own thing. Follow the tags, catch the sales before they wilt.</p>
      </section>

      {setupError && (
        <div className="notice error">Database not reachable yet: {setupError}</div>
      )}

      <SaleBanner items={saleProducts.slice(0, 6)} />

      {market.length > 0 && (
        <>
          <div className="section-title">
            <h2>The market</h2>
            <small>big ones are on sale — real countdowns, real endings</small>
          </div>
          <div className="market">
            {market.map(({ product, variant }) => (
              <ProductCard
                key={product.id}
                product={product}
                variant={variant}
                storeName={product.stores?.name}
              />
            ))}
          </div>
        </>
      )}

      <div className="section-title">
        <h2>All stores</h2>
        <small>{stores.length} and counting</small>
      </div>

      {!setupError && stores.length === 0 && (
        <p className="empty">
          No stores yet. The admin can create the first one at <Link href="/admin">/admin</Link> —
          or run <code>supabase/seed.sql</code> for instant demo data.
        </p>
      )}

      <div className="grid dense">
        {stores.map((store) => (
          <Link key={store.id} href={`/store/${store.slug}`} className="card">
            <h3>{store.name}</h3>
            {store.description && <p>{store.description}</p>}
            <span className="tag">Visit store</span>
          </Link>
        ))}
      </div>
    </>
  );
}
