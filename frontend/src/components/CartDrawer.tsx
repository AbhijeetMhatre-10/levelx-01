import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, Loader2, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { placeOrder } from "../lib/api";
import { calculateBill, formatINR } from "../lib/format";
import { useCartStore } from "../store/useCartStore";
import type { Product } from "../types";
import { AddStepper } from "./AddStepper";
import { PairedStrip } from "./PairedStrip";

interface CartDrawerProps {
  quickAddProducts: Product[];
}

export function CartDrawer({ quickAddProducts }: CartDrawerProps) {
  const items = useCartStore((s) => s.items);
  const cartOpen = useCartStore((s) => s.cartOpen);
  const promoCode = useCartStore((s) => s.promoCode);
  const setCartOpen = useCartStore((s) => s.setCartOpen);
  const setPromoCode = useCartStore((s) => s.setPromoCode);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const setActiveOrder = useCartStore((s) => s.setActiveOrder);
  const pushToast = useCartStore((s) => s.pushToast);

  const [promoInput, setPromoInput] = useState(promoCode || "");
  const [placing, setPlacing] = useState(false);

  const entries = useMemo(() => Object.values(items), [items]);
  const rawTotal = useMemo(
    () => entries.reduce((sum, e) => sum + e.product.price * e.quantity, 0),
    [entries]
  );
  const bill = useMemo(() => calculateBill(rawTotal, promoCode), [rawTotal, promoCode]);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoCode(null);
      return;
    }
    setPromoCode(cleaned);
    const check = calculateBill(rawTotal, cleaned);
    if (check.appliedPromo) {
      pushToast(`${check.appliedPromo} applied — ₹${check.discount} saved!`, "success");
    } else if (check.promoError) {
      pushToast(check.promoError, "error");
    }
  };

  const handlePlaceOrder = async () => {
    if (entries.length === 0) return;
    setPlacing(true);
    try {
      const order = await placeOrder({
        items: entries.map((e) => ({ productId: e.product.id, quantity: e.quantity })),
        promoCode: bill.appliedPromo || undefined,
        address: "Koregaon Park, Pune",
      });
      clearCart();
      setPromoInput("");
      setCartOpen(false);
      setActiveOrder(order);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not place order.", "error");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#1C1C1C]">My Cart</h2>
                <p className="flex items-center gap-1 text-xs font-semibold text-[#0C831F]">
                  <Clock className="h-3.5 w-3.5" />
                  Delivery in 8 mins • Pune
                </p>
              </div>
              <button
                type="button"
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F8FA] text-[#1C1C1C] transition-colors hover:bg-gray-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {entries.length === 0 ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F7F8FA] text-[#6B7280]">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-[#1C1C1C]">Your cart is empty</h3>
                  <p className="mt-1 max-w-xs text-xs text-[#6B7280]">
                    Add fresh staples below or launch Recipe Rover to build a meal cart in one tap.
                  </p>

                  {quickAddProducts.length > 0 && (
                    <div className="mt-6 w-full text-left">
                      <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-[#6B7280]">
                        Quick-add essentials
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {quickAddProducts.slice(0, 4).map((p) => (
                          <div
                            key={p.id}
                            className="flex flex-col justify-between rounded-xl border border-gray-100 bg-[#F7F8FA] p-2.5"
                          >
                            <div className="flex items-center gap-2">
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="h-10 w-10 rounded-lg bg-white object-cover"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-[11.5px] font-bold text-[#1C1C1C]">{p.name}</p>
                                <p className="text-[10px] text-[#6B7280]">{p.unit}</p>
                              </div>
                            </div>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="text-xs font-extrabold tabular-nums">{formatINR(p.price)}</span>
                              <AddStepper product={p} size="sm" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Free delivery nudge */}
                  {bill.freeDeliveryShortfall > 0 ? (
                    <div className="mb-4 rounded-xl bg-[#FEF9C3]/70 px-3.5 py-2.5 text-xs font-semibold text-[#1C1C1C]">
                      Add <span className="font-extrabold tabular-nums">{formatINR(bill.freeDeliveryShortfall)}</span>{" "}
                      more for <span className="font-bold text-[#0C831F]">FREE delivery</span>
                    </div>
                  ) : (
                    <div className="mb-4 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-[#0C831F]">
                      You unlocked FREE instant delivery!
                    </div>
                  )}

                  {/* Staggered Cart Items */}
                  <div className="space-y-2.5">
                    <AnimatePresence initial={false}>
                      {entries.map(({ product, quantity }, idx) => (
                        <motion.div
                          key={product.id}
                          layout
                          initial={{ opacity: 0, x: 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -24, height: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-[#F7F8FA] p-2.5"
                        >
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-14 w-14 shrink-0 rounded-xl bg-white object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-[#1C1C1C]">{product.name}</p>
                            <p className="text-[11px] font-medium text-[#6B7280]">{product.unit}</p>
                            <div className="mt-1 flex items-center gap-1.5">
                              <span className="text-sm font-extrabold tabular-nums text-[#1C1C1C]">
                                {formatINR(product.price * quantity)}
                              </span>
                              {product.mrp > product.price && (
                                <span className="text-[11px] tabular-nums text-[#6B7280] line-through">
                                  {formatINR(product.mrp * quantity)}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1.5">
                            <AddStepper product={product} size="sm" />
                            <button
                              type="button"
                              aria-label={`Remove ${product.name}`}
                              onClick={() => removeItem(product.id)}
                              className="text-gray-400 transition-colors hover:text-red-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Promo code */}
                  <form onSubmit={handleApplyPromo} className="mt-5">
                    <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 focus-within:border-[#0C831F]">
                      <Tag className="h-4 w-4 text-[#0C831F]" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        placeholder="Promo code (try ZAP50)"
                        className="w-full bg-transparent text-xs font-bold uppercase tracking-wide text-[#1C1C1C] placeholder:font-medium placeholder:normal-case placeholder:tracking-normal placeholder:text-[#6B7280] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#1C1C1C] px-3 py-1 text-xs font-bold text-white hover:bg-black"
                      >
                        Apply
                      </button>
                    </div>
                    {bill.appliedPromo && (
                      <div className="mt-1.5 flex items-center justify-between text-xs font-semibold text-[#0C831F]">
                        <span>{bill.appliedPromo} applied — saving {formatINR(bill.discount)}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setPromoCode(null);
                            setPromoInput("");
                          }}
                          className="underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    {bill.promoError && (
                      <p className="mt-1.5 text-xs font-medium text-red-600">{bill.promoError}</p>
                    )}
                  </form>

                  {/* Bill breakdown */}
                  <div className="mt-5 rounded-2xl border border-gray-100 bg-[#F7F8FA] p-4 text-xs">
                    <h3 className="mb-2.5 text-sm font-extrabold text-[#1C1C1C]">Bill details</h3>
                    <div className="space-y-2 text-[#4B5563]">
                      <div className="flex justify-between">
                        <span>Item total</span>
                        <span className="font-bold tabular-nums text-[#1C1C1C]">
                          {formatINR(bill.itemTotal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery charge</span>
                        <span className={`font-bold tabular-nums ${bill.deliveryCharge === 0 ? "text-[#0C831F]" : "text-[#1C1C1C]"}`}>
                          {bill.deliveryCharge === 0 ? "FREE" : formatINR(bill.deliveryCharge)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Handling fee</span>
                        <span className="font-bold tabular-nums text-[#1C1C1C]">
                          {formatINR(bill.handlingFee)}
                        </span>
                      </div>
                      {bill.discount > 0 && (
                        <div className="flex justify-between text-[#0C831F]">
                          <span>Promo discount ({bill.appliedPromo})</span>
                          <span className="font-bold tabular-nums">-{formatINR(bill.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-gray-200 pt-2.5 text-sm font-extrabold text-[#1C1C1C]">
                        <span>Grand total</span>
                        <span className="tabular-nums">{formatINR(bill.grandTotal)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Frequently Paired inside cart drawer */}
                  <PairedStrip compact title="Frequently paired" />
                </>
              )}
            </div>

            {/* Footer Checkout CTA */}
            {entries.length > 0 && (
              <div className="border-t border-gray-100 bg-white px-5 py-4">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  disabled={placing}
                  onClick={handlePlaceOrder}
                  className="flex w-full items-center justify-between rounded-2xl bg-[#0C831F] px-5 py-3.5 text-white shadow-sm transition-colors hover:bg-[#096818] disabled:opacity-60"
                >
                  <div className="text-left leading-tight">
                    <p className="text-base font-extrabold tabular-nums">{formatINR(bill.grandTotal)}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-white/80">
                      TOTAL
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                    {placing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Placing…
                      </>
                    ) : (
                      <>
                        Place Order
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </span>
                </motion.button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
