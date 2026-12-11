import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { registrationService, eventService, webContentService } from '../services/api';
import { SearchableSelect } from '../components/SearchableSelect';
import { EntryPassModal } from '../components/EntryPassModal';
import { MarathonRouteMap } from '../components/MarathonRouteMap';
import { adoniInstitutionsList } from '../utils/constants';
import { formatPhoneInput, getCleanPhoneNumber } from '../utils/phoneUtils';
import { calculateAgeFromDob, getMaxDobDate } from '../utils/dateUtils';
import {
  Award,
  CheckCircle,
  FileSpreadsheet,
  Download,
  Upload,
  User,
  Building,
  AlertCircle,
  Phone,
  Calendar,
  Briefcase,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

const getUserDob = (user) => {
  if (!user) return '';
  if (user.dob) return user.dob;
  if (!user.dateOfBirth) return '';
  const parsed = new Date(user.dateOfBirth);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().split('T')[0];
};

const formatDeadlineLabel = (dateValue) => {
  if (!dateValue) return '30 January 2027 (30/01/2027)';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '30 January 2027 (30/01/2027)';
  const longDate = d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
  const shortDate = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
  return `${longDate} (${shortDate})`;
};

export const RegistrationPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [tab, setTab] = useState('INDIVIDUAL'); // 'INDIVIDUAL' | 'BULK'

  const [institutions, setInstitutions] = useState(adoniInstitutionsList);
  const [eventConfig, setEventConfig] = useState(null);
  const [isPastDeadline, setIsPastDeadline] = useState(false);

  const deadlineLabel = formatDeadlineLabel(eventConfig?.registrationEndDate);

  const [indForm, setIndForm] = useState({
    fullName: null,
    dob: null,
    age: null,
    standard: '',
    profession: '',
    isStudent: false,
    institutionName: '',
    otherInstitution: '',
    contactNumber: null,
    tShirtSize: 'M',
    agreeTerms: false,
  });
  const [indErrors, setIndErrors] = useState({});
  const [indSubmitting, setIndSubmitting] = useState(false);

  const [bulkForm, setBulkForm] = useState({
    contactPersonName: null,
    phone: null,
    institutionType: 'SCHOOL',
    institutionName: '',
    otherInstitution: '',
  });
  const [bulkFile, setBulkFile] = useState(null);
  const [parsedData, setParsedData] = useState(null); // { totalRows, validRows, invalidRows, preview }
  const [bulkParsing, setBulkParsing] = useState(false);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [bulkStatus, setBulkStatus] = useState({ success: false, message: null, error: null });

  const [receiptData, setReceiptData] = useState(null);

  const [regContent, setRegContent] = useState(() => {
    try {
      const cached = localStorage.getItem('cached_cms_marathon_registration');
      if (cached) return JSON.parse(cached)?.fieldsMap?.reg_guidelines || null;
    } catch {}
    return null;
  });

  useEffect(() => {
    let scrollTimer;
    if (location.hash === '#marathon-map') {
      scrollTimer = setTimeout(() => {
        const el = document.getElementById('marathon-map');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 250);
    } else {
      window.scrollTo(0, 0);
    }

    eventService.getConfig().then((res) => {
      if (res.data?.success) {
        const cfg = res.data.data;
        setEventConfig(cfg);
        if (cfg?.registrationEndDate) {
          const endMs = new Date(cfg.registrationEndDate).getTime();
          setIsPastDeadline(!Number.isNaN(endMs) && Date.now() > endMs);
        } else {
          setIsPastDeadline(false);
        }
      }
    }).catch(() => {});

    registrationService.getInstitutions().then((res) => {
      if (res.data?.success && res.data.data.length > 0) {
        setInstitutions(res.data.data);
      }
    }).catch(() => {});

    webContentService.getPublicPage('marathon', 'registration').then((res) => {
      if (res.data?.success && res.data?.data) {
        try { localStorage.setItem('cached_cms_marathon_registration', JSON.stringify(res.data.data)); } catch {}
        setRegContent(res.data.data.fieldsMap?.reg_guidelines || null);
      }
    }).catch(() => {});

    return () => {
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, [location.hash]);

  const userDob = getUserDob(user);
  const userAge = userDob ? calculateAgeFromDob(userDob) : (user?.age ? String(user.age) : '');

  const indValues = {
    ...indForm,
    fullName: indForm.fullName ?? (user?.fullName || ''),
    dob: indForm.dob ?? userDob,
    age: indForm.age ?? (userAge ? String(userAge) : ''),
    contactNumber: indForm.contactNumber ?? (user?.phone ? formatPhoneInput(user.phone) : ''),
  };

  const bulkValues = {
    ...bulkForm,
    contactPersonName: bulkForm.contactPersonName ?? (user?.fullName || ''),
    phone: bulkForm.phone ?? (user?.phone ? formatPhoneInput(user.phone) : ''),
  };

  const isRegistrationOpen = eventConfig
    ? eventConfig.registrationOpen && !isPastDeadline
    : true;

  const validateIndividual = () => {
    const errs = {};
    if (!indValues.fullName.trim()) errs.fullName = 'Full Name is required';

    const cleanPhone = getCleanPhoneNumber(indValues.contactNumber);
    if (cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      errs.contactNumber = 'Valid 10-digit Indian mobile number required (starts with 6-9)';
    }

    if (indValues.isStudent) {
      if (!indValues.institutionName) {
        errs.institutionName = 'Please select your School/College';
      } else if (indValues.institutionName === 'OTHER' && !indValues.otherInstitution.trim()) {
        errs.otherInstitution = 'Please enter your institution name';
      }
    }

    if (!indValues.agreeTerms) errs.agreeTerms = 'Please click on the Terms And Conditions to accept before submitting.';

    setIndErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleIndividualSubmit = async (e) => {
    e.preventDefault();
    if (!validateIndividual()) {
      if (!indValues.agreeTerms) {
        document.getElementById('terms-checkbox-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIndSubmitting(true);
    try {
      const finalInstitution =
        indValues.isStudent
          ? indValues.institutionName === 'OTHER'
            ? indValues.otherInstitution
            : indValues.institutionName
          : 'N/A';

      const primaryAge = indValues.dob
        ? calculateAgeFromDob(indValues.dob)
        : (indValues.age ? parseInt(indValues.age, 10) : undefined);

      const payload = {
        fullName: indValues.fullName,
        dob: indValues.dob || undefined,
        dateOfBirth: indValues.dob || undefined,
        age: primaryAge,
        standard: indValues.standard || undefined,
        profession: indValues.profession ? indValues.profession.trim() : undefined,
        isStudent: indValues.isStudent,
        institutionName: finalInstitution,
        contactNumber: indValues.contactNumber,
        tShirtSize: indValues.tShirtSize,
      };

      const res = await registrationService.submitForm(payload);
      if (res.data?.success) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });

        setReceiptData(res.data.data);

        setIndForm({
          fullName: '',
          dob: '',
          age: '',
          standard: '',
          profession: '',
          isStudent: false,
          institutionName: '',
          otherInstitution: '',
          contactNumber: '',
          tShirtSize: 'M',
          agreeTerms: false,
        });
        setIndErrors({});
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Registration submission failed. Please try again.');
    } finally {
      setIndSubmitting(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setBulkFile(file);
    setBulkParsing(true);
    setBulkStatus({ success: false, message: null, error: null });

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await registrationService.parseFile(formData);
      if (res.data?.success) {
        setParsedData(res.data.data);
      }
    } catch (err) {
      setBulkStatus({
        success: false,
        message: null,
        error: err.response?.data?.message || 'Failed to parse file preview',
      });
    } finally {
      setBulkParsing(false);
    }
  };

  const downloadSampleTemplate = () => {
    const csvContent =
      'Student Name,Age,Standard / Class,Parent\'s Phone Number,School / College\n' +
      'Dummy Name 1,13,8th,9999999999,XYZ High School\n' +
      'Dummy Name 2,14,9th,9999999999,ABC Public School\n' +
      'Dummy Name 3,15,10th,9999999999,PQR High School\n' +
      'Dummy Name 4,13,8th,9999999999,Sunrise High School\n' +
      'Dummy Name 5,14,9th,9999999999,Green Valley School\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Anti_Drug_Marathon_Student_Bulk_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();

    if (!isRegistrationOpen) {
      alert('Marathon registration is currently closed by the organizers.');
      return;
    }
    if (!bulkValues.contactPersonName.trim()) {
      alert('Please enter Contact Person Name');
      return;
    }
    const cleanPhone = getCleanPhoneNumber(bulkValues.phone);
    if (cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      alert('Please enter a valid 10-digit Indian phone number starting with 6-9');
      return;
    }
    const finalBulkInstitution =
      bulkValues.institutionName === 'OTHER'
        ? (bulkValues.otherInstitution || '').trim()
        : (bulkValues.institutionName || '').trim();

    if (!finalBulkInstitution) {
      alert(
        bulkValues.institutionName === 'OTHER'
          ? 'Please specify your School or College Name'
          : 'Please select or enter School or College Name'
      );
      return;
    }
    if (!bulkFile) {
      alert('Please upload a spreadsheet file (.xlsx, .xls, .csv) with student records');
      return;
    }
    if (parsedData && parsedData.validRows === 0) {
      alert('The uploaded spreadsheet does not contain any valid student rows. Please check the file.');
      return;
    }

    setBulkSubmitting(true);
    setBulkStatus({ success: false, message: null, error: null });

    try {
      const formData = new FormData();
      formData.append('contactPersonName', bulkValues.contactPersonName.trim());
      formData.append('phone', cleanPhone);
      formData.append('institutionType', bulkValues.institutionType);
      formData.append('institutionName', finalBulkInstitution);
      formData.append('file', bulkFile);
      if (parsedData?.preview) {
        formData.append(
          'studentsData',
          JSON.stringify(parsedData.preview.filter((row) => row.isValid))
        );
      }

      const res = await registrationService.submitBulk(formData);
      if (res.data?.success) {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        setBulkStatus({
          success: true,
          message:
            res.data.message ||
            `Successfully submitted bulk registration for ${finalBulkInstitution}!`,
          error: null,
        });
        setParsedData(null);
        setBulkFile(null);
        setBulkForm({
          contactPersonName: '',
          phone: '',
          institutionType: 'SCHOOL',
          institutionName: '',
          otherInstitution: '',
        });
      }
    } catch (err) {
      setBulkStatus({
        success: false,
        message: null,
        error:
          err.response?.data?.message ||
          'Bulk registration submission failed. Please check your spreadsheet file and try again.',
      });
    } finally {
      setBulkSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-2 sm:pt-4 pb-14 px-4 max-w-5xl mx-auto space-y-8 sm:space-y-10">
      
      <div className="text-center max-w-3xl mx-auto space-y-2.5">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-extrabold text-xs tracking-widest uppercase bg-[var(--orange)]/15 text-[var(--orange)] border border-[var(--orange)]/30">
            <Sparkles className="w-3.5 h-3.5" />
            {regContent?.subtitle ? regContent.subtitle.replace(/[·,]\s*ADONI/gi, '') : 'CHINMAYA YUVA KENDRA'}
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black font-heading text-[var(--text-primary)]">
          {regContent?.title ? (
            regContent.title
          ) : (
            <>MARATHON <span className="text-[var(--orange)]">REGISTRATION</span></>
          )}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] font-medium">
          {regContent?.guidelines || (
            <>Last date of registration is <strong className="text-[var(--text-primary)] font-bold">{deadlineLabel}</strong>. Details will be used to generate your official marathon pass and certificate.</>
          )}
        </p>

        <div className="p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black text-sm">
              {user?.fullName?.charAt(0) || '✓'}
            </div>
            <div className="text-left">
              <span className="font-bold text-[var(--text-primary)]">Logged in as {user?.fullName}</span>
              <span className="text-[var(--text-muted)] block text-[11px]">+91 {user?.phone} • Your pass will be saved to My Activity</span>
            </div>
          </div>
          <Link
            to="/my-activity"
            className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-white font-bold text-[11px] hover:bg-emerald-600 transition-colors text-decoration-none whitespace-nowrap"
          >
            My Activity & Passes →
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-center p-1.5 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] max-w-md mx-auto">
        <button
          onClick={() => setTab('INDIVIDUAL')}
          className={`w-1/2 py-3 rounded-full text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
            tab === 'INDIVIDUAL'
              ? 'bg-[var(--orange)] text-white shadow-lg shadow-[var(--orange)]/30'
              : 'text-[var(--text-primary)] hover:text-[var(--orange)]'
          }`}
        >
          <User className="w-4 h-4" />
          <span>INDIVIDUAL FORM</span>
        </button>

        <button
          onClick={() => setTab('BULK')}
          className={`w-1/2 py-3 rounded-full text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
            tab === 'BULK'
              ? 'bg-[var(--cyan)] text-white shadow-lg shadow-[var(--cyan)]/30'
              : 'text-[var(--text-primary)] hover:text-[var(--cyan)]'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>SCHOOL / COLLEGE BULK</span>
        </button>
      </div>

      {tab === 'INDIVIDUAL' && (
        <div className="glass-card p-8 sm:p-10 rounded-3xl border border-[var(--border-color)] shadow-2xl relative overflow-hidden">
          
          {!isRegistrationOpen && (
            <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-500 font-extrabold text-xs mb-6 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>
                {isPastDeadline
                  ? `Marathon registration is now closed. The last date to register was ${deadlineLabel}.`
                  : 'Marathon registration is currently closed by the organizers. Please check back later.'}
              </span>
            </div>
          )}

          <form onSubmit={handleIndividualSubmit} className="space-y-6">
            
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                Full Name (For Certificate) *
              </label>
              <div className="relative">
                <User className="w-5 h-5 text-[var(--orange)] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  disabled={!isRegistrationOpen}
                  value={indValues.fullName}
                  onChange={(e) => setIndForm((prev) => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Enter your full name as it should appear on certificate"
                  className={`w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[var(--bg-primary)] border text-sm text-[var(--text-primary)] focus:outline-none ${
                    indErrors.fullName ? 'border-red-500' : 'border-[var(--border-color)] focus:border-[var(--orange)]'
                  }`}
                />
              </div>
              {indErrors.fullName && <p className="text-xs text-red-500 font-bold mt-1">{indErrors.fullName}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                    Date of Birth (DOB)
                  </label>
                  {indValues.dob && calculateAgeFromDob(indValues.dob) !== null && (
                    <span className="text-[11px] font-bold text-[var(--orange)] bg-[var(--orange)]/10 px-2 py-0.5 rounded-full">
                      Age: {calculateAgeFromDob(indValues.dob)} yrs
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Calendar className="w-5 h-5 text-[var(--orange)] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="date"
                    disabled={!isRegistrationOpen}
                    max={getMaxDobDate()}
                    value={indValues.dob || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      const calcAge = calculateAgeFromDob(val);
                      setIndForm((prev) => ({
                        ...prev,
                        dob: val,
                        age: calcAge !== null ? String(calcAge) : (prev.age ?? indValues.age),
                      }));
                    }}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                  Profession / Occupation
                </label>
                <div className="relative">
                  <Briefcase className="w-5 h-5 text-[var(--cyan)] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    disabled={!isRegistrationOpen}
                    value={indValues.profession}
                    onChange={(e) => setIndForm((prev) => ({ ...prev, profession: e.target.value }))}
                    placeholder="e.g. Student, Teacher, Engineer, Business..."
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                Are you a Student? *
              </label>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={!isRegistrationOpen}
                  onClick={() => setIndForm((prev) => ({ ...prev, isStudent: true }))}
                  className={`py-3 px-4 rounded-2xl text-xs font-extrabold border transition-all ${
                    indValues.isStudent
                      ? 'bg-[var(--orange)]/15 border-[var(--orange)] text-[var(--orange)]'
                      : 'bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-primary)]'
                  }`}
                >
                  YES, I AM A STUDENT
                </button>

                <button
                  type="button"
                  disabled={!isRegistrationOpen}
                  onClick={() => setIndForm((prev) => ({ ...prev, isStudent: false, standard: '', institutionName: '', otherInstitution: '' }))}
                  className={`py-3 px-4 rounded-2xl text-xs font-extrabold border transition-all ${
                    !indValues.isStudent
                      ? 'bg-[var(--cyan)]/15 border-[var(--cyan)] text-[var(--cyan)]'
                      : 'bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-primary)]'
                  }`}
                >
                  NO, INDIVIDUAL
                </button>
              </div>
            </div>

            {indValues.isStudent && (
              <div className="space-y-4 animate-in fade-in">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                    Standard / Class
                  </label>
                  <div className="relative">
                    <GraduationCap className="w-5 h-5 text-[var(--orange)] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      disabled={!isRegistrationOpen}
                      value={indValues.standard}
                      onChange={(e) => setIndForm((prev) => ({ ...prev, standard: e.target.value }))}
                      placeholder="e.g. 8th, 9th, 10th, Inter, Degree..."
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                    School / College Name *
                  </label>
                  <SearchableSelect
                    options={[...institutions, 'OTHER']}
                    value={indValues.institutionName}
                    onChange={(val) => setIndForm((prev) => ({ ...prev, institutionName: val }))}
                    error={indErrors.institutionName}
                  />
                </div>

                {indValues.institutionName === 'OTHER' && (
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                      Specify School / College Name *
                    </label>
                    <input
                      type="text"
                      value={indValues.otherInstitution}
                      onChange={(e) => setIndForm((prev) => ({ ...prev, otherInstitution: e.target.value }))}
                      placeholder="Type your institution name..."
                      className="w-full py-3.5 px-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)]"
                    />
                    {indErrors.otherInstitution && (
                      <p className="text-xs text-red-500 font-bold mt-1">{indErrors.otherInstitution}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                Contact Mobile Number *
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 flex items-center gap-1.5 pointer-events-none text-[var(--text-muted)] border-r border-[var(--border-color)] pr-2.5">
                  <Phone className="w-4 h-4 text-[var(--orange)]" />
                  <span className="text-xs font-bold text-[var(--text-primary)]">+91</span>
                </div>
                <input
                  type="tel"
                  required
                  disabled={!isRegistrationOpen}
                  value={indValues.contactNumber}
                  onChange={(e) => setIndForm((prev) => ({ ...prev, contactNumber: formatPhoneInput(e.target.value) }))}
                  placeholder="10-digit mobile number"
                  maxLength={12}
                  className={`w-full pl-20 pr-4 py-3.5 rounded-2xl bg-[var(--bg-primary)] border text-sm text-[var(--text-primary)] focus:outline-none ${
                    indErrors.contactNumber ? 'border-red-500' : 'border-[var(--border-color)] focus:border-[var(--orange)]'
                  }`}
                />
              </div>
              {indErrors.contactNumber && <p className="text-xs text-red-500 font-bold mt-1">{indErrors.contactNumber}</p>}
            </div>

            <div
              id="terms-checkbox-section"
              className={`pt-2 p-3 rounded-2xl transition-all duration-300 ${
                indErrors.agreeTerms
                  ? 'bg-red-500/10 border-2 border-red-500/50 shadow-sm'
                  : 'bg-transparent border border-transparent'
              }`}
            >
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!isRegistrationOpen}
                  checked={indValues.agreeTerms}
                  onChange={(e) => {
                    setIndForm((prev) => ({ ...prev, agreeTerms: e.target.checked }));
                    if (e.target.checked && indErrors.agreeTerms) {
                      setIndErrors((prev) => {
                        const updated = { ...prev };
                        delete updated.agreeTerms;
                        return updated;
                      });
                    }
                  }}
                  className="w-5 h-5 mt-0.5 text-[var(--orange)] rounded accent-[var(--orange)] cursor-pointer"
                />
                <span className="text-xs text-[var(--text-muted)] font-semibold leading-relaxed">
                  I hereby declare that I am physically fit to participate in the Anti-Drug Movement Marathon Run 2027. I agree to the event rules,{' '}
                  <Link
                    to="/terms"
                    className="text-[var(--orange)] underline font-bold hover:text-[var(--orange)]/80"
                    title="View Event Terms And Conditions"
                  >
                    Terms And Conditions
                  </Link>.
                </span>
              </label>
              {indErrors.agreeTerms && (
                <p className="text-xs text-red-500 font-bold mt-1.5 flex items-center gap-1.5">
                  <span>⚠️</span>
                  <span>{indErrors.agreeTerms}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={!isRegistrationOpen || indSubmitting}
              className="btn-primary w-full justify-center py-4 text-base shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Award className="w-5 h-5" />
              <span>{indSubmitting ? 'SUBMITTING REGISTRATION...' : 'SUBMIT MARATHON REGISTRATION'}</span>
            </button>

          </form>
        </div>
      )}

      {tab === 'BULK' && (
        <div className="glass-card p-8 sm:p-10 rounded-3xl border border-[var(--border-color)] shadow-2xl space-y-8">
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-[var(--border-color)]">
            <div>
              <h3 className="text-2xl font-extrabold font-heading text-[var(--text-primary)]">
                Student Details School/College
              </h3>
              <p className="text-xs text-[var(--text-muted)] font-medium">
                Upload student records via Excel (.xlsx, .xls) or CSV template.
              </p>
            </div>
            
            <button
              type="button"
              onClick={downloadSampleTemplate}
              className="btn-secondary py-2.5 px-5 text-xs text-decoration-none border-[var(--cyan)] text-[var(--cyan)]"
            >
              <Download className="w-4 h-4" />
              <span>DOWNLOAD SAMPLE TEMPLATE</span>
            </button>
          </div>

          {bulkStatus.success && (
            <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 font-extrabold text-xs flex items-center gap-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <span>{bulkStatus.message}</span>
            </div>
          )}

          {bulkStatus.error && (
            <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-500 font-extrabold text-xs">
              {bulkStatus.error}
            </div>
          )}

          <form onSubmit={handleBulkSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                  Contact Person Name *
                </label>
                <input
                  type="text"
                  required
                  value={bulkValues.contactPersonName}
                  onChange={(e) => setBulkForm((prev) => ({ ...prev, contactPersonName: e.target.value }))}
                  placeholder="e.g. Principal / Sports Director"
                  className="w-full py-3.5 px-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                  Contact Phone Number *
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 flex items-center gap-1.5 pointer-events-none text-[var(--text-muted)] border-r border-[var(--border-color)] pr-2.5">
                    <Phone className="w-4 h-4 text-[var(--cyan)]" />
                    <span className="text-xs font-bold text-[var(--text-primary)]">+91</span>
                  </div>
                  <input
                    type="tel"
                    required
                    value={bulkValues.phone}
                    onChange={(e) => setBulkForm((prev) => ({ ...prev, phone: formatPhoneInput(e.target.value) }))}
                    placeholder="10-digit mobile number"
                    maxLength={12}
                    className="w-full pl-20 pr-4 py-3.5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                  Institution Type *
                </label>
                <select
                  value={bulkValues.institutionType}
                  onChange={(e) => setBulkForm((prev) => ({ ...prev, institutionType: e.target.value }))}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
                >
                  <option value="SCHOOL">SCHOOL</option>
                  <option value="COLLEGE">COLLEGE</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                  School / College Name in Adoni *
                </label>
                <SearchableSelect
                  options={[...institutions, 'OTHER']}
                  value={bulkValues.institutionName}
                  onChange={(val) => setBulkForm((prev) => ({ ...prev, institutionName: val }))}
                  placeholder="Search and select School / College..."
                  accentColor="cyan"
                />
              </div>
            </div>

            {bulkValues.institutionName === 'OTHER' && (
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
                  Specify School / College Name *
                </label>
                <input
                  type="text"
                  required
                  value={bulkValues.otherInstitution || ''}
                  onChange={(e) => setBulkForm((prev) => ({ ...prev, otherInstitution: e.target.value }))}
                  placeholder="Type your school or college name here..."
                  className="w-full py-3.5 px-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
                />
              </div>
            )}

            {bulkFile ? (
              <div className="p-6 rounded-3xl bg-[var(--bg-primary)] border-2 border-[var(--cyan)] shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--cyan)]/15 text-[var(--cyan)] flex items-center justify-center flex-shrink-0">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--text-primary)]">
                      {bulkFile.name}
                    </h4>
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-2 mt-0.5">
                      <span>{(bulkFile.size / 1024).toFixed(1)} KB</span>
                      <span>•</span>
                      <span className="text-emerald-500 font-bold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Sheet attached & ready to submit
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="btn-secondary py-2 px-4 text-xs cursor-pointer border-[var(--cyan)] text-[var(--cyan)] hover:bg-[var(--cyan)]/10">
                    <span>CHANGE FILE</span>
                    <input
                      type="file"
                      accept=".csv, .xls, .xlsx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setBulkFile(null);
                      setParsedData(null);
                    }}
                    className="p-2 rounded-xl text-red-500 hover:bg-red-500/10 transition-colors text-xs font-bold"
                    title="Remove File"
                  >
                    REMOVE
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-3xl border-2 border-dashed border-[var(--cyan)]/40 bg-[var(--bg-primary)] text-center space-y-4 relative hover:border-[var(--cyan)] transition-colors">
                <Upload className="w-10 h-10 text-[var(--cyan)] mx-auto animate-bounce" />
                <div>
                  <h4 className="text-sm font-extrabold text-[var(--text-primary)] font-heading">
                    UPLOAD SPREADSHEET FILE (.xlsx, .xls, .csv) *
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Drag and drop file here or click to browse from device
                  </p>
                </div>
                <input
                  type="file"
                  accept=".csv, .xls, .xlsx"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            )}

            {bulkParsing && (
              <p className="text-center text-xs font-bold text-[var(--cyan)] animate-pulse">
                Parsing spreadsheet and validating student rows...
              </p>
            )}

            {parsedData && (
              <div className="space-y-4 pt-4 border-t border-[var(--border-color)] animate-in fade-in">
                
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)]">
                    <span className="text-xs font-bold text-[var(--text-muted)] block">TOTAL ROWS</span>
                    <span className="text-xl font-black text-[var(--text-primary)]">{parsedData.totalRows}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30">
                    <span className="text-xs font-bold text-emerald-500 block">VALID ROWS</span>
                    <span className="text-xl font-black text-emerald-500">{parsedData.validRows}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/30">
                    <span className="text-xs font-bold text-red-500 block">INVALID ROWS</span>
                    <span className="text-xl font-black text-red-500">{parsedData.invalidRows}</span>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[var(--border-color)] max-h-64 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-extrabold uppercase sticky top-0">
                      <tr>
                        <th className="p-3">#</th>
                        <th className="p-3">Full Name</th>
                        <th className="p-3">Phone</th>
                        <th className="p-3">T-Shirt Size</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-color)]/30 text-[var(--text-primary)]">
                      {parsedData.preview.map((row, idx) => (
                        <tr key={idx} className={row.isValid ? '' : 'bg-red-500/10'}>
                          <td className="p-3 font-bold">{row.rowNumber}</td>
                          <td className="p-3 font-semibold">{row.fullName || '—'}</td>
                          <td className="p-3">{row.phone || '—'}</td>
                          <td className="p-3 font-bold text-[var(--orange)]">{row.tShirtSize}</td>
                          <td className="p-3">
                            {row.isValid ? (
                              <span className="text-emerald-500 font-extrabold flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> VALID
                              </span>
                            ) : (
                              <span className="text-red-500 font-extrabold flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" /> {row.error}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>
            )}

            <button
              type="submit"
              disabled={bulkSubmitting || !isRegistrationOpen}
              className="btn-primary w-full justify-center py-4 text-base bg-gradient-to-r from-[var(--cyan)] to-blue-600 text-white shadow-2xl hover:scale-[1.01] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Building className="w-5 h-5" />
              <span>
                {bulkSubmitting
                  ? 'SUBMITTING REGISTRATION & UPLOADING SHEET...'
                  : parsedData?.validRows
                  ? `SUBMIT ${parsedData.validRows} STUDENT REGISTRATIONS`
                  : 'SUBMIT SCHOOL / COLLEGE REGISTRATION'}
              </span>
            </button>

          </form>

        </div>
      )}

      <div className="pt-10 border-t border-[var(--border-color)]">
        <MarathonRouteMap />
      </div>

      {receiptData && (
        <EntryPassModal
          data={receiptData}
          eventConfig={eventConfig}
          onClose={() => setReceiptData(null)}
        />
      )}

    </div>
  );
};
