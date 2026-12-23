import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, ShoppingBag } from "lucide-react";
import { useMemo } from "react";
import { formatINR } from "../lib/format";
import { useCartStore } from "../store/useCartStore";

export function FloatingCartPill() {
  const items = useCartStore((s) => s.items);
  const cartOpen = useCartStore((s) => s.cartOpen);
  const roverOpen = useCartStore((s) => s.roverOpen);
  const bounceKey = useCartStore((s) => s.bounceKey);
  const setCartOpen = useCartStore((s) => s.setCartOpen);

  const { count, total, thumbs } = useMemo(() => {
    const entries = Object.values(items);
    return {
      count: entries.reduce((sum, e) => sum + e.quantity, 0),
      total: entries.reduce((sum, e) => sum + e.product.price * e.quantity, 0),
      thumbs: entries.slice(0, 3).map((e) => e.product),
    };
  }, [items]);

  const visible = count > 0 && !cartOpen && !roverOpen;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 80, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 80, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          className="fixed bottom-5 left-0 right-0 z-40 flex justify-center px-4"
        >
          <motion.button
            key={bounceKey}
            type="button"
            onClick={() => setCartOpen(true)}
            initial={bounceKey > 0 ? { scale: 1.09, y: -4 } : false}
            animate={{ scale: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 520, damping: 18 }}
            className="flex w-full max-w-md items-center justify-between gap-4 rounded-2xl bg-[#0C831F] px-4 py-3 text-white shadow-pill ring-1 ring-white/15"
          >
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {thumbs.map((p) => (
                  <img
                    key={p.id}
                    src={p.imageUrl}
                    alt={p.name}
                    className="h-9 w-9 rounded-full border-2 border-[#0C831F] bg-white object-cover"
                  />
                ))}
              </div>
              <div className="text-left leading-tight">
                <p className="text-xs font-semibold text-white/85 tabular-nums">
                  {count} item{count === 1 ? "" : "s"}
                </p>
                <p className="text-base font-extrabold tabular-nums">{formatINR(total)}</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-sm font-bold">
              <ShoppingBag className="h-4 w-4" />
              View Cart
              <ChevronRight className="h-4 w-4" />
            </span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
