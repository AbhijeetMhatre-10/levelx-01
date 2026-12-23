export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function calculateBill(itemTotal: number, promoCode: string | null) {
  const cleanPromo = promoCode?.trim().toUpperCase() || null;
  let discount = 0;
  let promoError: string | null = null;

  if (cleanPromo) {
    if (cleanPromo === "ZAP50") {
      if (itemTotal >= 149) discount = 50;
      else promoError = "Add items worth ₹149+ to apply ZAP50";
    } else if (cleanPromo === "WELCOME30") {
      if (itemTotal >= 99) discount = 30;
      else promoError = "Add items worth ₹99+ to apply WELCOME30";
    } else {
      promoError = "Invalid code. Try ZAP50 or WELCOME30";
    }
  }

  const deliveryCharge = itemTotal === 0 || itemTotal >= 199 ? 0 : 15;
  const handlingFee = itemTotal === 0 ? 0 : 4;
  const grandTotal = Math.max(0, itemTotal + deliveryCharge + handlingFee - discount);
  const freeDeliveryShortfall = Math.max(0, 199 - itemTotal);

  return {
    itemTotal,
    deliveryCharge,
    handlingFee,
    discount,
    appliedPromo: discount > 0 ? cleanPromo : null,
    promoError,
    grandTotal,
    freeDeliveryShortfall,
  };
}
