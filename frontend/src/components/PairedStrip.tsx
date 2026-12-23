import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchRecommendations } from "../lib/api";
import { formatINR } from "../lib/format";
import { useCartStore } from "../store/useCartStore";
import type { Product } from "../types";
import { AddStepper } from "./AddStepper";

interface PairedStripProps {
  compact?: boolean;
  title?: string;
}

export function PairedStrip({ compact = false, title = "Frequently paired with your cart" }: PairedStripProps) {
  const items = useCartStore((s) => s.items);
  const setQuickViewProduct = useCartStore((s) => s.setQuickViewProduct);
  const cartIdsKey = Object.keys(items).sort().join(",");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const cartIds = cartIdsKey ? cartIdsKey.split(",") : [];
    setLoading(true);
    fetchRecommendations(cartIds, compact ? 4 : 6)
      .then((res) => {
        if (active) setProducts(res);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [cartIdsKey, compact]);

  if (!loading && products.length === 0) return null;

  return (
    <div className={compact ? "mt-5" : "mx-auto max-w-7xl px-4 pt-8 sm:px-6"}>
      <div className="mb-3 flex items-center gap-2">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#FEF9C3] text-[#1C1C1C]">
          <Sparkles className="h-3.5 w-3.5 text-[#0C831F]" />
        </span>
        <h2 className={compact ? "text-sm font-bold text-[#1C1C1C]" : "text-lg font-extrabold tracking-tight text-[#1C1C1C]"}>
          {title}
        </h2>
      </div>

      {compact ? (
        <div className="grid grid-cols-2 gap-2.5">
          {loading
            ? [0, 1].map((i) => <div key={i} className="shimmer h-20 rounded-xl" />)
            : products.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between rounded-xl border border-gray-100 bg-[#F7F8FA] p-2.5"
                >
                  <div className="flex items-start gap-2">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="h-11 w-11 shrink-0 rounded-lg bg-white object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[11.5px] font-bold leading-tight text-[#1C1C1C]">
                        {p.name}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#6B7280]">{p.unit}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold tabular-nums text-[#1C1C1C]">
                      {formatINR(p.price)}
                    </span>
                    <AddStepper product={p} size="sm" />
                  </div>
                </div>
              ))}
        </div>
      ) : (
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
          {loading
            ? [0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="shimmer h-24 w-64 shrink-0 rounded-2xl" />
              ))
            : products.map((p) => (
                <motion.div
                  key={p.id}
                  whileHover={{ y: -3 }}
                  onClick={() => setQuickViewProduct(p)}
                  className="flex w-64 shrink-0 cursor-pointer items-center gap-3 rounded-2xl border border-gray-100 bg-[#F7F8FA] p-2.5 transition-shadow hover:bg-white hover:shadow-card"
                >
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="h-16 w-16 shrink-0 rounded-xl bg-white object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#1C1C1C]">{p.name}</p>
                    <p className="text-[11px] text-[#6B7280]">{p.unit}</p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold tabular-nums text-[#1C1C1C]">
                        {formatINR(p.price)}
                      </span>
                      <AddStepper product={p} size="sm" />
                    </div>
                  </div>
                </motion.div>
              ))}
        </div>
      )}
    </div>
  );
}
