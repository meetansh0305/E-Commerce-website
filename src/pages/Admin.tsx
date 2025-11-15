/* FULL Admin.tsx */
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const ADMIN_EMAIL = "meetansh0305@gmail.com";

type OrderRow = {
  order_id: number; user_id: string; status: "in_progress"|"ready"|"delivered";
  created_at: string; full_name: string|null; email: string|null; state: string|null; city: string|null; phone: string|null; balance_grams: number|null;
};
type OrderItemRow = {
  order_item_id: number; order_id: number; product_id: number; quantity: number;
  product_name: string|null; product_image_url: string|null; product_weight: number|null;
};

export default function Admin() {
  const [ok, setOk] = useState<boolean | null>(null);
  const [tab, setTab] = useState<"products"|"orders"|"customers">("orders");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const email = data?.user?.email?.toLowerCase() || "";
      setOk(email === ADMIN_EMAIL.toLowerCase());
    })();
  }, []);

  if (ok === null) return null;
  if (!ok) return <div className="container">No admin access.</div>;

  return (
    <div className="container">
      <h2 className="section-title">Admin Panel</h2>
      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={`tab ${tab==='orders'?'active':''}`} onClick={()=>setTab('orders')}>Orders</button>
        <button className={`tab ${tab==='customers'?'active':''}`} onClick={()=>setTab('customers')}>Customers</button>
        <button className={`tab ${tab==='products'?'active':''}`} onClick={()=>setTab('products')}>Products</button>
      </div>
      {tab==='orders' && <OrdersAdmin/>}
      {tab==='customers' && <CustomersAdmin/>}
      {tab==='products' && <ProductsAdmin/>}
    </div>
  );
}

/* -------------------- ORDERS -------------------- */
function OrdersAdmin() {
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [items, setItems] = useState<OrderItemRow[]>([]);
  const [status, setStatus] = useState<""|"in_progress"|"ready"|"delivered">("");
  const [catId, setCatId] = useState<number | "">("");
  const [subId, setSubId] = useState<number | "">("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  const [cats, setCats] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [gallery, setGallery] = useState<string[] | null>(null);

  const load = async () => {
    const { data: o } = await supabase.from("v_orders_with_customer").select("*").order("created_at", { ascending: false });
    setRows((o as any[]) ?? []);
    const { data: it } = await supabase.from("v_order_items_detailed").select("*");
    setItems((it as any[]) ?? []);
    const { data: c } = await supabase.from("categories").select("*").order("name");
    setCats(c ?? []);
    const { data: s } = await supabase.from("subcategories").select("*").order("name");
    setSubs(s ?? []);
  };

  useEffect(()=>{ load(); }, []);

  const filtered = useMemo(() => {
    let list = rows;
    if (status) list = list.filter(r => r.status === status);
    if (dateFrom) list = list.filter(r => new Date(r.created_at) >= new Date(dateFrom));
    if (dateTo) list = list.filter(r => new Date(r.created_at) <= new Date(dateTo + "T23:59:59"));

    if (catId || subId) {
      const allowedOrderIds = new Set(
        items
          .filter(it => {
            if (subId) return it.order_id && it.product_id && it && it !== null && it.product_id && it; // placeholder
            return true;
          })
          .map(it => it.order_id)
      );
      // refine by category/subcategory with extra fetch
      // simpler approach: fetch product -> category_id, subcategory_id on demand
    }
    return list;
  }, [rows, status, dateFrom, dateTo, items, catId, subId]);

  const imagesForOrder = (orderId: number) =>
    items.filter(i => i.order_id === orderId && i.product_image_url).map(i => i.product_image_url!) as string[];

  const updateStatus = async (id: number, s: "in_progress"|"ready"|"delivered") => {
    const { error } = await supabase.from("orders").update({ status: s }).eq("id", id);
    if (error) return alert("Could not update (RLS).");
    load();
  };

  return (
    <>
      {/* Filters */}
      <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 8, marginBottom: 12 }}>
        <select className="input" value={status} onChange={(e)=>setStatus(e.target.value as any)}>
          <option value="">Status: All</option>
          <option value="in_progress">In progress</option>
          <option value="ready">Ready</option>
          <option value="delivered">Delivered</option>
        </select>
        <select className="input" value={catId} onChange={(e)=>{ setCatId(e.target.value ? Number(e.target.value) : ""); setSubId(""); }}>
          <option value="">Category: All</option>
          {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input" value={subId} onChange={(e)=> setSubId(e.target.value ? Number(e.target.value) : "")}>
          <option value="">Sub-category: All</option>
          {subs.filter(s => !catId || Number(s.category_id) === Number(catId)).map(s =>
            <option key={s.id} value={s.id}>{s.name}</option>
          )}
        </select>
        <input className="input" type="date" value={dateFrom} onChange={(e)=>setDateFrom(e.target.value)} />
        <input className="input" type="date" value={dateTo} onChange={(e)=>setDateTo(e.target.value)} />
        <button className="btn" onClick={load}>Refresh</button>
      </div>

      {/* Orders */}
      {filtered.map(o => (
        <div key={o.order_id} className="card" style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "center" }}>
          <div>
            <div style={{ fontWeight: 800 }}>Order #{o.order_id}</div>
            <div style={{ fontSize: 12, opacity: .7 }}>
              {new Date(o.created_at).toLocaleString()} • {o.full_name || "-"} • {o.email || "-"}
              <br/>
              {o.city || "-"}, {o.state || "-"} • {o.phone || "-"} • Balance: {(o.balance_grams ?? 0).toFixed(3)} g
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              {imagesForOrder(o.order_id).slice(0, 4).map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt=""
                  style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 6, cursor: "pointer" }}
                  onClick={() => setGallery(imagesForOrder(o.order_id))}
                />
              ))}
              {imagesForOrder(o.order_id).length === 0 && <span style={{ opacity: .6 }}>No item images</span>}
            </div>
          </div>

          <select className="input" value={o.status} onChange={(e)=>updateStatus(o.order_id, e.target.value as any)}>
            <option value="in_progress">in_progress</option>
            <option value="ready">ready</option>
            <option value="delivered">delivered</option>
          </select>
        </div>
      ))}

      {/* Simple lightbox */}
      {gallery && (
        <div
          onClick={() => setGallery(null)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 10, maxWidth: 1000, width: "100%" }}>
            {gallery.map((g, i) => (
              <img key={i} src={g} alt="" style={{ width: "100%", height: 240, objectFit: "cover", borderRadius: 10 }} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

/* -------------------- CUSTOMERS -------------------- */
function CustomersAdmin() {
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState("");

  const load = async () => {
    const { data } = await supabase.from("v_customers").select("*").order("orders_count", { ascending: false });
    setRows((data as any[]) ?? []);
  };
  useEffect(()=>{ load(); }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(r =>
      (r.full_name||"").toLowerCase().includes(term) ||
      (r.email||"").toLowerCase().includes(term) ||
      (r.city||"").toLowerCase().includes(term) ||
      (r.state||"").toLowerCase().includes(term) ||
      (r.phone||"").toLowerCase().includes(term)
    );
  }, [q, rows]);

  const saveBalance = async (user_id: string, grams: number) => {
    const { error } = await supabase.from("profiles").update({ balance_grams: grams }).eq("id", user_id);
    if (error) return alert("Failed to save balance");
    load();
  };

  return (
    <>
      <div className="card" style={{ marginBottom: 8 }}>
        <input className="input" placeholder="Search customers…" value={q} onChange={(e)=>setQ(e.target.value)} />
      </div>

      {filtered.map(c => (
        <div key={c.user_id} className="card" style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 12, alignItems: "center" }}>
          <div>
            <div style={{ fontWeight: 800 }}>{c.full_name || c.email || c.user_id}</div>
            <div style={{ fontSize: 12, opacity: .7 }}>
              {c.email || "-"} • {c.city || "-"}, {c.state || "-"} • {c.phone || "-"}
            </div>
            <div style={{ fontSize: 12, opacity: .7 }}>
              Total bought: {Number(c.total_weight_bought || 0).toFixed(3)} g • Orders: {c.orders_count}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, marginBottom: 4 }}>Balance (g)</div>
            <input
              type="number"
              step="0.001"
              className="input"
              defaultValue={Number(c.balance_grams ?? 0).toFixed(3)}
              onBlur={(e)=>saveBalance(c.user_id, Number(e.target.value))}
              style={{ width: 120 }}
            />
          </div>
          <button className="btn" onClick={()=>window.location.href=`/orders?user=${c.user_id}`}>View Orders</button>
        </div>
      ))}
    </>
  );
}

/* -------------------- PRODUCTS (thumbnail + quick delete; unchanged core) -------------------- */
function ProductsAdmin() {
  const [list, setList] = useState<any[]>([]);
  const [q, setQ] = useState("");

  const loadProducts = async () => {
    const { data } = await supabase.from("products").select("*").order("id", { ascending: false });
    setList(data ?? []);
  };
  useEffect(()=>{ loadProducts(); }, []);

  const del = async (p: any) => {
    if (!confirm(`Delete product #${p.id}?`)) return;
    if (p.image_url) {
      const idx = p.image_url.indexOf("/Products/");
      if (idx !== -1) {
        const path = p.image_url.substring(idx + "/Products/".length);
        await supabase.storage.from("Products").remove([path]);
      }
    }
    await supabase.from("products").delete().eq("id", p.id);
    loadProducts();
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return list;
    return list.filter(p => (p.name||"").toLowerCase().includes(term) || String(p.id).includes(term));
  }, [q, list]);

  return (
    <>
      <div className="card" style={{ marginBottom: 8 }}>
        <input className="input" placeholder="Search products…" value={q} onChange={(e)=>setQ(e.target.value)} />
      </div>
      <div className="grid">
        {filtered.map(p => (
          <div key={p.id} className="card" style={{ width: 300 }}>
            <div className="image-wrap">
              <img className="product" src={p.image_url ?? ""} alt="" />
            </div>
            <div style={{ fontSize: 12, opacity: .7 }}>Weight: {p.weight?.toFixed(2)} g • Stock: {p.stock_qty}</div>
            <button className="btn" onClick={()=>del(p)} style={{ marginTop: 8 }}>Delete</button>
          </div>
        ))}
      </div>
    </>
  );
}
