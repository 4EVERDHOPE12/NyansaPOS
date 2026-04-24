import { createContext, useContext, useState, useCallback } from "react";
import { PRODUCTS } from "../data/products";
import { loadStock, saveStock } from "../utils/localStorage";

const StockContext = createContext(null);

export function StockProvider({ children }) {
  const [stockOverrides, setStockOverrides] = useState(loadStock);

  /**
   * Get effective stock for a product
   */
  const getStock = useCallback(
    (productId) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return 0;
      return stockOverrides[productId] !== undefined
        ? stockOverrides[productId]
        : product.stock;
    },
    [stockOverrides]
  );

  /**
   * Deduct stock after a successful purchase
   */
  const deductStock = useCallback(
    (cartItems) => {
      setStockOverrides((prev) => {
        const updated = { ...prev };
        cartItems.forEach((item) => {
          const currentStock =
            updated[item.id] !== undefined ? updated[item.id] : item.stock;
          updated[item.id] = Math.max(0, currentStock - item.quantity);
        });
        saveStock(updated);
        return updated;
      });
    },
    []
  );

  /**
   * Restock a product manually
   */
  const restock = useCallback((productId, amount) => {
    setStockOverrides((prev) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return prev;
      const base = prev[productId] !== undefined ? prev[productId] : product.stock;
      const updated = { ...prev, [productId]: base + amount };
      saveStock(updated);
      return updated;
    });
  }, []);

  return (
    <StockContext.Provider value={{ getStock, deductStock, restock, stockOverrides }}>
      {children}
    </StockContext.Provider>
  );
}

export function useStock() {
  const ctx = useContext(StockContext);
  if (!ctx) throw new Error("useStock must be used within StockProvider");
  return ctx;
}
