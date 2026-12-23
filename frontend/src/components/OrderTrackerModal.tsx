import { AnimatePresence, motion } from "framer-motion";
import { Bike, CheckCircle2, Package, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { formatINR } from "../lib/format";
import { useCartStore } from "../store/useCartStore";

const STAGES = [
  { key: "confirmed", label: "Order Confirmed", desc: "Store received your ZapCart bag", icon: CheckCircle2 },
  { key: "packing", label: "Packing", desc: "Fresh items hand-picked & sealed", icon: Package },
  { key: "out_for_delivery", label: "Out for Delivery", desc: "Rider is zooming to Pune", icon: Bike },
];

export function OrderTrackerModal() {
  const order = useCartStore((s) => s.activeOrder);
  const setActiveOrder = useCartStore((s) => s.setActiveOrder);
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    if (!order) {
      setStageIdx(0);
      return;
    }
    setStageIdx(0);
    const t1 = window.setTimeout(() => setStageIdx(1), 2600);
    const t2 = window.setTimeout(() => setStageIdx(2), 6200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [order]);

  const progress = stageIdx === 0 ? "18%" : stageIdx === 1 ? "58%" : "100%";

  return (
    <AnimatePresence>
      {order && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveOrder(null)}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="bg-[#0C831F] p-6 text-white">
              <button
                type="button"
                aria-label="Close tracker"
                onClick={() => setActiveOrder(null)}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 20, delay: 0.1 }}
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8CB46] text-[#1C1C1C]"
              >
                <Sparkles className="h-6 w-6" />
              </motion.div>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight">
                {stageIdx === 0
                  ? "Order Confirmed!"
                  : stageIdx === 1
                    ? "Packing your bag…"
                    : "On the way to you!"}
              </h2>
              <p className="mt-1 text-sm text-white/85">
                Order <span className="font-bold">{order.orderId}</span> • Arriving in{" "}
                <span className="font-extrabold text-[#F8CB46]">
                  {Math.max(2, order.etaMinutes - stageIdx * 2)} mins
                </span>
              </p>

              {/* Progress bar */}
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/20">
                <motion.div
                  initial={{ width: "8%" }}
                  animate={{ width: progress }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full bg-[#F8CB46]"
                />
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                {STAGES.map((stage, idx) => {
                  const done = idx <= stageIdx;
                  const active = idx === stageIdx;
                  const Icon = stage.icon;
                  return (
                    <div key={stage.key} className="flex items-start gap-3">
                      <motion.div
                        animate={{ scale: active ? 1.1 : 1 }}
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          done ? "bg-[#0C831F] text-white" : "bg-[#F7F8FA] text-gray-400"
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </motion.div>
                      <div className="flex-1 pt-0.5">
                        <div className="flex items-center gap-2">
                          <p className={`text-sm font-bold ${done ? "text-[#1C1C1C]" : "text-gray-400"}`}>
                            {stage.label}
                          </p>
                          {active && (
                            <span className="rounded-full bg-[#FEF9C3] px-2 py-0.5 text-[10px] font-bold text-[#1C1C1C]">
                              LIVE
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6B7280]">{stage.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#F7F8FA] px-4 py-3 text-sm">
                <span className="font-medium text-[#6B7280]">
                  {order.items.reduce((s, i) => s + i.quantity, 0)} items • {order.address}
                </span>
                <span className="font-extrabold tabular-nums text-[#1C1C1C]">
                  {formatINR(order.grandTotal)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="mt-4 w-full rounded-xl bg-[#1C1C1C] py-3 text-sm font-bold text-white transition-colors hover:bg-black"
              >
                Continue Shopping
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
