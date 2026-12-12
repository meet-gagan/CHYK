import React, { useState } from 'react';
import { QrCode, Copy, Check } from 'lucide-react';

const UPI_ID = '9848798873@kbl';
const QR_IMAGE_SRC = '/assets/images/chinmaya-upi-qr.jpg';

/**
 * Displays the official Chinmaya Mission UPI QR code and UPI ID inside review/payment modals.
 */
export function PaymentQrBox({
  amount = 0,
  title = 'Payment QR Code',
  purposeLabel = 'payment',
  nextStepText = 'After completing the payment, take a screenshot of the payment receipt and click "Done / I Have Paid" below.',
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const formattedAmount = Number(amount || 0).toLocaleString('en-IN');

  return (
    <div className="bg-gradient-to-br from-orange-50/50 via-amber-50/30 to-slate-50 rounded-2xl border border-orange-200 p-5 sm:p-6 text-center space-y-4 shadow-inner">
      <div className="flex items-center justify-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-white border border-orange-200 text-[var(--orange)] flex items-center justify-center shadow-sm">
          <QrCode className="w-5 h-5" />
        </div>
        <h5 className="font-heading font-bold text-base sm:text-lg text-[#0A192F]">
          {title}
        </h5>
      </div>

      <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
        Scan this QR code using <strong>PhonePe</strong>, Google Pay, Paytm, BHIM, or any UPI app to complete your {purposeLabel} of{' '}
        <strong className="text-[#0A192F]">₹{formattedAmount}</strong>.
      </p>

      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-orange-200 max-w-[290px] sm:max-w-[310px] mx-auto shadow-sm text-center space-y-3">
        <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
          <img
            src={QR_IMAGE_SRC}
            alt={`Chinmaya Mission UPI Payment QR Code (${UPI_ID})`}
            className="w-full h-auto object-contain mx-auto block"
          />
        </div>

        <div className="space-y-2 pt-0.5">
          <p className="text-sm font-extrabold text-[#0A192F]">
            Pay ₹{formattedAmount}
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="text-slate-500 font-semibold">UPI ID:</span>
            <span className="font-mono font-bold text-[#0A192F] select-all">{UPI_ID}</span>
            <button
              type="button"
              onClick={handleCopyUpi}
              className="ml-1 p-1 rounded-md text-slate-500 hover:text-[var(--orange)] hover:bg-orange-50 transition-colors cursor-pointer"
              title="Copy UPI ID"
              aria-label="Copy UPI ID"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 max-w-md mx-auto">
        <p>
          <strong>Next Step:</strong> {nextStepText}
        </p>
      </div>
    </div>
  );
}

export default PaymentQrBox;
