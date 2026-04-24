import { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useStock } from "../../context/StockContext";
import { useTransactions } from "../../context/TransactionContext";
import { usePaystack } from "../../hooks/usePaystack";
import { useToast } from "../../hooks/useToast";
import { CartItem } from "./CartItem";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { ReceiptModal } from "../receipt/ReceiptModal";
import { ToastContainer } from "../ui/Toast";
import { formatCurrency, calculateCartTotals } from "../../utils/helpers";

export function CartPanel() {
  const { cartItems, clearCart, cartCount } = useCart();
  const { deductStock } = useStock();
  const { addTransaction } = useTransactions();
  const { initializePayment } = usePaystack();
  const { toasts, removeToast, toast } = useToast();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [receiptData, setReceiptData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  const { subtotal, tax, total } = calculateCartTotals(cartItems);
  const isEmpty = cartItems.length === 0;

  const handlePayNow = () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!customerName.trim()) {
      toast.error("Please enter the customer name.");
      return;
    }

    setIsProcessing(true);

    initializePayment({
      email,
      amount: total,
      cartItems,
      onSuccess: (response, reference) => {
        setIsProcessing(false);

        // Deduct stock
        deductStock(cartItems);

        // Build transaction record
        const transaction = addTransaction({
          reference,
          paystackReference: response?.reference || reference,
          customerName,
          customerEmail: email,
          items: cartItems.map((i) => ({
            id: i.id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            unit: i.unit,
            subtotal: i.price * i.quantity,
            emoji: i.emoji,
            image: i.image,
          })),
          subtotal,
          tax,
          total,
          currency: "GHS",
        });

        // Clear cart
        clearCart();
        setCheckoutOpen(false);

        // Show receipt
        setReceiptData(transaction);

        toast.success("Payment successful! 🎉");
      },
      onCancel: () => {
        setIsProcessing(false);
        toast.warning("Payment was cancelled.");
      },
    });
  };

  return (
    <>
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Cart Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0 bg-gradient-to-r from-indigo-600 to-indigo-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <h2 className="font-bold text-white text-base">Current Order</h2>
              <p className="text-indigo-200 text-xs">{cartCount} item{cartCount !== 1 ? "s" : ""} in cart</p>
            </div>
          </div>
          {!isEmpty && (
            <button
              onClick={() => setClearConfirmOpen(true)}
              className="text-xs text-indigo-200 hover:text-white font-medium transition-colors flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear All
            </button>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center px-6">
              <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-gray-500 mb-1">Cart is empty</h3>
              <p className="text-sm text-gray-400">Add products from the left panel to get started</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 py-2">
              {cartItems.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Totals + Checkout */}
        {!isEmpty && (
          <div className="border-t border-gray-100 p-5 space-y-4 shrink-0 bg-gray-50">
            {/* Breakdown */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span className="font-medium text-gray-700">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>VAT (12.5%)</span>
                <span className="font-medium text-gray-700">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                <span className="text-base font-bold text-gray-800">Total</span>
                <span className="text-xl font-bold text-indigo-600">{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <Button
              variant="success"
              fullWidth
              size="lg"
              onClick={() => setCheckoutOpen(true)}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
            >
              Proceed to Checkout
            </Button>

            {/* Quick Stats */}
            <p className="text-center text-xs text-gray-400">
              {cartItems.reduce((s, i) => s + i.quantity, 0)} items &bull; Secure payment via Paystack
            </p>
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      <Modal
        isOpen={checkoutOpen}
        onClose={() => !isProcessing && setCheckoutOpen(false)}
        title="Checkout"
        size="md"
      >
        <div className="space-y-5">
          {/* Order Summary */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Order Summary
            </h3>
            <div className="space-y-1.5 max-h-40 overflow-y-auto mb-3">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600 truncate mr-2">
                    {item.name}
                    <span className="text-gray-400 ml-1">×{item.quantity}</span>
                  </span>
                  <span className="text-gray-700 font-medium shrink-0">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 pt-3 space-y-1">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>VAT (12.5%)</span><span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-800 pt-1">
                <span>Total</span>
                <span className="text-indigo-600">{formatCurrency(total)}</span>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Customer Details
            </h3>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Kwame Mensah"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">
                Email Address <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@example.com"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              />
              <p className="text-xs text-gray-400 mt-1">
                A receipt will be sent to this email address via Paystack.
              </p>
            </div>
          </div>

          {/* Pay Button */}
          <Button
            variant="success"
            fullWidth
            size="xl"
            onClick={handlePayNow}
            disabled={isProcessing}
            icon={
              isProcessing ? (
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              )
            }
          >
            {isProcessing ? "Connecting to Paystack..." : `Pay ${formatCurrency(total)}`}
          </Button>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-4 text-xs text-gray-400 pt-1">
            <div className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v3a1 1 0 102 0V7z" clipRule="evenodd" />
              </svg>
              Secure
            </div>
            <div className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              Encrypted
            </div>
            <span>Powered by Paystack</span>
          </div>
        </div>
      </Modal>

      {/* Clear Cart Confirm */}
      <Modal
        isOpen={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        title="Clear Cart?"
        size="sm"
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <p className="text-gray-600 text-sm">
            Are you sure you want to remove all <strong>{cartCount}</strong> item{cartCount !== 1 ? "s" : ""} from the cart?
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setClearConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              fullWidth
              onClick={() => {
                clearCart();
                setClearConfirmOpen(false);
                toast.info("Cart cleared.");
              }}
            >
              Clear Cart
            </Button>
          </div>
        </div>
      </Modal>

      {/* Receipt Modal */}
      {receiptData && (
        <ReceiptModal
          isOpen={!!receiptData}
          onClose={() => setReceiptData(null)}
          transaction={receiptData}
        />
      )}
    </>
  );
}
