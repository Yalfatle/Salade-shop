import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function StorePage({ params, searchParams }) {
  const { slug } = await params;
  const { tag } = await searchParams;
  const supabase = getSupabase();

  const { data: store } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!store) {
    return (
      <>
        <h1>Store not found</h1>
        <p><Link href="/">Back to all stores</Link></p>
      </>
    );
  }

  let query = supabase
    .from("products")
    .select("*")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false });
  if (tag) query = query.eq("tag", tag);
  const { data: products } = await query;

  const { data: allProducts } = await supabase
    .from("products")
    .select("tag")
    .eq("store_id", store.id);
  const tags = [...new Set((allProducts ?? []).map((p) => p.tag).filter(Boolean))];

  return (
    <>
      <p className="crumb"><Link href="/">← All stores</Link></p>
      <section className="hero">
        <h1>{store.name}</h1>
        {store.description && <p>{store.description}</p>}
      </section>

      {tags.length > 0 && (
        <div className="tag-row">
          <Link href={`/store/${store.slug}`} className={`tag ${!tag ? "active" : ""}`}>All</Link>
          {tags.map((t) => (
            <Link
              key={t}
              href={`/store/${store.slug}?tag=${encodeURIComponent(t)}`}
              className={`tag ${tag === t ? "active" : ""}`}
            >
              {t}
            </Link>
          ))}
        </div>
      )}

      {(products ?? []).length === 0 && (
        <p className="empty">Nothing here{tag ? ` under "${tag}"` : ""} yet.</p>
      )}

      <div className="grid">
        {(products ?? []).map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </>
  );
}
