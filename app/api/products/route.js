import { getSupabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin";

function parseStock(value) {
  if (value == null || value === "") return { ok: true, stock: null }; // null = not tracked
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) return { ok: false };
  return { ok: true, stock: n };
}

// Validates sale fields. Returns { error } or { sale_price_cents, sale_ends_at }.
function parseSale(body, priceCents) {
  const hasSalePrice = body.sale_price != null && body.sale_price !== "";
  const hasSaleEnd = Boolean(body.sale_ends_at);

  if (!hasSalePrice && !hasSaleEnd) return { sale_price_cents: null, sale_ends_at: null };
  if (!hasSalePrice || !hasSaleEnd) {
    return { error: "A sale needs both a sale price AND an end date. No forever-sales here." };
  }
  const saleEuros = Number(body.sale_price);
  if (!Number.isFinite(saleEuros) || saleEuros < 0 || Math.round(saleEuros * 100) >= priceCents) {
    return { error: "Sale price must be lower than the normal price." };
  }
  const endDate = new Date(body.sale_ends_at);
  if (Number.isNaN(endDate.getTime()) || endDate <= new Date()) {
    return { error: "Sale end date must be in the future." };
  }
  return { sale_price_cents: Math.round(saleEuros * 100), sale_ends_at: endDate.toISOString() };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const storeId = searchParams.get("store_id");

  const supabase = getSupabase();
  let query = supabase.from("products").select("*").order("created_at", { ascending: false });
  if (storeId) query = query.eq("store_id", storeId);

  const { data, error } = await query;
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
}

export async function POST(request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const body = await request.json();
  const name = (body.name || "").trim();
  const priceEuros = Number(body.price);

  if (!body.store_id) return Response.json({ error: "Pick a store first." }, { status: 400 });
  if (!name) return Response.json({ error: "A product needs a name." }, { status: 400 });
  if (!Number.isFinite(priceEuros) || priceEuros < 0) {
    return Response.json({ error: "Price must be a number, e.g. 19.99" }, { status: 400 });
  }
  const priceCents = Math.round(priceEuros * 100);

  const sale = parseSale(body, priceCents);
  if (sale.error) return Response.json({ error: sale.error }, { status: 400 });

  const stockParsed = parseStock(body.stock);
  if (!stockParsed.ok) return Response.json({ error: "Stock must be a whole number (or empty for untracked)." }, { status: 400 });

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("products")
    .insert({
      store_id: body.store_id,
      name,
      description: body.description?.trim() || null,
      price_cents: priceCents,
      image_url: body.image_url?.trim() || null,
      tag: body.tag?.trim().toLowerCase() || null,
      stock: stockParsed.stock,
      sale_price_cents: sale.sale_price_cents,
      sale_ends_at: sale.sale_ends_at
    })
    .select()
    .single();

  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json(data, { status: 201 });
}

export async function PATCH(request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const body = await request.json();
  if (!body.id) return Response.json({ error: "Missing product id." }, { status: 400 });

  const supabase = getSupabase();
  const { data: existing } = await supabase.from("products").select("*").eq("id", body.id).single();
  if (!existing) return Response.json({ error: "Product not found." }, { status: 404 });

  const update = {};

  if (body.name !== undefined) {
    const name = (body.name || "").trim();
    if (!name) return Response.json({ error: "A product needs a name." }, { status: 400 });
    update.name = name;
  }
  if (body.description !== undefined) update.description = body.description?.trim() || null;
  if (body.image_url !== undefined) update.image_url = body.image_url?.trim() || null; // "" clears the photo
  if (body.tag !== undefined) update.tag = body.tag?.trim().toLowerCase() || null;

  let priceCents = existing.price_cents;
  if (body.price !== undefined) {
    const priceEuros = Number(body.price);
    if (!Number.isFinite(priceEuros) || priceEuros < 0) {
      return Response.json({ error: "Price must be a number, e.g. 19.99" }, { status: 400 });
    }
    priceCents = Math.round(priceEuros * 100);
    update.price_cents = priceCents;
  }

  if (body.stock !== undefined) {
    const stockParsed = parseStock(body.stock);
    if (!stockParsed.ok) return Response.json({ error: "Stock must be a whole number (or empty for untracked)." }, { status: 400 });
    update.stock = stockParsed.stock;
  }

  // Stop a sale explicitly...
  if (body.clear_sale) {
    update.sale_price_cents = null;
    update.sale_ends_at = null;
  }
  // ...or set/replace one.
  else if (body.sale_price !== undefined || body.sale_ends_at !== undefined) {
    const sale = parseSale(body, priceCents);
    if (sale.error) return Response.json({ error: sale.error }, { status: 400 });
    update.sale_price_cents = sale.sale_price_cents;
    update.sale_ends_at = sale.sale_ends_at;
  }

  if (Object.keys(update).length === 0) {
    return Response.json({ error: "Nothing to update." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("products")
    .update(update)
    .eq("id", body.id)
    .select()
    .single();

  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json(data);
}

export async function DELETE(request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "Missing product id." }, { status: 400 });

  const supabase = getSupabase();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ deleted: true });
}
