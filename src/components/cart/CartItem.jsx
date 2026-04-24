import { useState } from "react";
import { useCart } from "../../context/CartContext";
import { formatCurrency } from "../../utils/helpers";

export function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCart();
  const [imageError, setImageError] = useState(false);

  const subtotal = item.price * item.quantity;

  return (
    <div className="flex items-start gap-3 py-3 px-4 hover:bg-gray-50 rounded-xl transition-colors group">
      {/* Thumbnail */}
      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
        {item.image && !imageError ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <span className="text-2xl">{item.emoji || "📦"}</span>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 truncate leading-tight">
          {item.name}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">{formatCurrency(item.price)} / {item.unit}</p>

        {/* Quantity Controls */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => updateQuantity(item.id, item.quantity - 1)}
            className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-red-100 hover:text-red-600 text-gray-600 flex items-center justify-center transition-colors text-sm font-bold"
          >
            −
          </button>
          <span className="w-6 text-center text-sm font-bold text-gray-700">
            {item.quantity}
          </span>
          <button
            onClick={() => updateQuantity(item.id, item.quantity + 1)}
            disabled={item.quantity >= item.stock}
            className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-green-100 hover:text-green-600 text-gray-600 flex items-center justify-center transition-colors text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>
      </div>

      {/* Subtotal + Delete */}
      <div className="flex flex-col items-end gap-2 shrink-0">
        <span className="text-sm font-bold text-indigo-600">
          {formatCurrency(subtotal)}
        </span>
        <button
          onClick={() => removeItem(item.id)}
          className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
          title="Remove item"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
