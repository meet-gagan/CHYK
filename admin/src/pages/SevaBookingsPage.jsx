import React, { useState, useEffect, useCallback } from 'react';
import { adminSevaBookingService } from '../services/adminApi';
import {
  Landmark,
  Search,
  RefreshCw,
  Mail,
  Phone,
  CheckCircle,
  Clock,
  Trash2,
  AlertCircle,
  Eye,
  X,
  Check,
} from 'lucide-react';

export const SevaBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('SANJEEVARAYA');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [stats, setStats] = useState({ totalRecords: 0, totalAmount: 0 });

  const showNotification = useCallback((type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const loadBookings = useCallback((isActive = () => true) => {
    return adminSevaBookingService
      .getAllAdmin({
        search: appliedSearch,
        status: statusFilter,
        temple: categoryFilter,
      })
      .then((res) => {
        if (isActive() && res.data?.success) {
          setBookings(res.data.data.bookings || []);
          if (res.data.data.stats) {
            setStats(res.data.data.stats);
          }
        }
      })
      .catch((err) => {
        if (isActive()) {
          showNotification('error', err.response?.data?.message || 'Failed to load bookings.');
        }
      })
      .finally(() => {
        if (isActive()) {
          setLoading(false);
          setRefreshing(false);
        }
      });
  }, [appliedSearch, statusFilter, categoryFilter, showNotification]);

  useEffect(() => {
    let active = true;
    loadBookings(() => active);
    return () => {
      active = false;
    };
  }, [loadBookings]);

  const handleStatusChange = async (id, newStatus) => {
    setActionLoadingId(id);
    try {
      const res = await adminSevaBookingService.updateStatus(id, newStatus);
      if (res.data?.success) {
        const updatedRecord = res.data?.data;
        setBookings((prev) =>
          prev.map((b) =>
            b._id === id
              ? updatedRecord || {
                  ...b,
                  status: newStatus,
                  passAvailable: newStatus === 'CONFIRMED' || newStatus === 'COMPLETED',
                }
              : b
          )
        );
        showNotification('success', `Status updated to ${newStatus}`);
        if (selectedBooking?._id === id) {
          setSelectedBooking(
            updatedRecord || {
              ...selectedBooking,
              status: newStatus,
              passAvailable: newStatus === 'CONFIRMED' || newStatus === 'COMPLETED',
            }
          );
        }
      }
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'Failed to update status');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (id) => {
    setActionLoadingId(id);
    try {
      const res = await adminSevaBookingService.deleteBooking(id);
      if (res.data?.success) {
        setBookings((prev) => prev.filter((b) => b._id !== id));
        setStats((prev) => ({ ...prev, totalRecords: Math.max(0, prev.totalRecords - 1) }));
        setDeleteConfirmId(null);
        if (selectedBooking?._id === id) setSelectedBooking(null);
        showNotification('success', 'Booking record deleted permanently.');
      }
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'Failed to delete booking');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    if (appliedSearch === searchTerm) {
      loadBookings();
    } else {
      setAppliedSearch(searchTerm);
    }
  };

  const categories = [
    { id: 'SANJEEVARAYA', label: 'Chinmaya Sanjeevaraya Temple' },
    { id: 'SHANTAMALLESHWARA', label: 'Shri Shantamalleshwara Swami Temple' },
    { id: 'SUPPORT_OUR_MISSION', label: 'Support Our Mission' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in">
      {notification && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            notification.type === 'error'
              ? 'bg-red-500/15 border-red-500/30 text-red-400'
              : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'error' ? (
              <AlertCircle className="w-4 h-4" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            <span>{notification.message}</span>
          </div>
          <button type="button" onClick={() => setNotification(null)} className="cursor-pointer p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#00B4D8] mb-1">
            <Landmark className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-widest font-heading">
              TEMPLE SEVA &amp; DONATIONS
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-heading text-white">
            Seva Bookings &amp; Contribution Records
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Review payment proofs, confirm bookings to unlock user passes, or remove invalid entries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setRefreshing(true);
            loadBookings();
          }}
          disabled={refreshing}
          className="btn-secondary text-xs py-2.5 px-4 self-start md:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#00B4D8]' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl bg-[#1C2541] border border-white/10">
          <span className="text-[11px] font-extrabold text-[#00B4D8] uppercase block">TOTAL RECORDS</span>
          <p className="text-3xl font-black text-white font-heading mt-1">{stats.totalRecords}</p>
        </div>
        <div className="p-5 rounded-3xl bg-[#1C2541] border border-emerald-500/30">
          <span className="text-[11px] font-extrabold text-emerald-400 uppercase block">TOTAL AMOUNT</span>
          <p className="text-3xl font-black text-white font-heading mt-1">
            ₹{Number(stats.totalAmount || 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[#1C2541] border border-white/10 space-y-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setLoading(true);
                setCategoryFilter(cat.id);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-[#00B4D8] text-white'
                  : 'bg-[#243054] text-slate-300 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, phone, booking ID..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0B132B] border border-white/10 text-xs text-white focus:outline-none focus:border-[#00B4D8]"
            />
          </form>

          <select
            value={statusFilter}
            onChange={(e) => {
              setLoading(true);
              setStatusFilter(e.target.value);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#0B132B] border border-white/10 text-xs font-bold text-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="PAYMENT_PROOF_RECEIVED">PAYMENT_PROOF_RECEIVED</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      <div className="p-5 rounded-3xl bg-[#1C2541] border border-white/10">
        {loading ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">
            Loading bookings...
          </div>
        ) : bookings.length === 0 ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">
            No bookings found matching filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-[#243054] text-slate-300 uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="p-3 rounded-l-xl">Booking / Ref</th>
                <th className="p-3">Devotee</th>
                <th className="p-3">Seva / Offering</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right rounded-r-xl">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {bookings.map((b) => {
                const isConfirmed = b.status === 'CONFIRMED' || b.status === 'COMPLETED';
                return (
                  <tr key={b._id} className="hover:bg-[#243054]/40">
                    <td className="p-3 font-mono font-bold text-[#00B4D8]">
                      {b.bookingId || b.refId || b._id}
                    </td>
                    <td className="p-3">
                      <p className="font-bold text-white">{b.devoteeName || b.name}</p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" />
                        <span>{b.phone || b.phoneNumber || 'N/A'}</span>
                      </p>
                    </td>
                    <td className="p-3">
                      <p className="font-semibold text-white">{b.sevaName || 'Contribution'}</p>
                      <p className="text-[10px] text-slate-400">{b.date || ''}</p>
                    </td>
                    <td className="p-3 font-bold text-emerald-400">
                      ₹{Number(b.amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 ${
                          isConfirmed
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {isConfirmed ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        <span>{b.status || 'PENDING'}</span>
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="p-1.5 rounded-lg bg-[#243054] text-white cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {b.status !== 'CONFIRMED' && (
                          <button
                            type="button"
                            disabled={actionLoadingId === b._id}
                            onClick={() => handleStatusChange(b._id, 'CONFIRMED')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Confirm</span>
                          </button>
                        )}
                        {deleteConfirmId === b._id ? (
                          <>
                            <button
                              type="button"
                              disabled={actionLoadingId === b._id}
                              onClick={() => handleDelete(b._id)}
                              className="px-2 py-1 rounded-lg bg-red-600 text-white font-bold cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 rounded-lg bg-slate-700 text-white font-bold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(b._id)}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 cursor-pointer"
                            title="Delete Booking"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#1C2541] border border-white/10 rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-black font-heading text-white">Booking Details</h3>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 rounded-lg bg-[#243054] text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <p><strong className="text-white">ID:</strong> {selectedBooking.bookingId || selectedBooking.refId}</p>
              <p><strong className="text-white">Devotee:</strong> {selectedBooking.devoteeName || selectedBooking.name}</p>
              <p><strong className="text-white">Phone:</strong> {selectedBooking.phone || selectedBooking.phoneNumber || 'N/A'}</p>
              <p className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {selectedBooking.email || 'N/A'}</p>
              <p><strong className="text-white">Seva:</strong> {selectedBooking.sevaName || 'Contribution'}</p>
              <p><strong className="text-white">Amount:</strong> ₹{Number(selectedBooking.amount || 0).toLocaleString('en-IN')}</p>
              <p><strong className="text-white">Gotram:</strong> {selectedBooking.gotram || 'N/A'}</p>
              <p><strong className="text-white">Nakshatram:</strong> {selectedBooking.nakshatram || 'N/A'}</p>
              <p><strong className="text-white">Transaction Ref:</strong> {selectedBooking.transactionId || 'N/A'}</p>
              <p><strong className="text-white">Status:</strong> {selectedBooking.status}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
