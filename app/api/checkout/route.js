// ============================================================
//  PAYMENTS - READY TO INSTALL, NOT INSTALLED (on purpose).
//
//  When you're ready to take money (README step 8):
//    1. Run:  npm install stripe
//    2. Create a Stripe account, grab your secret key,
//       put it in .env.local as STRIPE_SECRET_KEY
//    3. Delete the "NOT CONFIGURED" block below and
//       uncomment the Stripe block underneath it.
// ============================================================

import { getSupabase } from "@/lib/supabase";

export async function POST(request) {
  const { productId } = await request.json();

  const supabase = getSupabase();
  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .single();

  if (!product) {
    return Response.json({ error: "Product not found." }, { status: 404 });
  }

  // Stock check: null = untracked, 0 = sold out.
  // (Once Stripe is live, decrement stock in a Stripe webhook after payment.)
  if (product.stock === 0) {
    return Response.json({ error: `"${product.name}" is sold out.` }, { status: 409 });
  }

  // ---------- NOT CONFIGURED (delete this block when installing Stripe) ----------
  return Response.json(
    { error: `Payments aren't set up yet — "${product.name}" can't be purchased for now.` },
    { status: 501 }
  );
  // -------------------------------------------------------------------------------

  /* ---------- STRIPE (uncomment when ready) ----------
  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: (product.currency || "EUR").toLowerCase(),
          product_data: {
            name: product.name,
            ...(product.image_url ? { images: [product.image_url] } : {})
          },
          unit_amount: product.price_cents
        },
        quantity: 1
      }
    ],
    success_url: `${process.env.APP_BASE_URL}/?paid=1`,
    cancel_url: `${process.env.APP_BASE_URL}/`
  });

  return Response.json({ url: session.url });
  ---------------------------------------------------- */
}
