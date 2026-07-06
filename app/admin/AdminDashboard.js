"use client";

import { useEffect, useState, useCallback } from "react";
import { formatPrice, saleActive } from "@/lib/format";

// ISO timestamp -> value usable by <input type="datetime-local">
function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const emptyForm = {
  name: "", desc: "", price: "", image: "", tag: "", stock: "",
  salePrice: "", saleEnd: ""
};

export default function AdminDashboard({ adminEmail }) {
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedStore, setSelectedStore] = useState("");
  const [notice, setNotice] = useState(null);

  const [storeName, setStoreName] = useState("");
  const [storeDesc, setStoreDesc] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null); // null = adding new
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const loadStores = useCallback(async () => {
    const res = await fetch("/api/stores");
    const data = await res.json();
    if (Array.isArray(data)) {
      setStores(data);
      if (data.length && !selectedStore) setSelectedStore(data[0].id);
    }
  }, [selectedStore]);

  const loadProducts = useCallback(async () => {
    if (!selectedStore) { setProducts([]); return; }
    const res = await fetch(`/api/products?store_id=${selectedStore}`);
    const data = await res.json();
    if (Array.isArray(data)) setProducts(data);
  }, [selectedStore]);

  useEffect(() => { loadStores(); }, [loadStores]);
  useEffect(() => { loadProducts(); }, [loadProducts]);

  function flash(text, isError = false) {
    setNotice({ text, isError });
    setTimeout(() => setNotice(null), 4500);
  }

  async function createStore() {
    const res = await fetch("/api/stores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: storeName, description: storeDesc })
    });
    const data = await res.json();
    if (!res.ok) return flash(data.error, true);
    setStoreName(""); setStoreDesc("");
    setSelectedStore(data.id);
    flash(`Store "${data.name}" created — live at /store/${data.slug}`);
    loadStores();
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      desc: p.description ?? "",
      price: (p.price_cents / 100).toFixed(2),
      image: p.image_url ?? "",
      tag: p.tag ?? "",
      stock: p.stock == null ? "" : String(p.stock),
      salePrice: p.sale_price_cents == null ? "" : (p.sale_price_cents / 100).toFixed(2),
      saleEnd: toLocalInput(p.sale_ends_at)
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function saveProduct() {
    const payload = {
      name: form.name,
      description: form.desc,
      price: form.price,
      image_url: form.image, // empty string = delete the photo
      tag: form.tag,
      stock: form.stock,
      sale_price: form.salePrice,
      sale_ends_at: form.saleEnd ? new Date(form.saleEnd).toISOString() : ""
    };
    // No sale fields at all? Editing should clear any existing sale.
    if (editingId && !form.salePrice && !form.saleEnd) {
      payload.clear_sale = true;
      delete payload.sale_price;
      delete payload.sale_ends_at;
    }

    const res = await fetch("/api/products", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingId ? { id: editingId, ...payload } : { store_id: selectedStore, ...payload })
    });
    const data = await res.json();
    if (!res.ok) return flash(data.error, true);
    flash(editingId ? `"${data.name}" updated.` : `"${data.name}" added.`);
    cancelEdit();
    loadProducts();
  }

  async function stopSale(p) {
    const res = await fetch("/api/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, clear_sale: true })
    });
    const data = await res.json();
    if (!res.ok) return flash(data.error, true);
    flash(`Sale on "${p.name}" stopped.`);
    loadProducts();
  }

  async function deleteProduct(id) {
    const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) return flash(data.error, true);
    if (editingId === id) cancelEdit();
    flash("Product removed.");
    loadProducts();
  }

  const currentStore = stores.find((s) => s.id === selectedStore);

  return (
    <>
      <section className="hero">
        <h1>Admin dashboard</h1>
        <p>Logged in as {adminEmail}. Create stores, add and edit products, run (real) sales.</p>
      </section>

      {notice && <div className={`notice ${notice.isError ? "error" : ""}`}>{notice.text}</div>}

      <div className="panel">
        <h2>Create a store</h2>
        <div className="field">
          <label htmlFor="store-name">Store name</label>
          <input id="store-name" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="e.g. Vinyl Basement" />
        </div>
        <div className="field">
          <label htmlFor="store-desc">Description (optional)</label>
          <input id="store-desc" value={storeDesc} onChange={(e) => setStoreDesc(e.target.value)} placeholder="What does this store sell?" />
        </div>
        <button className="btn" onClick={createStore} disabled={!storeName.trim()}>Create store</button>
      </div>

      <div className="panel">
        <h2>{editingId ? "Edit product" : "Add a product"}</h2>
        {editingId && (
          <div className="notice">
            Editing an existing product.{" "}
            <button className="btn btn-danger" onClick={cancelEdit}>Cancel, go back to adding</button>
          </div>
        )}
        {stores.length === 0 ? (
          <p className="empty">Create a store first — products need somewhere to live.</p>
        ) : (
          <>
            {!editingId && (
              <div className="field">
                <label htmlFor="store-select">Store</label>
                <select id="store-select" value={selectedStore} onChange={(e) => setSelectedStore(e.target.value)}>
                  {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}
            <div className="field-row">
              <div className="field">
                <label htmlFor="p-name">Product name</label>
                <input id="p-name" value={form.name} onChange={set("name")} placeholder="e.g. Blue Note LP" />
              </div>
              <div className="field">
                <label htmlFor="p-price">Price in € (e.g. 19.99)</label>
                <input id="p-price" value={form.price} onChange={set("price")} inputMode="decimal" placeholder="19.99" />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="p-tag">Tag</label>
                <input id="p-tag" value={form.tag} onChange={set("tag")} placeholder="e.g. vinyl" />
              </div>
              <div className="field">
                <label htmlFor="p-stock">Stock (empty = untracked, 0 = sold out)</label>
                <input id="p-stock" value={form.stock} onChange={set("stock")} inputMode="numeric" placeholder="e.g. 12" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="p-img">Image URL (clear this field to delete the photo)</label>
              <input id="p-img" value={form.image} onChange={set("image")} placeholder="https://…" />
              {form.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.image} alt="Preview" style={{ maxWidth: 180, borderRadius: 8, border: "1px solid var(--line)", marginTop: 6 }} />
              )}
            </div>
            <div className="field">
              <label htmlFor="p-desc">Description (optional)</label>
              <textarea id="p-desc" rows={2} value={form.desc} onChange={set("desc")} />
            </div>

            <h3>Sale (optional — and honest)</h3>
            <p style={{ color: "var(--muted)", fontSize: "0.88rem", marginTop: 0 }}>
              A sale needs BOTH fields; the countdown ends on this real date. When editing,
              clearing both fields stops the sale. (Fake countdowns are illegal in the EU —
              set a fresh sale each week instead, takes ten seconds.)
            </p>
            <div className="field-row">
              <div className="field">
                <label htmlFor="p-sale-price">Sale price in €</label>
                <input id="p-sale-price" value={form.salePrice} onChange={set("salePrice")} inputMode="decimal" placeholder="14.99" />
              </div>
              <div className="field">
                <label htmlFor="p-sale-end">Sale ends</label>
                <input id="p-sale-end" type="datetime-local" value={form.saleEnd} onChange={set("saleEnd")} />
              </div>
            </div>

            <button className="btn" onClick={saveProduct} disabled={!form.name.trim() || !form.price.trim()}>
              {editingId ? "Save changes" : "Add product"}
            </button>
          </>
        )}
      </div>

      {currentStore && (
        <div className="panel">
          <h2>Products in {currentStore.name}</h2>
          {products.length === 0 ? (
            <p className="empty">Nothing yet.</p>
          ) : (
            <ul className="admin-list">
              {products.map((p) => (
                <li key={p.id}>
                  <span>
                    <strong>{p.name}</strong> — {formatPrice(p.price_cents, p.currency)}
                    {p.stock != null && (
                      <> · {p.stock === 0
                        ? <span style={{ color: "var(--danger)", fontWeight: 600 }}>sold out</span>
                        : `${p.stock} in stock`}</>
                    )}
                    {saleActive(p) && (
                      <> · <span style={{ color: "var(--sale)", fontWeight: 600 }}>
                        on sale {formatPrice(p.sale_price_cents, p.currency)} until {new Date(p.sale_ends_at).toLocaleString()}
                      </span></>
                    )}
                    {p.tag && <> · <span className="tag">{p.tag}</span></>}
                  </span>
                  <span style={{ display: "flex", gap: "0.4rem", flexShrink: 0 }}>
                    <button className="btn" style={{ padding: "0.3rem 0.8rem", fontSize: "0.8rem" }} onClick={() => startEdit(p)}>
                      Edit
                    </button>
                    {saleActive(p) && (
                      <button className="btn btn-danger" onClick={() => stopSale(p)}>Stop sale</button>
                    )}
                    <button className="btn btn-danger" onClick={() => deleteProduct(p.id)}>Delete</button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p style={{ marginTop: "1rem" }}>
            Public page: <a href={`/store/${currentStore.slug}`}>/store/{currentStore.slug}</a>
          </p>
        </div>
      )}
    </>
  );
}
