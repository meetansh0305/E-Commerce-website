import React from "react";

type Product = {
  id: number;
  image_url: string | null;
  weight?: number | null;
  is_live_stock?: boolean;
};

type Props = {
  p: Product;
  onClickAdd?: (product: Product) => void;
};

export default function ProductCard({ p, onClickAdd }: Props) {
  return (
    <div className="card" style={{ width: 300 }}>
      <div className="image-wrap" style={{ position: "relative" }}>
        {p.is_live_stock && (
          <div style={{
            position: "absolute",
            top: 8,
            right: 8,
            background: "#0f8f4f",
            color: "#fff",
            fontSize: 11,
            padding: "3px 8px",
            borderRadius: 999,
            zIndex: 2
          }}>
            LIVE STOCK
          </div>
        )}
        <img
          className="product"
          src={p.image_url ?? ""}
          alt=""
          onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1606313564200-e75d5e30476e?q=80&w=1200&auto=format&fit=crop"; }}
        />
      </div>

      {/* Name removed as requested. Only weight shown (if available). */}
      {typeof p.weight === "number" && (
        <div style={{ fontSize: 12, opacity: 0.8 }}>{p.weight.toFixed(2)} g</div>
      )}

      <div style={{ marginTop: 8 }}>
        <button
          className="btn primary"
          onClick={() => onClickAdd ? onClickAdd(p) : alert("Add to cart clicked")}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
