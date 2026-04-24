import { createContext, useContext, useState, useCallback } from "react";
import { loadTransactions, saveTransaction } from "../utils/localStorage";

const TransactionContext = createContext(null);

export function TransactionProvider({ children }) {
  const [transactions, setTransactions] = useState(loadTransactions);

  const addTransaction = useCallback((transaction) => {
    const tx = {
      ...transaction,
      id: transaction.reference,
      timestamp: new Date().toISOString(),
    };
    setTransactions((prev) => [tx, ...prev]);
    saveTransaction(tx);
    return tx;
  }, []);

  return (
    <TransactionContext.Provider value={{ transactions, addTransaction }}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error("useTransactions must be used within TransactionProvider");
  return ctx;
}
