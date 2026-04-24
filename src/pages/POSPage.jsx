import { ProductGrid } from "../components/products/ProductGrid";
import { CartPanel } from "../components/cart/CartPanel";

export function POSPage() {
  return (
    <div className="flex h-full min-h-0 gap-4">
      {/* Left — Products */}
      <div className="flex-1 min-w-0 flex flex-col min-h-0">
        {/* Section Label */}
        <div className="flex items-center gap-2 mb-4 shrink-0">
          <div className="w-1 h-6 bg-indigo-600 rounded-full" />
          <h2 className="text-lg font-bold text-gray-800">Products</h2>
          <span className="text-sm text-gray-400 font-normal">— select items to add to cart</span>
        </div>
        <ProductGrid />
      </div>

      {/* Right — Cart */}
      <div className="w-full max-w-[340px] xl:max-w-[380px] shrink-0 flex flex-col min-h-0">
        <div className="flex items-center gap-2 mb-4 shrink-0">
          <div className="w-1 h-6 bg-emerald-500 rounded-full" />
          <h2 className="text-lg font-bold text-gray-800">Cart</h2>
        </div>
        <CartPanel />
      </div>
    </div>
  );
}
