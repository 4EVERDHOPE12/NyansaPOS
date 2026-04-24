import { useState, useMemo } from "react";
import { PRODUCTS, CATEGORIES } from "../../data/products";
import { ProductCard } from "./ProductCard";
import { useStock } from "../../context/StockContext";
import { debounce } from "../../utils/helpers";
import { useCallback } from "react";

export function ProductGrid() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const { getStock } = useStock();

  const handleSearch = useCallback(
    debounce((value) => setSearchQuery(value), 250),
    []
  );

  const filteredProducts = useMemo(() => {
    let list = PRODUCTS;

    // Filter by category
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.barcode?.includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Sort
    switch (sortBy) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "name":
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "stock":
        list = [...list].sort((a, b) => getStock(b.id) - getStock(a.id));
        break;
      default:
        break;
    }

    return list;
  }, [searchQuery, activeCategory, sortBy, getStock]);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Search & Sort Bar */}
      <div className="flex gap-3 mb-4 shrink-0">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search products, barcode..."
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
        >
          <option value="default">Sort: Default</option>
          <option value="name">Sort: Name</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="stock">Sort: In Stock</option>
        </select>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1 shrink-0 scrollbar-hide">
        {CATEGORIES.map((cat) => {
          const count =
            cat.id === "all"
              ? PRODUCTS.length
              : PRODUCTS.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0
                ${
                  activeCategory === cat.id
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white text-gray-500 border border-gray-200 hover:border-indigo-200 hover:text-indigo-600"
                }`}
            >
              {cat.label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                  activeCategory === cat.id ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-500"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results count */}
      <p className="text-xs text-gray-400 mb-3 shrink-0">
        Showing <span className="font-semibold text-gray-600">{filteredProducts.length}</span> product
        {filteredProducts.length !== 1 ? "s" : ""}
      </p>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto min-h-0 pr-1">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-16 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-gray-600 mb-1">No products found</h3>
            <p className="text-sm text-gray-400">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 pb-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
