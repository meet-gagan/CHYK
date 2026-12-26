import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import { formatPhoneInput, getCleanPhoneNumber } from '../utils/phoneUtils';
import { calculateAgeFromDob, getMaxDobDate } from '../utils/dateUtils';
import { downloadSevaPassAsImage } from '../utils/entryPassGenerator';
import {
  formatSevaPassDate,
  getSevaBookingStatusMeta,
  isSevaBookingConfirmed,
} from '../utils/sevaPassUtils';
import { SevaPass } from '../components/SevaPass';
import { SevaPassModal } from '../components/SevaPassModal';
import {
  User,
  Phone,
  Mail,
  Calendar,
  Briefcase,
  Lock,
  Shield,
  CheckCircle,
  AlertCircle,
  Edit3,
  KeyRound,
  Award,
  Sparkles,
  Save,
  X,
  Copy,
  RefreshCw,
  LogOut,
  Eye,
  EyeOff,
  Download,
  Ticket,
  Clock,
} from 'lucide-react';

const getSafeDob = (user) => {
  if (!user) return '';
  if (user.dob) return user.dob;
  if (!user.dateOfBirth) return '';
  const parsed = new Date(user.dateOfBirth);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().split('T')[0];
};

const buildProfileFormData = (user) => {
  const userDob = getSafeDob(user);
  const userAge = userDob ? calculateAgeFromDob(userDob) : (user?.age || '');
  return {
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    dob: userDob,
    age: userAge ? String(userAge) : '',
    profession: user?.profession || '',
  };
};

const fetchUserSevaBookings = async () => {
  const res = await userService.getSevaBookings();
  return res.data?.success ? (res.data.data || []) : null;
};

const fetchUserActivities = async () => {
  const res = await userService.getActivities();
  return res.data?.success ? (res.data.data?.activities || []) : null;
};

const syncResource = (fetcher, setData, setLoading, label, isCurrent = () => true) =>
  fetcher()
    .then((data) => {
      if (isCurrent()) setData((prev) => data ?? prev ?? []);
    })
    .catch((err) => {
      console.warn(`Failed to load ${label}:`, err);
      if (isCurrent()) setData((prev) => prev ?? []);
    })
    .finally(() => {
      if (isCurrent()) setLoading(false);
    });

export const ProfilePage = ({ initialTab }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, normalUser, updateProfile, changePassword, logoutUser } = useAuth();

  const activeUser = normalUser || user;

  const urlTab = searchParams.get('tab');
  const activeTab =
    urlTab === 'bookings'
      ? 'BOOKINGS'
      : urlTab === 'activity'
      ? 'ACTIVITY'
      : urlTab === 'password'
      ? 'PASSWORD'
      : urlTab === 'profile'
      ? 'PROFILE'
      : initialTab === 'bookings'
      ? 'BOOKINGS'
      : 'PROFILE';

  const [isEditing, setIsEditing] = useState(false);
  const [profileFormData, setProfileFormData] = useState(() => buildProfileFormData(activeUser));

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [bookings, setBookings] = useState(null);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [selectedBookingForPass, setSelectedBookingForPass] = useState(null);
  const [passToExport, setPassToExport] = useState(null);
  const [downloadingPassId, setDownloadingPassId] = useState(null);
  const [downloadedPassId, setDownloadedPassId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const isDownloadingPassRef = useRef(false);

  const [activities, setActivities] = useState(null);
  const [loadingActivities, setLoadingActivities] = useState(false);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    document.title = 'Profile | Chinmaya Mission, Adoni';
  }, []);

  const switchTab = (tab) => {
    setSearchParams({ tab: tab.toLowerCase() });
    setProfileError('');
    setProfileSuccess('');
    setPasswordError('');
    setPasswordSuccess('');
  };

  const handleRefreshBookings = () => {
    setLoadingBookings(true);
    syncResource(fetchUserSevaBookings, setBookings, setLoadingBookings, 'user seva bookings');
  };

  const handleRefreshActivities = () => {
    setLoadingActivities(true);
    syncResource(fetchUserActivities, setActivities, setLoadingActivities, 'user activities');
  };

  useEffect(() => {
    let active = true;
    const isCurrent = () => active;
    if (activeTab === 'BOOKINGS') {
      syncResource(fetchUserSevaBookings, setBookings, setLoadingBookings, 'user seva bookings', isCurrent);
    } else if (activeTab === 'ACTIVITY') {
      syncResource(fetchUserActivities, setActivities, setLoadingActivities, 'user activities', isCurrent);
    }
    return () => {
      active = false;
    };
  }, [activeTab]);

  const handleStartEditing = () => {
    setProfileFormData(buildProfileFormData(activeUser));
    setProfileError('');
    setIsEditing(true);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!profileFormData.fullName.trim()) {
      setProfileError('Full Name is required');
      return;
    }

    const cleanEmail = profileFormData.email.trim().toLowerCase();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setProfileError('Please enter a valid email address');
      return;
    }

    const cleanPhone = getCleanPhoneNumber(profileFormData.phone);
    if (!cleanPhone || cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      setProfileError('Please enter a valid 10-digit Indian mobile number');
      return;
    }

    const calcAge = profileFormData.dob
      ? calculateAgeFromDob(profileFormData.dob)
      : (profileFormData.age ? parseInt(profileFormData.age, 10) : undefined);

    if (calcAge !== undefined && (isNaN(calcAge) || calcAge < 5 || calcAge > 120)) {
      setProfileError('Please enter a valid Date of Birth / Age (between 5 and 120 years)');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await updateProfile({
        fullName: profileFormData.fullName.trim(),
        email: cleanEmail || null,
        phone: cleanPhone,
        dob: profileFormData.dob || undefined,
        dateOfBirth: profileFormData.dob || undefined,
        age: calcAge || undefined,
        profession: profileFormData.profession.trim(),
      });

      if (res.success) {
        setProfileSuccess('Profile details saved successfully!');
        setIsEditing(false);
        setTimeout(() => setProfileSuccess(''), 4000);
      } else {
        setProfileError(res.message || 'Failed to update profile');
      }
    } catch {
      setProfileError('An unexpected error occurred while saving profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordData.currentPassword) {
      setPasswordError('Current password is required');
      return;
    }

    if (!passwordData.newPassword || passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long');
      return;
    }

    if (passwordData.newPassword === passwordData.currentPassword) {
      setPasswordError('New password must be different from current password');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
        confirmNewPassword: passwordData.confirmNewPassword,
      });

      if (res.success) {
        setPasswordSuccess('Password changed successfully! Please use your new password next time you sign in.');
        setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
        setTimeout(() => setPasswordSuccess(''), 5000);
      } else {
        setPasswordError(res.message || 'Failed to change password');
      }
    } catch {
      setPasswordError('An unexpected error occurred while changing password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard?.writeText(text)?.catch?.(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenPass = (booking) => {
    if (!isSevaBookingConfirmed(booking)) return;
    setSelectedBookingForPass(booking);
  };

  const handleDirectDownloadPass = (booking) => {
    if (!isSevaBookingConfirmed(booking) || isDownloadingPassRef.current) return;
    const key = booking._id || booking.bookingId;
    isDownloadingPassRef.current = true;
    setDownloadingPassId(key);
    setPassToExport(booking);
  };

  useEffect(() => {
    if (!passToExport) return undefined;
    let cancelled = false;
    const key = passToExport._id || passToExport.bookingId;

    const timer = setTimeout(() => {
      requestAnimationFrame(() => {
        downloadSevaPassAsImage('profile-seva-pass-export', passToExport)
          .then((ok) => {
            if (!cancelled && ok) {
              setDownloadedPassId(key);
              setTimeout(() => setDownloadedPassId((curr) => (curr === key ? null : curr)), 3000);
            }
          })
          .catch((err) => {
            console.error('Failed to download Seva Pass directly:', err);
            if (!cancelled) {
              setSelectedBookingForPass(passToExport);
            }
          })
          .finally(() => {
            if (!cancelled) {
              setPassToExport(null);
              setDownloadingPassId(null);
              isDownloadingPassRef.current = false;
            }
          });
      });
    }, 60);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      isDownloadingPassRef.current = false;
    };
  }, [passToExport]);

  const joinedDate = activeUser?.createdAt
    ? new Date(activeUser.createdAt).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
        day: 'numeric',
      })
    : 'Active Devotee';

  return (
    <div className="min-h-[85vh] pt-3 sm:pt-4 pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6 sm:space-y-8">
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] p-6 sm:p-8 shadow-xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--orange)]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[var(--orange)] to-amber-500 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-[var(--orange)]/30 shrink-0">
              {activeUser?.fullName ? activeUser.fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black font-heading text-[var(--text-primary)]">
                  {activeUser?.fullName || 'Devotee Account'}
                </h1>
                {activeUser?.role === 'admin' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--cyan)]/20 text-[var(--cyan)] text-[10px] font-black uppercase tracking-wider">
                    Admin
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--text-muted)] font-medium">
                <span className="flex items-center gap-1.5 text-[var(--text-primary)]">
                  <Phone className="w-3.5 h-3.5 text-[var(--orange)]" />
                  +91 {activeUser?.phone}
                </span>
                {activeUser?.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[var(--orange)]" />
                    {activeUser.email}
                  </span>
                )}
                <span className="text-[11px] text-[var(--text-muted)]">
                  Member since {joinedDate}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                logoutUser();
                navigate('/');
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs font-bold text-red-500 hover:bg-red-500 hover:text-white transition-all cursor-pointer shadow-sm"
              title="Sign Out of Your Account"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] overflow-x-auto shadow-sm">
        <button
          onClick={() => switchTab('PROFILE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'PROFILE'
              ? 'bg-[var(--orange)] text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
          }`}
        >
          <User className="w-4 h-4" />
          <span>My Profile</span>
        </button>

        <button
          onClick={() => switchTab('BOOKINGS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'BOOKINGS'
              ? 'bg-[var(--orange)] text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>My Seva Bookings & Donations</span>
        </button>

        <button
          onClick={() => switchTab('ACTIVITY')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'ACTIVITY'
              ? 'bg-[var(--orange)] text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Activity & Passes</span>
        </button>

        <button
          onClick={() => switchTab('PASSWORD')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'PASSWORD'
              ? 'bg-[var(--orange)] text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Change Password</span>
        </button>
      </div>

      {activeTab === 'PROFILE' && (
        <div className="space-y-6">
          {profileSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-emerald-500 font-semibold text-sm animate-in fade-in">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-500 font-semibold text-sm animate-in fade-in">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] p-6 sm:p-10 shadow-xl relative backdrop-blur-md">
            <div className="flex items-center justify-between pb-6 border-b border-[var(--border-color)]">
              <div>
                <h2 className="text-xl font-black font-heading text-[var(--text-primary)]">
                  Personal Information
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Your registered details across Chinmaya Mission Adoni
                </p>
              </div>

              {!isEditing ? (
                <button
                  onClick={handleStartEditing}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-[var(--orange)] text-xs font-bold text-[var(--text-primary)] transition-all cursor-pointer shadow-sm"
                >
                  <Edit3 className="w-4 h-4 text-[var(--orange)]" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setProfileError('');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 text-red-500 text-xs font-bold hover:bg-red-500/20 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <div className="pt-6">
              {!isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  <div className="p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] space-y-1">
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[var(--orange)]" />
                      Full Name
                    </span>
                    <p className="text-sm font-black text-[var(--text-primary)]">{activeUser?.fullName || '—'}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] space-y-1">
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[var(--orange)]" />
                      Email Address
                    </span>
                    <p className="text-sm font-black text-[var(--text-primary)]">{activeUser?.email || 'Not specified'}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] space-y-1">
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[var(--orange)]" />
                      Primary Phone
                    </span>
                    <p className="text-sm font-black text-[var(--text-primary)]">+91 {activeUser?.phone || '—'}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] space-y-1">
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[var(--orange)]" />
                      Date of Birth (DOB)
                    </span>
                    <p className="text-sm font-black text-[var(--text-primary)]">
                      {activeUser?.dob
                        ? `${activeUser.dob} ${calculateAgeFromDob(activeUser.dob) !== null ? `(${calculateAgeFromDob(activeUser.dob)} yrs)` : ''}`
                        : (activeUser?.age ? `${activeUser.age} years` : 'Not specified')}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] space-y-1">
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-[var(--orange)]" />
                      Profession
                    </span>
                    <p className="text-sm font-black text-[var(--text-primary)]">
                      {activeUser?.profession || 'Not specified'}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] space-y-1">
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-emerald-500" />
                      Account Security
                    </span>
                    <p className="text-sm font-black text-emerald-500 flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4" />
                      Bcrypt Encrypted
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProfileSubmit} className="space-y-5 max-w-2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={profileFormData.fullName}
                        onChange={(e) => setProfileFormData({ ...profileFormData, fullName: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-semibold text-sm focus:outline-none focus:border-[var(--orange)] transition-all shadow-inner"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profileFormData.email}
                        onChange={(e) => setProfileFormData({ ...profileFormData, email: e.target.value })}
                        placeholder="devotee@example.com"
                        className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-semibold text-sm focus:outline-none focus:border-[var(--orange)] transition-all shadow-inner"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <span className="absolute left-3.5 text-xs font-bold text-[var(--text-primary)] border-r border-[var(--border-color)] pr-2">
                          +91
                        </span>
                        <input
                          type="tel"
                          value={profileFormData.phone}
                          onChange={(e) => setProfileFormData({ ...profileFormData, phone: formatPhoneInput(e.target.value) })}
                          required
                          maxLength={11}
                          className="w-full pl-16 pr-4 py-3 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-semibold text-sm focus:outline-none focus:border-[var(--orange)] transition-all shadow-inner"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                          Date of Birth (DOB)
                        </label>
                        {profileFormData.dob && calculateAgeFromDob(profileFormData.dob) !== null && (
                          <span className="text-[11px] font-bold text-[var(--orange)] bg-[var(--orange)]/10 px-2 py-0.5 rounded-full">
                            Age: {calculateAgeFromDob(profileFormData.dob)} yrs
                          </span>
                        )}
                      </div>
                      <input
                        type="date"
                        max={getMaxDobDate()}
                        value={profileFormData.dob}
                        onChange={(e) => {
                          const val = e.target.value;
                          const calcAge = calculateAgeFromDob(val);
                          setProfileFormData({
                            ...profileFormData,
                            dob: val,
                            age: calcAge !== null ? String(calcAge) : profileFormData.age,
                          });
                        }}
                        className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-semibold text-sm focus:outline-none focus:border-[var(--orange)] transition-all shadow-inner"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1">
                      <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                        Profession / Role
                      </label>
                      <input
                        type="text"
                        value={profileFormData.profession}
                        onChange={(e) => setProfileFormData({ ...profileFormData, profession: e.target.value })}
                        placeholder="e.g. Engineer, Student, Teacher"
                        className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-semibold text-sm focus:outline-none focus:border-[var(--orange)] transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="btn-primary py-3 px-6 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      {savingProfile ? (
                        <span>Saving Changes...</span>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-5 py-3 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'BOOKINGS' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black font-heading text-[var(--text-primary)]">
                My Seva Bookings & Devotee Contributions
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                All temple pujas, sevas, and mission donations registered with your phone number (+91 {activeUser?.phone})
              </p>
            </div>

            <button
              onClick={handleRefreshBookings}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--orange)] transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[var(--orange)] ${(loadingBookings || bookings === null) ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {loadingBookings || bookings === null ? (
            <div className="p-12 text-center rounded-[32px] bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div className="w-8 h-8 border-3 border-[var(--orange)] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs font-bold text-[var(--text-muted)]">Loading your sacred seva bookings from database...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="p-12 text-center rounded-[32px] bg-[var(--bg-secondary)] border border-[var(--border-color)] space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-[var(--orange)]/15 text-[var(--orange)] flex items-center justify-center mx-auto shadow-inner">
                <Calendar className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-black text-[var(--text-primary)]">No Seva Bookings Yet</h3>
                <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                  You haven't booked any temple sevas or submitted contributions yet. Explore our sacred temples to participate in daily pujas, abhishekam, and sankalpa.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  to="/chinmaya-sanjeevaraya"
                  className="btn-primary py-2.5 px-4 rounded-xl text-xs font-bold text-decoration-none shadow-sm"
                >
                  Chinmaya Sanjeevaraya Temple
                </Link>
                <Link
                  to="/ssmt"
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--orange)] text-decoration-none transition-colors whitespace-nowrap"
                >
                  Shri Shantamalleshwara Temple
                </Link>
                <Link
                  to="/support-our-mission"
                  className="px-4 py-2.5 rounded-xl bg-[var(--orange)]/15 border border-[var(--orange)]/30 text-xs font-bold text-[var(--orange)] hover:bg-[var(--orange)] hover:text-white text-decoration-none transition-all"
                >
                  Support Our Mission
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {bookings.map((booking) => {
                const bookingKey = booking._id || booking.bookingId;
                const statusMeta = getSevaBookingStatusMeta(booking.status);
                const canAccessPass = isSevaBookingConfirmed(booking);
                const isDownloadingThis = downloadingPassId === bookingKey;
                const isDownloadedThis = downloadedPassId === bookingKey;

                return (
                  <div
                    key={bookingKey}
                    className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-3xl p-6 shadow-md hover:shadow-xl transition-all space-y-4 relative overflow-hidden"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[var(--orange)]/15 text-[var(--orange)]">
                          {booking.templeName || 'Chinmaya Mission'}
                        </span>
                        <h3 className="text-lg font-black text-[var(--text-primary)] leading-snug">
                          {booking.sevaName}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] font-medium">
                          Devotee: <span className="text-[var(--text-primary)] font-bold">{booking.devoteeName}</span>
                          {booking.gotram && ` • Gotram: ${booking.gotram}`}
                          {booking.nakshatra && ` • Nakshatra: ${booking.nakshatra}`}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-base font-black text-[var(--orange)]">
                          ₹{Number(booking.amount || 0).toLocaleString('en-IN')}
                        </span>
                        <span
                          className={`block text-[10px] font-bold ${
                            statusMeta.isConfirmed
                              ? 'text-emerald-600'
                              : statusMeta.isCancelled
                              ? 'text-red-500'
                              : 'text-amber-600'
                          }`}
                        >
                          {statusMeta.paymentLabel}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-[var(--bg-tertiary)] text-[11px]">
                      <div>
                        <span className="text-[var(--text-muted)] font-semibold block">Booking Reference:</span>
                        <div className="flex items-center gap-1 font-mono font-bold text-[var(--text-primary)]">
                          <span>{booking.bookingId}</span>
                          <button
                            onClick={() => handleCopy(booking.bookingId, booking.bookingId)}
                            className="p-1 hover:text-[var(--orange)] cursor-pointer"
                            title="Copy Reference ID"
                          >
                            {copiedId === booking.bookingId ? (
                              <CheckCircle className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)] font-semibold block">Date of Seva:</span>
                        <span className="font-bold text-[var(--text-primary)]">
                          {formatSevaPassDate(booking.date)}
                        </span>
                      </div>
                      <div className="col-span-2 pt-1 border-t border-[var(--border-color)]/60 flex items-center justify-between">
                        <span className="text-[var(--text-muted)] font-semibold">Bank UTR / UPI Ref:</span>
                        <span className="font-mono text-[var(--text-primary)] font-bold">{booking.utrId || '—'}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            statusMeta.isConfirmed
                              ? 'bg-emerald-500'
                              : statusMeta.isCancelled
                              ? 'bg-red-500'
                              : 'bg-amber-500 animate-pulse'
                          }`}
                        />
                        <span
                          className={`text-[11px] font-bold ${
                            statusMeta.isConfirmed
                              ? 'text-emerald-600'
                              : statusMeta.isCancelled
                              ? 'text-red-500'
                              : 'text-amber-600'
                          }`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      {canAccessPass ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenPass(booking)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 hover:bg-emerald-600 hover:text-white text-xs font-bold transition-all cursor-pointer"
                          >
                            <Ticket className="w-3.5 h-3.5" />
                            <span>View Pass</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDirectDownloadPass(booking)}
                            disabled={isDownloadingThis}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--orange)] text-white hover:opacity-90 text-xs font-bold transition-all cursor-pointer shadow-sm disabled:opacity-60"
                          >
                            <Download className={`w-3.5 h-3.5 ${isDownloadingThis ? 'animate-bounce' : ''}`} />
                            <span>
                              {isDownloadingThis
                                ? 'Saving...'
                                : isDownloadedThis
                                ? 'Saved!'
                                : 'Download Pass'}
                            </span>
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold ${
                            statusMeta.isCancelled
                              ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                              : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                          }`}
                        >
                          {!statusMeta.isCancelled && <Clock className="w-3 h-3 shrink-0" />}
                          <span>
                            {statusMeta.isCancelled
                              ? 'Pass unavailable'
                              : 'Pass visible after admin confirmation'}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'ACTIVITY' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black font-heading text-[var(--text-primary)]">
                My Community Activity & Submissions
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Marathon event registrations, volunteer applications, and contact inquiries
              </p>
            </div>

            <button
              onClick={handleRefreshActivities}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--orange)] transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[var(--orange)] ${(loadingActivities || activities === null) ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {loadingActivities || activities === null ? (
            <div className="p-12 text-center rounded-[32px] bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div className="w-8 h-8 border-3 border-[var(--orange)] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs font-bold text-[var(--text-muted)]">Loading activities...</p>
            </div>
          ) : activities.length === 0 ? (
            <div className="p-12 text-center rounded-[32px] bg-[var(--bg-secondary)] border border-[var(--border-color)] space-y-3">
              <Award className="w-12 h-12 text-[var(--text-muted)] mx-auto opacity-40" />
              <h3 className="text-base font-black text-[var(--text-primary)]">No Activity Found</h3>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                No marathon registrations or volunteer applications were found for this account.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((act) => {
                const isSevaAct = act.activityType === 'SEVA_BOOKING';
                const sevaStatusMeta = isSevaAct ? getSevaBookingStatusMeta(act.status) : null;
                const canViewSevaPass =
                  isSevaAct &&
                  act.bookingRecord &&
                  isSevaBookingConfirmed(act.bookingRecord);

                return (
                  <div
                    key={act.id}
                    className="p-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] flex flex-wrap items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-2xl bg-[var(--orange)]/15 text-[var(--orange)] flex items-center justify-center shrink-0">
                        {isSevaAct ? (
                          <Calendar className="w-5 h-5" />
                        ) : act.activityType === 'EVENT_REGISTRATION' ? (
                          <Award className="w-5 h-5" />
                        ) : (
                          <Sparkles className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-black text-[var(--text-primary)]">
                          {act.title}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] font-medium">
                          <span>Ref: {act.referenceNumber}</span>
                          <span>•</span>
                          <span>
                            {new Date(act.date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {canViewSevaPass && (
                        <button
                          type="button"
                          onClick={() => handleOpenPass(act.bookingRecord)}
                          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 hover:bg-emerald-600 hover:text-white text-[11px] font-bold transition-all cursor-pointer"
                        >
                          <Ticket className="w-3.5 h-3.5" />
                          <span>View Pass</span>
                        </button>
                      )}

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                          isSevaAct
                            ? sevaStatusMeta.isConfirmed
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600'
                              : sevaStatusMeta.isCancelled
                              ? 'bg-red-500/15 border-red-500/30 text-red-500'
                              : 'bg-amber-500/15 border-amber-500/30 text-amber-600'
                            : 'bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-primary)]'
                        }`}
                      >
                        {isSevaAct ? sevaStatusMeta.label : act.badgeText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'PASSWORD' && (
        <div className="space-y-6 max-w-xl">
          <div>
            <h2 className="text-xl font-black font-heading text-[var(--text-primary)]">
              Change Account Password
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Ensure your account is protected with a secure, unique password
            </p>
          </div>

          {passwordSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-emerald-500 font-semibold text-sm animate-in fade-in">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-500 font-semibold text-sm animate-in fade-in">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] p-6 sm:p-8 shadow-xl backdrop-blur-md">
            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  Current Password <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-[var(--text-muted)]">
                    <Lock className="w-4 h-4 text-[var(--orange)]" />
                  </div>
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    required
                    className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-semibold text-sm focus:outline-none focus:border-[var(--orange)] shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3.5 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] focus:outline-none cursor-pointer"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-[var(--text-muted)]">
                    <KeyRound className="w-4 h-4 text-[var(--orange)]" />
                  </div>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    placeholder="Min 6 characters (different from current)"
                    required
                    className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-semibold text-sm focus:outline-none focus:border-[var(--orange)] shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3.5 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] focus:outline-none cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  Confirm New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-[var(--text-muted)]">
                    <KeyRound className="w-4 h-4 text-[var(--orange)]" />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={passwordData.confirmNewPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmNewPassword: e.target.value })}
                    placeholder="Re-enter new password"
                    required
                    className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-semibold text-sm focus:outline-none focus:border-[var(--orange)] shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] focus:outline-none cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="w-full btn-primary py-3.5 rounded-2xl justify-center font-bold text-xs uppercase tracking-wider shadow-md shadow-[var(--orange)]/20 mt-2 cursor-pointer"
              >
                {savingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedBookingForPass && (
        <SevaPassModal
          booking={selectedBookingForPass}
          onClose={() => setSelectedBookingForPass(null)}
        />
      )}

      {passToExport &&
        isSevaBookingConfirmed(passToExport) &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              left: '-9999px',
              top: 0,
              width: '480px',
              pointerEvents: 'none',
              zIndex: -1,
            }}
            aria-hidden="true"
          >
            <SevaPass id="profile-seva-pass-export" booking={passToExport} />
          </div>,
          document.body
        )}
    </div>
  );
};

export default ProfilePage;
