import { useRef } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { formatCurrency, formatDate } from "../../utils/helpers";

export function ReceiptModal({ isOpen, onClose, transaction }) {
  const printRef = useRef(null);

  if (!transaction) return null;

  const { reference, customerName, customerEmail, items, subtotal, tax, total, timestamp, currency } = transaction;

  const handlePrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const printWindow = window.open("", "_blank", "width=800,height=600");
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - ${reference}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Courier New', monospace; font-size: 13px; color: #111; padding: 20px; max-width: 380px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 16px; }
            .store-name { font-size: 22px; font-weight: bold; letter-spacing: 2px; }
            .divider { border-top: 1px dashed #ccc; margin: 12px 0; }
            .item-row { display: flex; justify-content: space-between; margin: 4px 0; }
            .total-section { margin-top: 8px; }
            .grand-total { font-size: 16px; font-weight: bold; }
            .footer { text-align: center; margin-top: 16px; font-size: 11px; color: #555; }
            .ref { font-size: 10px; color: #777; word-break: break-all; }
          </style>
        </head>
        <body>${content}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" title="">
      <div className="space-y-6">
        {/* Success Header */}
        <div className="text-center">
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
            <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Payment Successful!</h2>
          <p className="text-gray-500 text-sm">Thank you for your purchase</p>
        </div>

        {/* Receipt Paper */}
        <div
          ref={printRef}
          className="bg-white border border-dashed border-gray-300 rounded-2xl overflow-hidden"
          style={{ fontFamily: "'Courier New', monospace" }}
        >
          {/* Receipt Header */}
          <div className="header bg-indigo-600 text-white text-center py-6 px-4">
            <div className="store-name text-2xl font-bold tracking-widest mb-1">SWIFT POS</div>
            <p className="text-indigo-200 text-xs">📍 Accra, Ghana &bull; +233 00 000 0000</p>
            <p className="text-indigo-200 text-xs mt-0.5">www.swiftpos.com</p>
          </div>

          <div className="px-5 py-4 space-y-4" style={{ fontFamily: "'Courier New', monospace" }}>
            {/* Transaction Info */}
            <div className="space-y-1.5 text-sm">
              <div className="item-row flex justify-between">
                <span className="text-gray-500">Date:</span>
                <span className="text-gray-800 font-medium text-right text-xs">{formatDate(timestamp)}</span>
              </div>
              <div className="item-row flex justify-between">
                <span className="text-gray-500">Customer:</span>
                <span className="text-gray-800 font-medium">{customerName}</span>
              </div>
              <div className="item-row flex justify-between">
                <span className="text-gray-500">Email:</span>
                <span className="text-gray-800 font-medium text-xs text-right break-all">{customerEmail}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-300" />

            {/* Items */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Items Purchased</p>
              {items.map((item, i) => (
                <div key={i} className="space-y-0.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-800 font-medium truncate max-w-[65%]">
                      {item.emoji && `${item.emoji} `}{item.name}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{formatCurrency(item.price)} × {item.quantity}</span>
                    <span className="font-semibold text-gray-700">{formatCurrency(item.subtotal)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-gray-300" />

            {/* Totals */}
            <div className="total-section space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>VAT (12.5%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="grand-total flex justify-between text-base font-bold text-gray-900 pt-1 border-t border-gray-200">
                <span>TOTAL PAID</span>
                <span className="text-indigo-600">{formatCurrency(total)} {currency}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-300" />

            {/* Reference */}
            <div className="footer text-center space-y-2">
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-widest">Transaction Reference</p>
              <p className="ref text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2 break-all font-mono">
                {reference}
              </p>
              <p className="text-xs text-gray-400">Payment verified via Paystack</p>
            </div>

            {/* Barcode decoration */}
            <div className="text-center py-2">
              <div className="inline-flex gap-px">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-gray-800"
                    style={{
                      width: Math.random() > 0.5 ? "3px" : "1.5px",
                      height: "32px",
                    }}
                  />
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1 tracking-widest">* SWIFTPOS *</p>
            </div>

            {/* Footer message */}
            <div className="text-center pb-2">
              <p className="text-xs text-gray-500 font-medium">Thank you for shopping with us!</p>
              <p className="text-xs text-gray-400">Please come again 🙏</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            fullWidth
            onClick={handlePrint}
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
            }
          >
            Print Receipt
          </Button>
          <Button
            variant="primary"
            fullWidth
            onClick={onClose}
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            }
          >
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
