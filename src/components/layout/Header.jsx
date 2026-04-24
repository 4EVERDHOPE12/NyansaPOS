import { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useTransactions } from "../../context/TransactionContext";
import { formatCurrency, formatDate } from "../../utils/helpers";
import { Modal } from "../ui/Modal";

export function Header({ currentPage, setCurrentPage }) {
  const { cartCount, cartTotal } = useCart();
  const { transactions } = useTransactions();
  const [showTxList, setShowTxList] = useState(false);
  const [clock] = useState(() => new Date());

  const today = new Date();
  const todayStr = today.toDateString();
  const todayTxs = transactions.filter(
    (tx) => new Date(tx.timestamp).toDateString() === todayStr
  );
  const todayRevenue = todayTxs.reduce((s, tx) => s + tx.total, 0);

  const navItems = [
    {
      id: "pos",
      label: "POS",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      id: "transactions",
      label: "Transactions",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
    },
  ];

  return (
    <>
      <header className="bg-white border-b border-gray-200 shadow-sm px-4 lg:px-6 py-3 flex items-center justify-between gap-4 z-40 relative shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl flex items-center justify-center shadow-md">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-extrabold text-gray-800 leading-none tracking-tight">
              Nyansa<span className="text-indigo-600">POS</span>
            </h1>
            <p className="text-xs text-gray-400 leading-none">Point of Sale System</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200
                ${currentPage === item.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                }`}
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
              {item.id === "transactions" && transactions.length > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold
                  ${currentPage === "transactions" ? "bg-indigo-500 text-white" : "bg-gray-200 text-gray-600"}`}>
                  {transactions.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Right side stats */}
        <div className="flex items-center gap-3">
          {/* Today's stats */}
          <div className="hidden lg:flex items-center gap-4 px-4 py-2 bg-gray-50 rounded-xl border border-gray-200">
            <div className="text-center">
              <p className="text-xs text-gray-400 leading-none mb-0.5">Today's Sales</p>
              <p className="text-sm font-bold text-emerald-600">{formatCurrency(todayRevenue)}</p>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div className="text-center">
              <p className="text-xs text-gray-400 leading-none mb-0.5">Transactions</p>
              <p className="text-sm font-bold text-gray-700">{todayTxs.length}</p>
            </div>
          </div>

          {/* Cart indicator */}
          {cartCount > 0 && (
            <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2">
              <div className="relative">
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-indigo-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              </div>
              <span className="text-sm font-bold text-indigo-700 hidden sm:inline">
                {formatCurrency(cartTotal)}
              </span>
            </div>
          )}

          {/* Cashier avatar */}
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">
              C
            </div>
            <div className="hidden md:block">
              <p className="text-xs font-semibold text-gray-700 leading-none">Cashier</p>
              <p className="text-xs text-gray-400 leading-none">
                {today.toLocaleDateString("en-GH", { month: "short", day: "numeric" })}
              </p>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
