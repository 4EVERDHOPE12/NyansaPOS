const CART_KEY = "swiftpos_cart";
const TRANSACTIONS_KEY = "swiftpos_transactions";
const STOCK_KEY = "swiftpos_stock";

/**
 * Load cart from localStorage
 */
export function loadCart() {
  try {
    const data = localStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Save cart to localStorage
 */
export function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) {
    console.error("Failed to save cart:", e);
  }
}

/**
 * Clear cart from localStorage
 */
export function clearCart() {
  localStorage.removeItem(CART_KEY);
}

/**
 * Load transactions from localStorage
 */
export function loadTransactions() {
  try {
    const data = localStorage.getItem(TRANSACTIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Save a new transaction to localStorage
 */
export function saveTransaction(transaction) {
  try {
    const existing = loadTransactions();
    const updated = [transaction, ...existing];
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save transaction:", e);
  }
}

/**
 * Load stock overrides from localStorage
 */
export function loadStock() {
  try {
    const data = localStorage.getItem(STOCK_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

/**
 * Save stock overrides to localStorage
 */
export function saveStock(stockMap) {
  try {
    localStorage.setItem(STOCK_KEY, JSON.stringify(stockMap));
  } catch (e) {
    console.error("Failed to save stock:", e);
  }
}

/**
 * Deduct stock for purchased items
 */
export function deductStock(cartItems) {
  const current = loadStock();
  cartItems.forEach((item) => {
    const currentStock =
      current[item.id] !== undefined ? current[item.id] : item.originalStock;
    current[item.id] = Math.max(0, currentStock - item.quantity);
  });
  saveStock(current);
  return current;
}
