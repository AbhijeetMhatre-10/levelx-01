import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { useCartStore } from "../store/useCartStore";
import type { Product } from "../types";

interface AddStepperProps {
  product: Product;
  size?: "sm" | "md";
}

export function AddStepper({ product, size = "sm" }: AddStepperProps) {
  const quantity = useCartStore((s) => s.items[product.id]?.quantity || 0);
  const addItem = useCartStore((s) => s.addItem);
  const decrementItem = useCartStore((s) => s.decrementItem);

  const dims = size === "md" ? "h-10 min-w-[104px] text-sm" : "h-8 min-w-[78px] text-xs";
  const isOutOfStock = product.stock <= 0;

  if (isOutOfStock) {
    return (
      <span
        className={`inline-flex ${dims} items-center justify-center rounded-lg border border-gray-200 bg-gray-100 px-3 font-semibold text-gray-400`}
      >
        Sold out
      </span>
    );
  }

  return (
    <div
      className="relative"
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {quantity === 0 ? (
          <motion.button
            key="add"
            type="button"
            onClick={() => addItem(product)}
            initial={{ scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.86, opacity: 0 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 520, damping: 28 }}
            className={`inline-flex ${dims} items-center justify-center rounded-lg border border-[#0C831F] bg-[#F2FBF4] px-3 font-bold tracking-wide text-[#0C831F] transition-colors hover:bg-[#0C831F] hover:text-white`}
          >
            ADD
          </motion.button>
        ) : (
          <motion.div
            key="stepper"
            initial={{ scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.86, opacity: 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 28 }}
            className={`inline-flex ${dims} items-center justify-between rounded-lg bg-[#0C831F] px-1.5 font-bold text-white shadow-sm`}
          >
            <motion.button
              type="button"
              aria-label={`Decrease quantity of ${product.name}`}
              whileTap={{ scale: 0.8 }}
              onClick={() => decrementItem(product.id)}
              className="flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-white/15"
            >
              <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
            </motion.button>
            <motion.span
              key={quantity}
              initial={{ y: -6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 26 }}
              className="min-w-[18px] text-center tabular-nums"
            >
              {quantity}
            </motion.span>
            <motion.button
              type="button"
              aria-label={`Increase quantity of ${product.name}`}
              whileTap={{ scale: 0.8 }}
              onClick={() => addItem(product)}
              className="flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-white/15"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
