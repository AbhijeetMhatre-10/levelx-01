import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useCartStore } from "../store/useCartStore";

export function ToastStack() {
  const toasts = useCartStore((s) => s.toasts);
  const dismissToast = useCartStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-[70] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0 sm:items-end">
      <AnimatePresence>
        {toasts.map((toast) => {
          const isError = toast.tone === "error";
          const isInfo = toast.tone === "info";
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 460, damping: 28 }}
              className={`pointer-events-auto flex w-full items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl ${
                isError
                  ? "bg-red-600 text-white"
                  : isInfo
                    ? "bg-[#1C1C1C] text-white"
                    : "bg-[#1C1C1C] text-white"
              }`}
            >
              {isError ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-white" />
              ) : isInfo ? (
                <Info className="h-4 w-4 shrink-0 text-[#F8CB46]" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ADE80]" />
              )}
              <span className="flex-1">{toast.text}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(toast.id)}
                className="rounded-full p-0.5 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
