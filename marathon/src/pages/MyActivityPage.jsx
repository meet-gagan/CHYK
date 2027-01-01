import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import { EntryPassModal } from '../components/EntryPassModal';
import {
  Activity,
  Award,
  Ticket,
  MessageSquare,
  Plus,
  RefreshCw,
  Phone,
  AlertCircle,
} from 'lucide-react';

const MAIN_SITE_URL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5176'
    : (import.meta.env.VITE_MAIN_SITE_URL || 'https://chinmayamissionadoni.org');

const normalizeActivityResponse = (payload = {}) => {
  const registrations = Array.isArray(payload.registrations)
    ? payload.registrations
    : Array.isArray(payload.marathonRegistrations)
    ? payload.marathonRegistrations
    : [];
  const contactMessages = Array.isArray(payload.contactMessages)
    ? payload.contactMessages
    : [];

  const activities = Array.isArray(payload.activities)
    ? payload.activities
    : [
        ...registrations.map((r) => ({
          id: r._id || r.registrationId,
          activityType: 'EVENT_REGISTRATION',
          title: `Mini-Marathon Registration — ${r.fullName}`,
          referenceNumber: r.registrationId,
          date: r.createdAt,
          status: r.status || 'CONFIRMED',
          badgeText: (r.status || 'CONFIRMED') === 'CONFIRMED' ? 'Confirmed Pass' : r.status,
          details: {
            participantName: r.fullName,
            institution: r.institutionName,
            category:
              r.registrationType === 'school_college' || r.registrationType === 'SCHOOL_COLLEGE'
                ? 'Student Drive'
                : 'Individual Run',
            standard: r.standard,
            contactNumber: r.contactNumber,
          },
          registrationRecord: r,
        })),
        ...contactMessages.map((c) => ({
          id: c._id,
          activityType: 'CONNECTION_REQUEST',
          title: `Inquiry: ${c.category || c.subject || 'General Message'}`,
          referenceNumber: `INQ-${String(c._id || '').slice(-6).toUpperCase()}`,
          date: c.createdAt,
          status: c.status,
          badgeText:
            c.status === 'NEW' ? 'Submitted' : c.status === 'READ' ? 'Under Review' : 'Responded',
          details: {
            category: c.category,
            subject: c.subject,
            message: c.message,
          },
        })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const summary = payload.summary || {
    totalRegistrations: registrations.length,
    confirmedPasses: registrations.filter((r) => (r.status || 'CONFIRMED') === 'CONFIRMED')
      .length,
    connectionInquiries: contactMessages.length,
  };

  return {
    summary,
    activities,
    registrations,
    contactMessages,
    eventConfig: payload.eventConfig || null,
  };
};

export const MyActivityPage = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activityData, setActivityData] = useState({
    summary: {
      totalRegistrations: 0,
      confirmedPasses: 0,
      connectionInquiries: 0,
    },
    activities: [],
    registrations: [],
    contactMessages: [],
    eventConfig: null,
  });

  const [selectedRegistrationForPass, setSelectedRegistrationForPass] = useState(null);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await userService.getActivities();
      if (res.data?.success) {
        setActivityData(normalizeActivityResponse(res.data.data));
      } else {
        setLoadError(res.data?.message || 'Unable to load your passes right now.');
      }
    } catch (err) {
      console.error('Failed to load user activities:', err);
      setLoadError(
        err.response?.data?.message || 'Unable to load your activities and passes. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await userService.getActivities();
        if (!cancelled) {
          if (res.data?.success) {
            setActivityData(normalizeActivityResponse(res.data.data));
            setLoadError('');
          } else {
            setLoadError(res.data?.message || 'Unable to load your passes right now.');
          }
        }
      } catch (err) {
        console.error('Failed to load user activities:', err);
        if (!cancelled) {
          setLoadError(
            err.response?.data?.message ||
              'Unable to load your activities and passes. Please try again.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { summary, activities, registrations, contactMessages, eventConfig } = activityData;

  const displayActivities = (activities || []).filter(
    (item) => item.activityType !== 'COMMUNITY_SERVICE'
  );

  return (
    <div className="min-h-[85vh] py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--orange)]">
              MY ACCOUNT HUB
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--orange)]" />
            <span className="text-xs font-bold text-[var(--text-muted)]">
              {user?.fullName || 'User'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-[var(--text-primary)]">
            My Activity & Passes
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchActivities}
            className="p-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--orange)] transition-all"
            title="Refresh Activities"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {user?.role === 'admin' ? (
            <a
              href={`${MAIN_SITE_URL}/admin/dashboard`}
              className="btn-primary py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wide text-decoration-none shadow-md shadow-[var(--orange)]/20"
            >
              <span>Admin Dashboard</span>
            </a>
          ) : (
            <Link
              to="/register"
              className="btn-primary py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wide text-decoration-none shadow-md shadow-[var(--orange)]/20"
            >
              <Award className="w-4 h-4" />
              <span>Register For Mini-Marathon</span>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <div
          onClick={() => setActiveTab('REGISTRATIONS')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeTab === 'REGISTRATIONS'
              ? 'bg-[var(--orange)]/10 border-[var(--orange)] shadow-lg'
              : 'bg-[var(--bg-secondary)] border-[var(--border-color)] hover:border-[var(--orange)]/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
              Registrations
            </span>
            <div className="w-8 h-8 rounded-xl bg-[var(--orange)]/15 text-[var(--orange)] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] mt-2">
            {summary?.totalRegistrations || registrations?.length || 0}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {summary?.confirmedPasses || 0} Confirmed Pass{(summary?.confirmedPasses || 0) !== 1 ? 'es' : ''}
          </p>
        </div>

        <div
          onClick={() => setActiveTab('REGISTRATIONS')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeTab === 'REGISTRATIONS'
              ? 'bg-emerald-500/10 border-emerald-500 shadow-lg'
              : 'bg-[var(--bg-secondary)] border-[var(--border-color)] hover:border-emerald-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
              Active Passes
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-500 mt-2">
            {summary?.confirmedPasses || 0}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Ready for event check-in</p>
        </div>

        <div
          onClick={() => setActiveTab('INQUIRIES')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeTab === 'INQUIRIES'
              ? 'bg-purple-500/10 border-purple-500 shadow-lg'
              : 'bg-[var(--bg-secondary)] border-[var(--border-color)] hover:border-purple-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
              Inquiries
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] mt-2">
            {summary?.connectionInquiries || contactMessages?.length || 0}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Connection requests</p>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[var(--border-color)]">
        {[
          { key: 'ALL', label: 'All Activities', count: displayActivities.length },
          { key: 'REGISTRATIONS', label: 'Event Passes & Registrations', count: (registrations || []).length },
          { key: 'INQUIRIES', label: 'Connection Inquiries', count: (contactMessages || []).length },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === t.key
                ? 'bg-[var(--orange)] text-white shadow-md shadow-[var(--orange)]/30'
                : 'bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
            }`}
          >
            <span>{t.label}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === t.key ? 'bg-white/20 text-white' : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)]'
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {loadError && !loading && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-3 text-xs text-red-500 font-semibold">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={fetchActivities}
            className="px-3 py-1 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[var(--orange)] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-[var(--text-muted)] font-semibold">Loading your activities and passes...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === 'ALL' && (
            <div className="space-y-4">
              {displayActivities.length === 0 ? (
                <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] p-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[var(--orange)]/15 text-[var(--orange)] flex items-center justify-center mx-auto">
                    <Activity className="w-8 h-8" />
                  </div>
                  <div className="space-y-1 max-w-md mx-auto">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">No activities recorded yet</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Your event registrations, official entry passes, and connection inquiries will appear here automatically.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    {user?.role === 'admin' ? (
                      <a href={`${MAIN_SITE_URL}/admin/dashboard`} className="btn-primary py-2.5 px-5 rounded-2xl text-xs font-bold text-decoration-none">
                        Admin Dashboard
                      </a>
                    ) : (
                      <Link to="/register" className="btn-primary py-2.5 px-5 rounded-2xl text-xs font-bold text-decoration-none">
                        Register For Mini-Marathon
                      </Link>
                    )}
                    <Link to="/faqs" className="px-5 py-2.5 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] text-decoration-none">
                      Connect With Us
                    </Link>
                  </div>
                </div>
              ) : (
                displayActivities.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:border-[var(--orange)]/40 rounded-3xl p-5 sm:p-6 transition-all shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                          item.activityType === 'EVENT_REGISTRATION'
                            ? 'bg-emerald-500/15 text-emerald-500'
                            : 'bg-purple-500/15 text-purple-500'
                        }`}
                      >
                        {item.activityType === 'EVENT_REGISTRATION' ? (
                          <Award className="w-6 h-6" />
                        ) : (
                          <MessageSquare className="w-6 h-6" />
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-[var(--text-primary)]">{item.title}</h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              item.status === 'CONFIRMED'
                                ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                                : item.status === 'NEW'
                                ? 'bg-blue-500/15 text-blue-500'
                                : 'bg-slate-500/15 text-slate-400'
                            }`}
                          >
                            {item.badgeText}
                          </span>
                        </div>

                        <p className="text-xs text-[var(--text-muted)] flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-[var(--text-primary)]">Ref: {item.referenceNumber}</span>
                          <span>•</span>
                          <span>{new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          {item.details?.category && (
                            <>
                              <span>•</span>
                              <span>{item.details.category}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {item.activityType === 'EVENT_REGISTRATION' && (
                        <button
                          onClick={() => setSelectedRegistrationForPass(item.registrationRecord)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-xs font-bold hover:bg-emerald-500 hover:text-white transition-all"
                        >
                          <Ticket className="w-4 h-4" />
                          <span>View Entry Pass</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'REGISTRATIONS' && (
            <div className="space-y-6">
              {(registrations || []).length === 0 ? (
                <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] p-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                    <Ticket className="w-8 h-8" />
                  </div>
                  {user?.role === 'admin' ? (
                    <>
                      <div className="space-y-1 max-w-md mx-auto">
                        <h3 className="text-lg font-bold text-[var(--text-primary)]">Administrator Account</h3>
                        <p className="text-xs text-[var(--text-muted)]">
                          You are logged in with administrator privileges. You can view, search, export and manage all mini-marathon participant registrations in the Admin Dashboard.
                        </p>
                      </div>
                      <a href={`${MAIN_SITE_URL}/admin/dashboard`} className="inline-flex btn-primary py-3 px-6 rounded-2xl text-xs font-bold text-decoration-none">
                        Open Admin Dashboard
                      </a>
                    </>
                  ) : (
                    <>
                      <div className="space-y-1 max-w-md mx-auto">
                        <h3 className="text-lg font-bold text-[var(--text-primary)]">No registrations found</h3>
                        <p className="text-xs text-[var(--text-muted)]">
                          You have not registered for any events yet. Join the upcoming Anti-Drug Movement Mini-Marathon Run 2027!
                        </p>
                      </div>
                      <Link to="/register" className="inline-flex btn-primary py-3 px-6 rounded-2xl text-xs font-bold text-decoration-none">
                        Register Now & Get Entry Pass
                      </Link>
                    </>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                  {registrations.map((reg) => {
                    const cleanContact = reg.contactNumber
                      ? `+91 ${String(reg.contactNumber).replace(/^\+?91/, '').trim()}`
                      : '—';
                    const isSchoolCollege =
                      reg.registrationType === 'school_college' ||
                      reg.registrationType === 'SCHOOL_COLLEGE';
                    const institutionLabel =
                      reg.institutionName && reg.institutionName !== 'N/A'
                        ? reg.institutionName
                        : reg.isStudent
                        ? 'Student Runner'
                        : 'Individual Runner';

                    return (
                    <div
                      key={reg._id || reg.registrationId}
                      className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[24px] p-5 sm:p-6 shadow-md hover:shadow-lg transition-all flex flex-col justify-between space-y-4 relative overflow-hidden card-standard"
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-[var(--border-color)] pb-3.5">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--orange)]">
                            MINI-MARATHON 2027 PASS
                          </span>
                          <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)]">{reg.fullName}</h3>
                          <p className="text-xs font-bold text-emerald-500 font-mono mt-0.5">ID: {reg.registrationId}</p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                            reg.status === 'CONFIRMED'
                              ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-500'
                          }`}
                        >
                          {reg.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
                          <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Contact Number</span>
                          <span className="font-black font-mono text-[var(--text-primary)] flex items-center gap-1.5 mt-0.5 text-xs truncate">
                            <Phone className="w-3.5 h-3.5 text-[var(--orange)] shrink-0" />
                            <span className="truncate">{cleanContact}</span>
                          </span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
                          <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Category</span>
                          <span className="font-bold text-[var(--text-primary)] uppercase mt-0.5 block truncate text-xs">
                            {isSchoolCollege ? 'Student Drive' : 'Individual Run'}
                          </span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] col-span-2">
                          <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Institution</span>
                          <span className="font-bold text-[var(--text-primary)] mt-0.5 block truncate text-xs">
                            {institutionLabel}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          onClick={() => setSelectedRegistrationForPass(reg)}
                          className="w-full btn-primary py-2.5 rounded-xl justify-center font-bold text-xs uppercase tracking-wider shadow-sm"
                        >
                          <Ticket className="w-4 h-4" />
                          <span>View Official Pass</span>
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'INQUIRIES' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">Your Messages & Connection Requests</h2>
                  <p className="text-xs text-[var(--text-muted)]">Track responses to your inquiries sent to Chinmaya Mission, Adoni</p>
                </div>

                <Link
                  to="/lets-connect"
                  className="btn-primary py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-decoration-none flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Message</span>
                </Link>
              </div>

              {(contactMessages || []).length === 0 ? (
                <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] p-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-purple-500/15 text-purple-500 flex items-center justify-center mx-auto">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <div className="space-y-1 max-w-md mx-auto">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">No messages submitted yet</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Want to connect regarding volunteering, spiritual discourses, youth camps, or donation inquiries? Reach out anytime!
                    </p>
                  </div>
                  <Link to="/lets-connect" className="inline-flex btn-primary py-3 px-6 rounded-2xl text-xs font-bold text-decoration-none">
                    Send a Message
                  </Link>
                </div>
              ) : (
                contactMessages.map((msg) => (
                  <div
                    key={msg._id}
                    className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-3xl p-5 sm:p-6 transition-all space-y-3 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-500 text-[10px] font-black uppercase tracking-wider">
                          {msg.category || 'General Message'}
                        </span>
                        <p className="text-xs text-[var(--text-muted)] mt-1">
                          Submitted on {new Date(msg.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${
                          msg.status === 'RESPONDED'
                            ? 'bg-emerald-500/15 text-emerald-500'
                            : msg.status === 'READ'
                            ? 'bg-blue-500/15 text-blue-500'
                            : 'bg-amber-500/15 text-amber-500'
                        }`}
                      >
                        {msg.status === 'NEW' ? 'Submitted' : msg.status === 'READ' ? 'Under Review' : 'Responded'}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs text-[var(--text-primary)] font-medium leading-relaxed">
                      "{msg.message}"
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {selectedRegistrationForPass && (
        <EntryPassModal
          data={selectedRegistrationForPass}
          eventConfig={eventConfig}
          onClose={() => setSelectedRegistrationForPass(null)}
        />
      )}
    </div>
  );
};

export default MyActivityPage;
