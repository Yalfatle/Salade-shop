import Link from "next/link";
import BuyButton from "@/components/BuyButton";
import SaleCountdown from "@/components/SaleCountdown";
import { formatPrice, saleActive, salePercent } from "@/lib/format";

export function StockBadge({ stock }) {
  if (stock === 0) return <span className="stock-badge out">Out of stock</span>;
  if (stock != null && stock <= 5) return <span className="stock-badge low">Only {stock} left</span>;
  return null;
}

export default function ProductCard({ product, storeName = null, variant = "normal" }) {
  const onSale = saleActive(product);
  const big = variant === "big" && onSale;

  return (
    <div className={`card ${big ? "card-sale-big" : ""}`}>
      {onSale && !big && <span className="sale-badge">-{salePercent(product)}%</span>}
      <Link href={`/product/${product.id}`}>
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image_url} alt={product.name} className="product-img" />
        ) : (
          <div className="product-img" aria-hidden="true" />
        )}
      </Link>
      {big && <span className="sale-word">SALE −{salePercent(product)}%</span>}
      <h3><Link href={`/product/${product.id}`}>{product.name}</Link></h3>
      {storeName && <p>from {storeName}</p>}
      {product.tag && <span className="tag">{product.tag}</span>}
      <div className="price-row">
        {onSale ? (
          <>
            <span className={`price price-sale ${big ? "price-big" : ""}`}>
              {formatPrice(product.sale_price_cents, product.currency)}
            </span>
            <span className="price-old">{formatPrice(product.price_cents, product.currency)}</span>
          </>
        ) : (
          <span className="price">{formatPrice(product.price_cents, product.currency)}</span>
        )}
      </div>
      <StockBadge stock={product.stock} />
      {onSale && <SaleCountdown endsAt={product.sale_ends_at} />}
      <BuyButton productId={product.id} soldOut={product.stock === 0} />
    </div>
  );
}
