import { useCallback } from "react";
import { generateReference } from "../utils/helpers";

const PAYSTACK_PUBLIC_KEY = "pk_live_ed9dc2c07328ff110f7ebe1da00e4755f96dcb6d";

/**
 * Hook to initialize and trigger Paystack payment popup
 */
export function usePaystack() {
  const initializePayment = useCallback(
    ({ email, amount, cartItems, onSuccess, onCancel }) => {
      // Ensure PaystackPop is available from the loaded script
      if (typeof window.PaystackPop === "undefined") {
        alert(
          "Paystack SDK failed to load. Please check your internet connection and try again."
        );
        return;
      }

      const reference = generateReference();
      const amountInPesewas = Math.round(amount * 100); // Convert GHS to pesewas

      const handler = window.PaystackPop.setup({
        key: PAYSTACK_PUBLIC_KEY,
        email: email,
        amount: amountInPesewas,
        currency: "GHS",
        ref: reference,
        label: "NyansaPOS",
        metadata: {
          custom_fields: [
            {
              display_name: "Cart Items",
              variable_name: "cart_items",
              value: cartItems.map((i) => `${i.name} x${i.quantity}`).join(", "),
            },
            {
              display_name: "Items Count",
              variable_name: "items_count",
              value: cartItems.reduce((s, i) => s + i.quantity, 0),
            },
          ],
        },
        callback: function (response) {
          if (onSuccess) onSuccess(response, reference);
        },
        onClose: function () {
          if (onCancel) onCancel();
        },
      });

      handler.openIframe();
    },
    []
  );

  return { initializePayment };
}
