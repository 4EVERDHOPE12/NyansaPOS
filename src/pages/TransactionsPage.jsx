import { useState } from "react";
import { useTransactions } from "../context/TransactionContext";
import { formatCurrency, formatDate } from "../utils/helpers";
import { ReceiptModal } from "../components/receipt/ReceiptModal";
import { Badge } from "../components/ui/Badge";

export function TransactionsPage() {
  const { transactions } = useTransactions();
  const [selectedTx, setSelectedTx] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const today = new Date().toDateString();
  const todayTxs = transactions.filter(
    (tx) => new Date(tx.timestamp).toDateString() === today
  );
  const todayRevenue = todayTxs.reduce((s, tx) => s + tx.total, 0);
  const totalRevenue = transactions.reduce((s, tx) => s + tx.total, 0);
  const totalItems = transactions.reduce(
    (s, tx) => s + tx.items.reduce((is, i) => is + i.quantity, 0),
    0
  );

  const filtered = transactions.filter((tx) => {
    const q = searchQuery.toLowerCase();
    return (
      tx.reference.toLowerCase().includes(q) ||
      tx.customerName?.toLowerCase().includes(q) ||
      tx.customerEmail?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6 shrink-0">
        <div className="w-1 h-6 bg-indigo-600 rounded-full" />
        <h2 className="text-lg font-bold text-gray-800">Transaction History</h2>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 shrink-0">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(totalRevenue)}
          icon="💰"
          color="bg-indigo-50 border-indigo-200"
          valueColor="text-indigo-600"
        />
        <StatCard
          label="Today's Revenue"
          value={formatCurrency(todayRevenue)}
          icon="📅"
          color="bg-emerald-50 border-emerald-200"
          valueColor="text-emerald-600"
        />
        <StatCard
          label="Total Transactions"
          value={transactions.length}
          icon="📋"
          color="bg-violet-50 border-violet-200"
          valueColor="text-violet-600"
        />
        <StatCard
          label="Items Sold"
          value={totalItems}
          icon="📦"
          color="bg-amber-50 border-amber-200"
          valueColor="text-amber-600"
        />
      </div>

      {/* Search Bar */}
      <div className="relative mb-4 shrink-0">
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
          placeholder="Search by reference, name, or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
        />
      </div>

      {/* Table */}
      <div className="flex-1 min-h-0 overflow-y-auto bg-white rounded-2xl border border-gray-200 shadow-sm">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-20 text-center">
            <div className="text-6xl mb-4">🧾</div>
            <h3 className="text-lg font-semibold text-gray-500 mb-1">
              {transactions.length === 0 ? "No transactions yet" : "No results found"}
            </h3>
            <p className="text-sm text-gray-400">
              {transactions.length === 0
                ? "Complete a purchase on the POS to see transactions here"
                : "Try a different search term"}
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="sticky top-0 z-10">
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Reference
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Customer
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">
                  Items
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Total
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">
                  Date
                </th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((tx, idx) => {
                const isToday = new Date(tx.timestamp).toDateString() === today;
                const itemCount = tx.items.reduce((s, i) => s + i.quantity, 0);
                return (
                  <tr
                    key={tx.id}
                    className="hover:bg-indigo-50/30 transition-colors cursor-pointer"
                    onClick={() => setSelectedTx(tx)}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs font-mono text-gray-700 font-semibold truncate max-w-[120px]">
                            {tx.reference}
                          </p>
                          {isToday && (
                            <Badge variant="success">Today</Badge>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-gray-800">{tx.customerName}</p>
                      <p className="text-xs text-gray-400 truncate max-w-[140px]">{tx.customerEmail}</p>
                    </td>
                    <td className="px-4 py-4 hidden sm:table-cell">
                      <p className="text-sm text-gray-600">{itemCount} item{itemCount !== 1 ? "s" : ""}</p>
                      <p className="text-xs text-gray-400">
                        {tx.items.slice(0, 2).map((i) => i.name.split(" ")[0]).join(", ")}
                        {tx.items.length > 2 ? "..." : ""}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className="text-sm font-bold text-gray-900">
                        {formatCurrency(tx.total)}
                      </span>
                    </td>
                    <td className="px-4 py-4 hidden lg:table-cell">
                      <p className="text-xs text-gray-500">{formatDate(tx.timestamp)}</p>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTx(tx);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Receipt
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Receipt Modal */}
      {selectedTx && (
        <ReceiptModal
          isOpen={!!selectedTx}
          onClose={() => setSelectedTx(null)}
          transaction={selectedTx}
        />
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color, valueColor }) {
  return (
    <div className={`rounded-2xl border p-4 ${color}`}>
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="text-xs text-gray-500 leading-none mb-1">{label}</p>
          <p className={`text-xl font-extrabold ${valueColor} leading-none`}>{value}</p>
        </div>
      </div>
    </div>
  );
}
