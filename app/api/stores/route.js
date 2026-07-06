import { getSupabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin";
import { slugify } from "@/lib/format";

export async function GET() {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
}

export async function POST(request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const body = await request.json();
  const name = (body.name || "").trim();
  if (!name) return Response.json({ error: "A store needs a name." }, { status: 400 });

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("stores")
    .insert({
      name,
      slug: slugify(body.slug?.trim() || name),
      description: body.description?.trim() || null
    })
    .select()
    .single();

  if (error) {
    const msg = error.code === "23505" ? "That URL slug is taken - pick another." : error.message;
    return Response.json({ error: msg }, { status: 400 });
  }
  return Response.json(data, { status: 201 });
}
