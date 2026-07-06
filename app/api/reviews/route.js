import { getSupabase } from "@/lib/supabase";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("product_id");
  if (!productId) return Response.json({ error: "Missing product_id." }, { status: 400 });

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
}

export async function POST(request) {
  const body = await request.json();
  const name = (body.author_name || "").trim();
  const text = (body.body || "").trim();
  const rating = Number(body.rating);

  if (!body.product_id) return Response.json({ error: "Missing product." }, { status: 400 });
  if (!name || name.length > 40) return Response.json({ error: "Name required (max 40 chars)." }, { status: 400 });
  if (!text || text.length > 600) return Response.json({ error: "Review required (max 600 chars)." }, { status: 400 });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ error: "Rating must be 1-5." }, { status: 400 });
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .insert({ product_id: body.product_id, author_name: name, rating, body: text })
    .select()
    .single();

  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json(data, { status: 201 });
}
