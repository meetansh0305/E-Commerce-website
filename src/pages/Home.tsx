import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useNavigate } from "react-router-dom";

type Category = { id: number; name: string; banner_url?: string | null };
type Tile = { id: number; name: string; category_id: number; preview_url?: string | null };

export default function Home() {
  const [cats, setCats] = useState<Category[]>([]);
  const [tilesByCat, setTilesByCat] = useState<Record<number, Tile[]>>({});
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const { data: categories } = await supabase
        .from("categories")
        .select("id,name,banner_url")
        .order("name");
      setCats(categories ?? []);

      const { data: subs } = await supabase
        .from("subcategories")
        .select("id,name,category_id")
        .order("name");

      const map: Record<number, Tile[]> = {};
      for (const sc of subs ?? []) {
        // pick first product image as preview
        const { data: prod } = await supabase
          .from("products")
          .select("id,image_url")
          .eq("subcategory_id", sc.id)
          .order("id", { ascending: true })
          .limit(1);
        const preview = prod?.[0]?.image_url ?? null;
        map[sc.category_id] = map[sc.category_id] || [];
        map[sc.category_id].push({ id: sc.id, name: sc.name, category_id: sc.category_id, preview_url: preview });
      }
      setTilesByCat(map);
    })();
  }, []);

  return (
    <div>
      {/* Centered aesthetic sentence + clickable header */}
      <div
        style={{
          width: "100%",
          height: 300,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.02), rgba(0,0,0,0.02))",
        }}
      >
        <div style={{
          textAlign: "center",
          padding: "18px 22px",
          borderRadius: 12,
        }}>
          <div style={{ fontSize: 30, fontWeight: 800, marginBottom: 8 }}>
            Discover heirloom quality jewellery
          </div>
          <div style={{ opacity: 0.8, marginBottom: 12 }}>
            Explore by category — click a category heading to view its sub-categories and products
          </div>
        </div>
      </div>

      <div className="container" style={{ display: "grid", gap: 28 }}>
        {cats.map((c) => (
          <section key={c.id}>
            <div
              onClick={() => navigate(`/category/${c.id}`)}
              style={{
                cursor: "pointer",
                fontSize: 22,
                fontWeight: 900,
                marginBottom: 12,
              }}
            >
              {c.name}
            </div>

            <div className="grid">
              {(tilesByCat[c.id] ?? []).map((t) => (
                <div
                  key={t.id}
                  className="card"
                  style={{ cursor: "pointer", textAlign: "center" }}
                  onClick={() => navigate(`/subcategory/${t.id}`)}
                >
                  <div className="image-wrap">
                    <img
                      className="product"
                      src={t.preview_url ?? "https://images.unsplash.com/photo-1606313564200-e75d5e30476e?q=80&w=1200&auto=format&fit=crop"}
                      alt={t.name}
                    />
                  </div>
                  <div style={{ fontWeight: 700 }}>{t.name}</div>
                </div>
              ))}
              {(tilesByCat[c.id] ?? []).length === 0 && (
                <div style={{ opacity: 0.6 }}>No sub-categories yet.</div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
