import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

export default async function Sidebar() {
  let stores = [];
  try {
    const supabase = getSupabase();
    const { data } = await supabase
      .from("stores")
      .select("name, slug")
      .order("name", { ascending: true });
    stores = data ?? [];
  } catch {
    // DB not configured yet - sidebar just shows the basics.
  }

  return (
    <aside className="sidebar">
      <nav aria-label="Site navigation">
        <p className="side-head">Browse</p>
        <Link href="/" className="side-link">🏠 Home</Link>
        <a href="/#sales" className="side-link side-sale">🍅 On sale</a>

        {stores.length > 0 && (
          <>
            <p className="side-head">Stores</p>
            {stores.map((s) => (
              <Link key={s.slug} href={`/store/${s.slug}`} className="side-link">
                {s.name}
              </Link>
            ))}
          </>
        )}
      </nav>
    </aside>
  );
}
