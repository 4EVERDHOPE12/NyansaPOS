import { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useStock } from "../../context/StockContext";
import { formatCurrency } from "../../utils/helpers";
import { Badge } from "../ui/Badge";

export function ProductCard({ product }) {
  const { cartItems, addItem } = useCart();
  const { getStock } = useStock();
  const [imageError, setImageError] = useState(false);
  const [adding, setAdding] = useState(false);

  const stock = getStock(product.id);
  const cartItem = cartItems.find((i) => i.id === product.id);
  const inCart = !!cartItem;
  const isOutOfStock = stock === 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    setAdding(true);
    addItem({ ...product, stock, originalStock: product.stock });
    setTimeout(() => setAdding(false), 400);
  };

  const stockVariant =
    stock === 0 ? "danger" : stock <= 5 ? "warning" : "success";
  const stockLabel =
    stock === 0 ? "Out of Stock" : stock <= 5 ? `Only ${stock} left` : `${stock} in stock`;

  return (
    <div
      className={`group relative bg-white rounded-2xl shadow-sm border transition-all duration-200 flex flex-col overflow-hidden
        ${isOutOfStock ? "opacity-60 border-gray-200" : "border-gray-200 hover:border-indigo-200 hover:shadow-md"}`}
    >
      {/* Image / Emoji */}
      <div className="relative w-full aspect-square bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
        {product.image && !imageError ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl select-none">
            {product.emoji || "📦"}
          </div>
        )}
        {/* Cart indicator */}
        {inCart && (
          <div className="absolute top-2 right-2 bg-indigo-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-md">
            {cartItem.quantity}
          </div>
        )}
        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full rotate-[-15deg]">
              SOLD OUT
            </span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-col flex-1 p-3 gap-2">
        <div>
          <h3 className="text-sm font-semibold text-gray-800 leading-tight line-clamp-2">
            {product.name}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">per {product.unit}</p>
        </div>

        <div className="flex items-center justify-between mt-auto">
          <span className="text-base font-bold text-indigo-600">
            {formatCurrency(product.price)}
          </span>
          <Badge variant={stockVariant}>{stockLabel}</Badge>
        </div>

        {/* Add to Cart */}
        <button
          onClick={handleAdd}
          disabled={isOutOfStock}
          className={`w-full mt-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2
            ${isOutOfStock
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : adding
              ? "bg-indigo-500 text-white scale-95"
              : inCart
              ? "bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
              : "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-sm hover:shadow-md"
            }`}
        >
          {adding ? (
            <>
              <svg className="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Added!
            </>
          ) : inCart ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add More
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}
