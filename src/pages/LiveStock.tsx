import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import type { Product } from "../types";
import ProductCard from "../components/ProductCard";

export default function LiveStock() {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    supabase
      .from("products")
      .select("*")
      .eq("is_live_stock", true)
      .order("id", { ascending: false })
      .then(({ data }) => setItems(data ?? []));
  }, []);

  return (
    <div className="container">
      <h2 className="section-title">Live Stock</h2>

      <div className="grid">
        {items.map((product) => (
          <ProductCard key={product.id} p={product} />
        ))}
      </div>

      {items.length === 0 && <p>No live stock items available.</p>}
    </div>
  );
}
