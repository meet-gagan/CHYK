export const isSevaBookingConfirmed = (booking) => {
  if (!booking) return false;
  const status = booking.status;
  if (status === 'CONFIRMED' || status === 'COMPLETED') {
    return booking.passAvailable !== false;
  }
  return false;
};

export const getSevaBookingStatusMeta = (status) => {
  if (status === 'CONFIRMED') {
    return {
      label: 'Confirmed',
      paymentLabel: 'VERIFIED • PAID',
      tone: 'emerald',
      isConfirmed: true,
      isCancelled: false,
      isPending: false,
    };
  }

  if (status === 'COMPLETED') {
    return {
      label: 'Completed',
      paymentLabel: 'VERIFIED • PAID',
      tone: 'emerald',
      isConfirmed: true,
      isCancelled: false,
      isPending: false,
    };
  }

  if (status === 'CANCELLED') {
    return {
      label: 'Cancelled',
      paymentLabel: 'CANCELLED',
      tone: 'red',
      isConfirmed: false,
      isCancelled: true,
      isPending: false,
    };
  }

  return {
    label: 'Verification Pending',
    paymentLabel: 'PROOF SUBMITTED',
    tone: 'amber',
    isConfirmed: false,
    isCancelled: false,
    isPending: true,
  };
};

export const formatSevaPassDate = (rawDate) => {
  if (!rawDate) return 'As Scheduled by Priest';
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    return new Date(`${rawDate}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime()) && /^\d{4}-\d{2}-\d{2}T/.test(rawDate)) {
    return parsed.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  return rawDate;
};
