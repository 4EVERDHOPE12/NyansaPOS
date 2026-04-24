/**
 * Format amount as GHS currency
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * Generate a unique transaction reference
 */
export function generateReference() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9).toUpperCase();
  return `SWIFTPOS-${timestamp}-${random}`;
}

/**
 * Format a date to a readable string
 */
export function formatDate(date) {
  return new Intl.DateTimeFormat("en-GH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date instanceof Date ? date : new Date(date));
}

/**
 * Calculate cart totals
 */
export function calculateCartTotals(cartItems) {
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.125; // 12.5% VAT
  const total = subtotal + tax;
  return { subtotal, tax, total };
}

/**
 * Get stock status label and color
 */
export function getStockStatus(stock) {
  if (stock === 0) return { label: "Out of Stock", color: "text-red-500" };
  if (stock <= 5) return { label: "Low Stock", color: "text-orange-500" };
  return { label: "In Stock", color: "text-green-500" };
}

/**
 * Truncate text to a given length
 */
export function truncate(text, maxLength = 30) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

/**
 * Debounce a function
 */
export function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
