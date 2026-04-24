import { useState } from "react";
import { CartProvider } from "./context/CartContext";
import { StockProvider } from "./context/StockContext";
import { TransactionProvider } from "./context/TransactionContext";
import { Header } from "./components/layout/Header";
import { POSPage } from "./pages/POSPage";
import { TransactionsPage } from "./pages/TransactionsPage";

export default function App() {
  const [currentPage, setCurrentPage] = useState("pos");

  return (
    <StockProvider>
      <CartProvider>
        <TransactionProvider>
          <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
            {/* Top Navigation */}
            <Header currentPage={currentPage} setCurrentPage={setCurrentPage} />

            {/* Main Content */}
            <main className="flex-1 min-h-0 overflow-hidden px-4 lg:px-6 py-4">
              {currentPage === "pos" && <POSPage />}
              {currentPage === "transactions" && <TransactionsPage />}
            </main>

            {/* Footer */}
            <footer className="shrink-0 border-t border-gray-200 bg-white px-6 py-2 flex items-center justify-between text-xs text-gray-400">
              <span>
                © {new Date().getFullYear()} <strong className="text-gray-600">NyansaPOS</strong> — All rights reserved
              </span>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  System Online
                </span>
                <span>v1.0.0</span>
              </div>
            </footer>
          </div>
        </TransactionProvider>
      </CartProvider>
    </StockProvider>
  );
}
