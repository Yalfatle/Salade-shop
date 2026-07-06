import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import { formatPrice, saleActive, salePercent } from "@/lib/format";
import BuyButton from "@/components/BuyButton";
import SaleCountdown from "@/components/SaleCountdown";
import ReviewForm from "@/components/ReviewForm";
import { StockBadge } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

function Stars({ rating }) {
  const r = Math.round(rating ?? 0);
  return (
    <span className="stars" aria-label={`${r} out of 5 stars`}>
      {"★".repeat(r)}{"☆".repeat(5 - r)}
    </span>
  );
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const supabase = getSupabase();

  const { data: product } = await supabase
    .from("products")
    .select("*, stores(name, slug)")
    .eq("id", id)
    .single();

  if (!product) {
    return (
      <>
        <h1>Product not found</h1>
        <p><Link href="/">Back to all stores</Link></p>
      </>
    );
  }

  const { data: reviews } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", id)
    .order("created_at", { ascending: false });

  const list = reviews ?? [];
  const avg = list.length
    ? list.reduce((sum, r) => sum + r.rating, 0) / list.length
    : null;

  const onSale = saleActive(product);

  return (
    <>
      <p className="crumb">
        <Link href="/">All stores</Link>
        {" / "}
        <Link href={`/store/${product.stores.slug}`}>{product.stores.name}</Link>
        {" / "}
        {product.name}
      </p>

      <div className="product-layout">
        <div>
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image_url} alt={product.name} className="product-hero-img" />
          ) : (
            <div className="product-hero-img" aria-hidden="true" />
          )}
        </div>

        <div>
          <h1>{product.name}</h1>
          {avg != null && (
            <p><Stars rating={avg} /> {avg.toFixed(1)} · {list.length} review{list.length === 1 ? "" : "s"}</p>
          )}
          {product.tag && (
            <p>
              <Link href={`/store/${product.stores.slug}?tag=${encodeURIComponent(product.tag)}`} className="tag">
                {product.tag}
              </Link>
            </p>
          )}
          {product.description && <p style={{ color: "var(--muted)" }}>{product.description}</p>}

          <div className="price-row" style={{ margin: "1rem 0" }}>
            {onSale ? (
              <>
                <span className="price price-sale" style={{ fontSize: "1.6rem" }}>
                  {formatPrice(product.sale_price_cents, product.currency)}
                </span>
                <span className="price-old">{formatPrice(product.price_cents, product.currency)}</span>
                <span className="tag" style={{ background: "var(--sale-bg)", color: "var(--sale)", borderColor: "var(--sale)" }}>
                  -{salePercent(product)}%
                </span>
              </>
            ) : (
              <span className="price" style={{ fontSize: "1.6rem" }}>
                {formatPrice(product.price_cents, product.currency)}
              </span>
            )}
          </div>

          {onSale && <p><SaleCountdown endsAt={product.sale_ends_at} /></p>}

          <p><StockBadge stock={product.stock} /></p>
          <BuyButton productId={product.id} soldOut={product.stock === 0} />
        </div>
      </div>

      <div className="section-title">
        <h2>Reviews</h2>
        <small>{list.length === 0 ? "be the first" : `${list.length} so far`}</small>
      </div>

      <div className="panel">
        <ReviewForm productId={product.id} />
      </div>

      {list.map((r) => (
        <article key={r.id} className="review">
          <div className="review-head">
            <Stars rating={r.rating} />
            <strong>{r.author_name}</strong>
            <time dateTime={r.created_at}>
              {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </time>
          </div>
          <p>{r.body}</p>
        </article>
      ))}
    </>
  );
}
