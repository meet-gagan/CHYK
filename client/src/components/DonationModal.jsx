import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Heart,
  User,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  QrCode,
  ShieldCheck,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { sevaBookingService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const AMOUNT_PRESETS = [501, 1001, 2501, 5001, 11000, 25000];

function formatReceiptDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

const DonationModalContent = ({ onClose, modalTitle, modalSubtitle }) => {
  const { normalUser } = useAuth();
  const [step, setStep] = useState('form'); // 'form' | 'review' | 'proof' | 'confirmed'
  const [formData, setFormData] = useState({
    amount: '',
    name: null,
    phoneNumber: null,
    email: null,
    dob: '',
    address: '',
    utrId: '',
    screenshot: '',
  });
  const [errors, setErrors] = useState({});
  const [step3Errors, setStep3Errors] = useState({});
  const [submittedReceipt, setSubmittedReceipt] = useState(null);
  const [draftMeta, setDraftMeta] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resolvedName = formData.name ?? normalUser?.fullName ?? '';
  const resolvedPhone = formData.phoneNumber ?? normalUser?.phone ?? '';
  const resolvedEmail = formData.email ?? normalUser?.email ?? '';

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateStep1 = () => {
    const newErrors = {};

    const numAmount = parseFloat(formData.amount);
    if (!formData.amount || isNaN(numAmount) || numAmount <= 0) {
      newErrors.amount = 'Please enter a valid donation amount (₹)';
    }

    if (!resolvedName.trim()) {
      newErrors.name = 'Please enter your full name';
    }

    if (!resolvedPhone.trim()) {
      newErrors.phoneNumber = 'Please enter your phone number';
    } else if (!/^[0-9+\s()-]{7,15}$/.test(resolvedPhone.trim())) {
      newErrors.phoneNumber = 'Please enter a valid phone number';
    }

    if (!resolvedEmail.trim()) {
      newErrors.email = 'Please enter your email ID';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedEmail.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleReviewClick = (e) => {
    e.preventDefault();
    if (validateStep1()) {
      const now = new Date();
      setDraftMeta((prev) =>
        prev || {
          refId: `DON-${now.getTime().toString(36).slice(-5).toUpperCase()}`,
          dateStr: formatReceiptDate(now),
        }
      );
      setStep('review');
    }
  };

  const handleDonePaymentClick = () => {
    setStep('proof');
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setStep3Errors({});

    const now = Date.now();
    const refId = `CMS-${now.toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const trimmedName = resolvedName.trim();
    const trimmedPhone = resolvedPhone.trim();
    const trimmedEmail = resolvedEmail.trim();

    const record = {
      refId,
      bookingType: 'DEVOTEE_CONTRIBUTION',
      templeName: 'Chinmaya Mission, Adoni',
      sevaName: 'Devotee Mission Contribution & Vedic Seva',
      amount: Number(formData.amount),
      name: trimmedName,
      devoteeName: trimmedName,
      phoneNumber: trimmedPhone,
      phone: trimmedPhone,
      email: trimmedEmail,
      dob: formData.dob,
      date: formData.dob,
      address: formData.address.trim(),
      panNumber: (formData.panNumber || '').trim(),
      utrId: formData.utrId?.trim() || `WA-${now.toString(36).toUpperCase()}`,
      screenshotName: formData.screenshot || 'Sent via WhatsApp/Email',
      submittedAt: new Date(now).toISOString(),
      status: 'Payment Proof Submitted (Verification Pending)',
      userId: normalUser?._id || undefined,
    };

    try {
      const apiRes = await sevaBookingService.submitBooking(record);
      const savedDoc = apiRes.data?.data || record;

      try {
        const existing = JSON.parse(localStorage.getItem('devotee_donations_history') || '[]');
        existing.unshift(savedDoc);
        localStorage.setItem('devotee_donations_history', JSON.stringify(existing.slice(0, 50)));
      } catch {}

      setSubmittedReceipt(savedDoc);
      setStep('confirmed');
    } catch (err) {
      console.error('Failed to persist donation record to database:', err);
      const errMsg =
        err.response?.data?.message ||
        'Unable to save your contribution record to the database. Please check your network and try again.';
      setStep3Errors((prev) => ({
        ...prev,
        general: errMsg,
        utrId: errMsg.toLowerCase().includes('utr') ? errMsg : prev.utrId,
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const printRefId =
    submittedReceipt?.refId ||
    submittedReceipt?.bookingId ||
    draftMeta?.refId ||
    'DON-PENDING';

  const printAmount = submittedReceipt?.amount || formData.amount || 0;

  const receiptTimestamp = submittedReceipt?.submittedAt || submittedReceipt?.createdAt;
  const printDateStr = receiptTimestamp
    ? formatReceiptDate(receiptTimestamp)
    : draftMeta?.dateStr || 'Pending';

  return (
    <>
      {typeof document !== 'undefined' &&
        createPortal(
          <div id="donation-printable-receipt" aria-hidden="true">
            <style>{`
              @media screen {
                #donation-printable-receipt {
                  display: none !important;
                }
              }
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 6mm 10mm;
                }
                html, body {
                  background: #ffffff !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  height: auto !important;
                  overflow: visible !important;
                }
                #root {
                  display: none !important;
                }
                #donation-printable-receipt {
                  display: block !important;
                  position: static !important;
                  width: 100% !important;
                  max-width: 190mm !important;
                  margin: 0 auto !important;
                  padding: 2mm 0 !important;
                  box-sizing: border-box !important;
                  background: #ffffff !important;
                  color: #0f172a !important;
                  page-break-after: avoid !important;
                  page-break-before: avoid !important;
                  page-break-inside: avoid !important;
                  break-inside: avoid !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                #donation-printable-receipt * {
                  visibility: visible !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
              }
            `}</style>
            <div
              style={{
                border: '2px solid #b45309',
                padding: '12px 16px',
                borderRadius: '8px',
                background: '#ffffff',
                pageBreakInside: 'avoid',
                breakInside: 'avoid',
              }}
            >
              <div
                style={{
                  textAlign: 'center',
                  borderBottom: '2px solid #d97706',
                  paddingBottom: '8px',
                  marginBottom: '10px',
                }}
              >
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 'bold',
                    letterSpacing: '0.25em',
                    color: '#b45309',
                    textTransform: 'uppercase',
                  }}
                >
                  ॥ श्री चिन्मय मिशन आधोनी ॥
                </div>
                <h1
                  style={{
                    fontSize: '19px',
                    fontWeight: '900',
                    color: '#0f172a',
                    margin: '3px 0 2px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  CHINMAYA MISSION, ADONI
                </h1>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>
                  Official Sacred Contribution & Donation Acknowledgment
                </div>
                <div
                  style={{
                    display: 'inline-block',
                    marginTop: '4px',
                    padding: '2px 10px',
                    background: '#fef3c7',
                    border: '1px solid #f59e0b',
                    borderRadius: '9999px',
                    fontSize: '10px',
                    fontWeight: '800',
                    color: '#92400e',
                    textTransform: 'uppercase',
                  }}
                >
                  Seva & Contribution Receipt
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  padding: '6px 10px',
                  borderRadius: '6px',
                  marginBottom: '10px',
                  fontSize: '11px',
                }}
              >
                <div>
                  <span style={{ color: '#64748b', fontWeight: '600' }}>Receipt / Ref No: </span>
                  <strong
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      color: '#b45309',
                    }}
                  >
                    {printRefId}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748b', fontWeight: '600' }}>Date: </span>
                  <strong>{printDateStr}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b', fontWeight: '600' }}>Status: </span>
                  <strong style={{ color: '#16a34a' }}>
                    {submittedReceipt
                      ? '✓ Payment Proof Submitted & Under Verification'
                      : '✓ Acknowledged & Under Accounts Verification'}
                  </strong>
                </div>
              </div>

              <div
                style={{
                  background: '#fffbeb',
                  border: '1.5px solid #fcd34d',
                  borderRadius: '6px',
                  padding: '9px 12px',
                  marginBottom: '10px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: '10px',
                        fontWeight: '800',
                        textTransform: 'uppercase',
                        color: '#b45309',
                        letterSpacing: '0.08em',
                      }}
                    >
                      Contribution Cause / Seva
                    </div>
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: '800',
                        color: '#0f172a',
                        marginTop: '1px',
                      }}
                    >
                      {modalTitle || 'Support Our Mission'}
                    </div>
                    {submittedReceipt?.utrId || formData.utrId ? (
                      <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                        UTR / Txn ID:{' '}
                        <strong style={{ fontFamily: 'monospace' }}>
                          {submittedReceipt?.utrId || formData.utrId}
                        </strong>
                      </div>
                    ) : (
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                        Payment Mode:{' '}
                        <strong style={{ fontFamily: 'monospace' }}>UPI / PhonePe QR</strong>
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontSize: '10px',
                        fontWeight: '800',
                        textTransform: 'uppercase',
                        color: '#b45309',
                        letterSpacing: '0.08em',
                      }}
                    >
                      Donation Amount
                    </div>
                    <div
                      style={{
                        fontSize: '17px',
                        fontWeight: '900',
                        color: '#0f172a',
                        marginTop: '1px',
                      }}
                    >
                      ₹{Number(printAmount).toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: '10px', color: '#16a34a', fontWeight: '700' }}>
                      Official Devotee Contribution Receipt
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '10px' }}>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    color: '#0f172a',
                    letterSpacing: '0.06em',
                    borderBottom: '1px solid #e2e8f0',
                    paddingBottom: '3px',
                    marginBottom: '5px',
                  }}
                >
                  Donor Information
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td
                        style={{
                          padding: '3.5px 6px',
                          width: '22%',
                          color: '#64748b',
                          fontWeight: '600',
                        }}
                      >
                        Donor Name:
                      </td>
                      <td
                        style={{
                          padding: '3.5px 6px',
                          width: '38%',
                          fontWeight: '700',
                          color: '#0f172a',
                        }}
                      >
                        {submittedReceipt?.name || submittedReceipt?.devoteeName || resolvedName || '—'}
                      </td>
                      <td
                        style={{
                          padding: '3.5px 6px',
                          width: '18%',
                          color: '#64748b',
                          fontWeight: '600',
                        }}
                      >
                        PAN Number:
                      </td>
                      <td
                        style={{
                          padding: '3.5px 6px',
                          width: '22%',
                          fontWeight: '700',
                          color: '#0f172a',
                        }}
                      >
                        {submittedReceipt?.panNumber || formData.panNumber || 'Not Provided'}
                      </td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '3.5px 6px', color: '#64748b', fontWeight: '600' }}>
                        Phone Number:
                      </td>
                      <td style={{ padding: '3.5px 6px', fontWeight: '700', color: '#0f172a' }}>
                        {submittedReceipt?.phoneNumber || submittedReceipt?.phone || resolvedPhone || '—'}
                      </td>
                      <td style={{ padding: '3.5px 6px', color: '#64748b', fontWeight: '600' }}>
                        Email Address:
                      </td>
                      <td style={{ padding: '3.5px 6px', fontWeight: '600', color: '#0f172a' }}>
                        {submittedReceipt?.email || resolvedEmail || '—'}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '3.5px 6px', color: '#64748b', fontWeight: '600' }}>
                        Address:
                      </td>
                      <td colSpan="3" style={{ padding: '3.5px 6px', color: '#334155' }}>
                        {submittedReceipt?.address || formData.address || 'Adoni, Andhra Pradesh'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  background: '#f8fafc',
                  borderLeft: '3px solid #b45309',
                  padding: '6px 9px',
                  borderRadius: '4px',
                  marginBottom: '10px',
                  fontSize: '10px',
                  lineHeight: '1.4',
                  color: '#475569',
                }}
              >
                <strong style={{ color: '#0f172a' }}>Hari Om! </strong>
                Thank you for supporting Chinmaya Mission, Adoni. Your voluntary contribution will be
                utilized for noble dharmic, cultural, youth development, and spiritual activities. May
                Pujya Gurudev’s divine grace be with you and your family.
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '8px',
                  fontSize: '10px',
                  color: '#64748b',
                }}
              >
                <div>
                  <div>
                    <strong>Chinmaya Mission, Adoni</strong>
                  </div>
                  <div>Near Arts College, Adoni, Andhra Pradesh - 518301</div>
                  <div>Helpline: +91 94402 85859 | Web: chinmayamissionadoni.org</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: '130px',
                      borderBottom: '1px dashed #94a3b8',
                      height: '26px',
                      marginBottom: '2px',
                    }}
                  ></div>
                  <div
                    style={{
                      fontSize: '9px',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      color: '#475569',
                    }}
                  >
                    Authorized Accounts Signature
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">

      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="relative bg-white rounded-3xl shadow-2xl border border-[#ECE3D4] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden z-10 animate-in zoom-in-95 duration-200"
        style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[var(--orange,#FF8A3D)] via-[#FFA14A] to-[var(--yellow,#D97706)] shrink-0" />

        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-b from-[#FFFDF9] to-white shrink-0">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-2xl bg-[var(--orange)]/10 text-[var(--orange)] flex items-center justify-center shrink-0 shadow-sm">
              <Heart className="w-5 h-5 text-[var(--orange)] fill-current" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--orange)] block">
                SUPPORT OUR MISSION
              </span>
              <h2 className="text-lg sm:text-xl font-bold font-heading text-[#0A192F] leading-tight truncate">
                {step === 'form' && modalTitle}
                {step === 'review' && 'Review Donation & PhonePe QR'}
                {step === 'proof' && 'Submit Payment Verification'}
                {step === 'confirmed' && 'Contribution Received With Gratitude'}
              </h2>
              {((step === 'form' && modalSubtitle) || step !== 'form') && (
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {step === 'form' && modalSubtitle}
                  {step === 'review' && 'Verify details and scan the QR code to complete donation'}
                  {step === 'proof' && 'Share your payment details to WhatsApp or Email below'}
                  {step === 'confirmed' && 'May Pujya Gurudev bless you and your family'}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 ml-2"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step !== 'confirmed' && (
          <div className="px-5 sm:px-6 py-2.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between text-xs font-semibold shrink-0">
            <span
              className={`flex items-center gap-1.5 ${
                step === 'form' ? 'text-[var(--orange)] font-bold' : 'text-slate-700'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full font-bold flex items-center justify-center text-[11px] ${
                  step !== 'form' ? 'bg-emerald-600 text-white' : 'bg-[var(--orange)] text-white'
                }`}
              >
                {step !== 'form' ? '✓' : '1'}
              </span>
              <span>Details &amp; Amount</span>
            </span>

            <div className="h-0.5 flex-1 mx-2 sm:mx-3 bg-slate-200">
              <div
                className={`h-full bg-[var(--orange)] transition-all duration-300 ${
                  step === 'review' || step === 'proof' ? 'w-full' : 'w-0'
                }`}
              />
            </div>

            <span
              className={`flex items-center gap-1.5 ${
                step === 'review' ? 'text-[var(--orange)] font-bold' : step === 'proof' ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full font-bold flex items-center justify-center text-[11px] ${
                  step === 'review'
                    ? 'bg-[var(--orange)] text-white'
                    : step === 'proof'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-400'
                }`}
              >
                {step === 'proof' ? '✓' : '2'}
              </span>
              <span>Review &amp; QR</span>
            </span>

            <div className="h-0.5 flex-1 mx-2 sm:mx-3 bg-slate-200">
              <div
                className={`h-full bg-[var(--orange)] transition-all duration-300 ${
                  step === 'proof' ? 'w-full' : 'w-0'
                }`}
              />
            </div>

            <span
              className={`flex items-center gap-1.5 ${
                step === 'proof' ? 'text-[var(--orange)] font-bold' : 'text-slate-400'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full font-bold flex items-center justify-center text-[11px] ${
                  step === 'proof'
                    ? 'bg-[var(--orange)] text-white'
                    : 'bg-white border border-slate-200 text-slate-400'
                }`}
              >
                3
              </span>
              <span>Payment Proof</span>
            </span>
          </div>
        )}

        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 flex-1 bg-white">
          {step === 'form' && (
            <form onSubmit={handleReviewClick} className="space-y-5">
              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Enter Donation Amount (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-base">
                    ₹
                  </span>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="e.g., 501, 1001, 2500, 5000"
                    min="1"
                    className={`w-full pl-9 pr-3.5 py-3 bg-white rounded-xl border text-base font-bold text-[#0A192F] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--orange)] transition-all ${
                      errors.amount ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    }`}
                    required
                  />
                </div>
                {errors.amount && (
                  <p className="text-xs text-red-500 font-medium">{errors.amount}</p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] text-slate-500 font-semibold mr-1">
                    Quick Select:
                  </span>
                  {AMOUNT_PRESETS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, amount: String(amt) }));
                        if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        String(formData.amount) === String(amt)
                          ? 'bg-[var(--orange)] text-white border border-[var(--orange)] shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-[var(--orange)]/60 hover:bg-slate-50'
                      }`}
                    >
                      ₹{amt.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      name="name"
                      value={resolvedName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className={`w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--orange)] focus:border-transparent transition-all ${
                        errors.name ? 'border-red-400 bg-red-50/20' : 'border-slate-200 text-[#0A192F]'
                      }`}
                      required
                    />
                  </div>
                  {errors.name && <p className="text-xs text-red-500 font-medium">{errors.name}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={resolvedPhone}
                      onChange={handleChange}
                      placeholder="10-digit number"
                      className={`w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--orange)] focus:border-transparent transition-all ${
                        errors.phoneNumber ? 'border-red-400 bg-red-50/20' : 'border-slate-200 text-[#0A192F]'
                      }`}
                      required
                    />
                  </div>
                  {errors.phoneNumber && (
                    <p className="text-xs text-red-500 font-medium">{errors.phoneNumber}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      name="email"
                      value={resolvedEmail}
                      onChange={handleChange}
                      placeholder="name@example.com"
                      className={`w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--orange)] focus:border-transparent transition-all ${
                        errors.email ? 'border-red-400 bg-red-50/20' : 'border-slate-200 text-[#0A192F]'
                      }`}
                      required
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-red-500 font-medium">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Address (నివాసం)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows={2}
                      placeholder="Door No, Street, City, State, Pincode"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--orange)] focus:border-transparent transition-all leading-relaxed resize-none text-[#0A192F]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-3 px-6 rounded-xl font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.01]"
                >
                  <span>Review Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === 'review' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4 relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-[#0A192F]">
                    <ShieldCheck className="w-5 h-5 text-[var(--orange)]" />
                    <h4 className="font-heading font-bold text-base sm:text-lg">
                      Review Contribution Details
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('form')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--orange)] hover:text-amber-700 bg-orange-50/80 px-3 py-1.5 rounded-lg border border-orange-200/60 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Details</span>
                  </button>
                </div>

                <div className="bg-gradient-to-r from-orange-50/80 via-amber-50/60 to-slate-50 p-4 rounded-xl border border-orange-200/70 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--orange)] block">
                      Pledged Donation Amount
                    </span>
                    <span className="text-xl sm:text-2xl font-black text-[#0A192F]">
                      ₹{Number(formData.amount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <span>Devotee Seva Contribution</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-sm">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Devotee Name
                    </span>
                    <span className="font-bold text-[#0A192F] text-base">
                      {resolvedName || '—'}
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Phone Number
                    </span>
                    <span className="font-semibold text-slate-800">
                      {resolvedPhone || '—'}
                    </span>
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Email Address
                    </span>
                    <span className="font-semibold text-slate-800">
                      {resolvedEmail || '—'}
                    </span>
                  </div>

                  <div className="sm:col-span-2 pt-1 border-t border-slate-100">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Residential Address
                    </span>
                    <span className="font-medium text-slate-700 leading-relaxed">
                      {formData.address || 'Not Specified'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-orange-50/40 via-amber-50/30 to-slate-50 rounded-2xl border-2 border-dashed border-orange-200 p-5 sm:p-6 text-center space-y-4 shadow-inner">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#5f259f] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                    पे
                  </div>
                  <h5 className="font-heading font-bold text-lg text-[#0A192F]">
                    PhonePe UPI QR Code
                  </h5>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  Scan this QR code using <strong>PhonePe</strong>, Google Pay, Paytm, or any UPI
                  app to complete your donation of{' '}
                  <strong className="text-[#0A192F]">
                    ₹{Number(formData.amount || 0).toLocaleString('en-IN')}
                  </strong>
                  .
                </p>

                <div className="bg-white rounded-2xl p-6 border-2 border-dashed border-orange-200 max-w-xs mx-auto shadow-sm text-center space-y-3">
                  <div className="w-44 h-44 sm:w-48 sm:h-48 mx-auto bg-gradient-to-br from-slate-50 to-orange-50/30 rounded-xl border border-slate-200 flex flex-col items-center justify-center p-3 relative">
                    <div className="w-14 h-14 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center mb-2 shadow-sm">
                      <QrCode className="w-9 h-9 text-[#5f259f]" />
                    </div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#5f259f] text-white text-[10px] font-bold tracking-wider uppercase mb-1">
                      PhonePe UPI
                    </span>
                    <p className="text-xs font-bold text-[#0A192F]">
                      Pay ₹{Number(formData.amount || 0).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      PhonePe QR will be placed here
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-orange-200 text-xs font-bold text-[var(--orange)]">
                  <span>✨ PhonePe QR code will be added here. Once paid, click Done below!</span>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 max-w-md mx-auto">
                  <p>
                    <strong>Next Step:</strong> After completing the payment, note your{' '}
                    <strong>12-digit UTR ID</strong> and take a screenshot of the payment receipt.
                    Then click <strong>"Done / I Have Paid"</strong> below.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Edit</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDonePaymentClick}
                    className="btn-primary px-6 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer shadow-md transition-all hover:scale-[1.01]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Done / I Have Paid</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 'proof' && (
            <form onSubmit={handleSubmitProof} className="space-y-5">
              {step3Errors.general && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                  <span>{step3Errors.general}</span>
                </div>
              )}

              <div className="bg-orange-50/60 border border-orange-200/70 p-4 rounded-2xl text-xs sm:text-sm text-slate-700 leading-relaxed shadow-sm">
                <p className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--orange)] shrink-0 mt-0.5" />
                  <span>
                    Thank you for your payment! Please share your payment details below for the WhatsApp Number / Email Id.
                  </span>
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Transferred Contribution Details
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Details Pre-filled
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs sm:text-sm">
                  <div>
                    <span className="text-slate-400 block text-[11px] font-semibold uppercase">
                      Amount Paid
                    </span>
                    <span className="font-extrabold text-[var(--orange)] text-base sm:text-lg">
                      ₹{Number(formData.amount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] font-semibold uppercase">
                      Devotee Name
                    </span>
                    <span className="font-bold text-[#0A192F] truncate block">
                      {resolvedName || '—'}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] font-semibold uppercase">
                      Phone Number
                    </span>
                    <span className="font-semibold text-slate-800">
                      {resolvedPhone || '—'}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] font-semibold uppercase">
                      Email Address
                    </span>
                    <span className="font-semibold text-slate-800 truncate block">
                      {resolvedEmail || '—'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3.5 shadow-sm text-left">
                <p className="text-sm font-semibold text-[#0A192F] leading-snug">
                  Share the payment details to the what number or email attached below.
                </p>

                <div className="space-y-2 pt-1 border-t border-slate-200 text-xs sm:text-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-slate-700">whats app number :</span>
                    <a
                      href="https://wa.me/917337351555"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      +91 7337351555
                    </a>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-slate-700">Email id:</span>
                    <a
                      href="mailto:Chinmayamission01@gmail.com"
                      className="font-mono font-bold text-[var(--orange)] hover:underline"
                    >
                      Chinmayamission01@gmail.com
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('review')}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to QR Code</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary px-6 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer shadow-md transition-all hover:scale-[1.01]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting...' : 'Done'}</span>
                </button>
              </div>
            </form>
          )}

          {step === 'confirmed' && (
            <div className="text-center py-6 sm:py-8 space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-300">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h4 className="text-xl sm:text-2xl font-bold font-heading text-[#0A192F]">
                  Contribution &amp; Payment Proof Submitted!
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Hari Om, <strong>{resolvedName}</strong>. Thank you for your generous
                  contribution of{' '}
                  <strong className="text-[#0A192F]">
                    ₹{Number(formData.amount || 0).toLocaleString('en-IN')}
                  </strong>{' '}
                  to Chinmaya Mission.
                </p>
              </div>

              {submittedReceipt && (
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 max-w-md mx-auto text-xs text-slate-700 space-y-2.5 shadow-sm text-left">
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                      Donation Reference
                    </span>
                    <span className="font-mono font-bold text-[var(--orange)] text-xs">
                      {submittedReceipt.refId || submittedReceipt.bookingId}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Amount:</span>
                    <span className="font-extrabold text-[#0A192F] text-sm">
                      ₹{Number(submittedReceipt.amount || formData.amount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">UTR / Transaction ID:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {submittedReceipt.utrId || 'Shared via WhatsApp/Email'}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Devotee Name:</span>
                    <span className="font-medium text-slate-800">
                      {submittedReceipt.name || submittedReceipt.devoteeName || resolvedName}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Phone Number:</span>
                    <span className="font-medium text-slate-800">
                      {submittedReceipt.phoneNumber || submittedReceipt.phone || resolvedPhone}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Payment Screenshot:</span>
                    <span className="font-medium text-emerald-600">✓ Shared via WhatsApp / Email</span>
                  </div>

                  <div className="flex justify-between pt-1 border-t border-slate-200">
                    <span className="text-slate-500 font-medium">Verification Status:</span>
                    <span className="font-bold text-emerald-600">
                      ✓ Under Accounts Verification
                    </span>
                  </div>
                </div>
              )}

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 max-w-md mx-auto text-xs text-slate-600 leading-relaxed shadow-sm">
                <p>
                  Official receipt and formal acknowledgement will be emailed to{' '}
                  <strong>{resolvedEmail}</strong> once your details are verified by our accounts
                  department.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-primary px-8 py-3 rounded-xl text-sm font-bold cursor-pointer shadow-md text-white transition-all hover:scale-[1.01]"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

export const DonationModal = ({
  isOpen,
  onClose,
  modalTitle = 'Explore Contribution Options',
  modalSubtitle = '',
}) => {
  if (!isOpen) return null;

  return (
    <DonationModalContent
      onClose={onClose}
      modalTitle={modalTitle}
      modalSubtitle={modalSubtitle}
    />
  );
};

export default DonationModal;
