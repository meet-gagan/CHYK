import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Pencil,
  Trash2,
  Power,
  Search,
  Check,
  X,
  Users,
  KeyRound,
} from 'lucide-react';
import { subAdminService } from '../../services/api';
import {
  SUB_ADMIN_MODULES,
  ALL_SUB_ADMIN_PERMISSION_IDS,
  getSubAdminModuleById,
} from '../../utils/subAdminPermissions';

export const RolesManager = () => {
  const [subAdmins, setSubAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    email: '',
    password: '',
    roleName: '',
    permissions: [],
    isActive: true,
  });

  const showToast = useCallback((type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 5000);
  }, []);

  const loadSubAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const res = await subAdminService.getAll();
      if (res.data?.success) {
        setSubAdmins(res.data.data || []);
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to load roles and sub-admins.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSubAdmins();
  }, [loadSubAdmins]);

  const resetForm = () => {
    setEditingId(null);
    setShowPassword(false);
    setForm({
      email: '',
      password: '',
      roleName: '',
      permissions: [],
      isActive: true,
    });
  };

  const allSelected =
    form.permissions.length === ALL_SUB_ADMIN_PERMISSION_IDS.length &&
    ALL_SUB_ADMIN_PERMISSION_IDS.every((id) => form.permissions.includes(id));

  const toggleSelectAll = () => {
    setForm((prev) => ({
      ...prev,
      permissions: allSelected ? [] : [...ALL_SUB_ADMIN_PERMISSION_IDS],
    }));
  };

  const togglePermission = (permId) => {
    setForm((prev) => {
      const exists = prev.permissions.includes(permId);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== permId)
          : [...prev.permissions, permId],
      };
    });
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setShowPassword(false);
    setForm({
      email: item.email || '',
      password: '',
      roleName: item.roleName === 'Sub-Admin' ? '' : item.roleName || '',
      permissions: Array.isArray(item.permissions) ? item.permissions : [],
      isActive: item.isActive !== false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = form.email.trim().toLowerCase();
    if (!cleanEmail) {
      showToast('error', 'Email address is required.');
      return;
    }
    if (!editingId && (!form.password || form.password.length < 6)) {
      showToast('error', 'Password must be at least 6 characters long.');
      return;
    }
    if (editingId && form.password && form.password.length < 6) {
      showToast('error', 'New password must be at least 6 characters long.');
      return;
    }
    if (form.permissions.length === 0) {
      showToast('error', 'Please select at least one permission role for this sub-admin.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        email: cleanEmail,
        roleName: form.roleName.trim() || 'Sub-Admin',
        permissions: form.permissions,
        isActive: form.isActive,
      };
      if (form.password) {
        payload.password = form.password;
      }

      if (editingId) {
        const res = await subAdminService.update(editingId, payload);
        if (res.data?.success) {
          showToast('success', res.data.message || 'Sub-admin updated successfully.');
          resetForm();
          loadSubAdmins();
        }
      } else {
        const res = await subAdminService.create(payload);
        if (res.data?.success) {
          showToast('success', res.data.message || 'Sub-admin created successfully.');
          resetForm();
          loadSubAdmins();
        }
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save sub-admin role.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      const res = await subAdminService.toggle(item._id);
      if (res.data?.success) {
        showToast('success', res.data.message || 'Status updated.');
        setSubAdmins((prev) =>
          prev.map((sa) => (sa._id === item._id ? res.data.data : sa))
        );
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to change status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await subAdminService.remove(deleteTarget._id);
      if (res.data?.success) {
        showToast('success', res.data.message || 'Sub-admin deleted permanently.');
        if (editingId === deleteTarget._id) {
          resetForm();
        }
        setDeleteTarget(null);
        loadSubAdmins();
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete sub-admin.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredSubAdmins = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return subAdmins;
    return subAdmins.filter((sa) => {
      const permLabels = (sa.permissions || [])
        .map((id) => getSubAdminModuleById(id)?.label || id)
        .join(' ')
        .toLowerCase();
      return (
        (sa.email || '').toLowerCase().includes(q) ||
        (sa.roleName || '').toLowerCase().includes(q) ||
        permLabels.includes(q)
      );
    });
  }, [subAdmins, searchTerm]);

  const activeCount = subAdmins.filter((sa) => sa.isActive !== false).length;

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[var(--cyan)] mb-1">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-widest font-heading">
              IAM &amp; ACCESS CONTROL
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-heading text-[var(--text-primary)]">
            Roles &amp; Sub-Admin Management
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Create sub-admin logins and grant access permissions to specific management pages. Sub-admins sign in at{' '}
            <span className="font-mono font-bold text-[var(--cyan)]">/subadmin/login</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSubAdmins}
          disabled={loading}
          className="btn-secondary text-xs py-2.5 px-4 self-start md:self-auto flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            feedback.type === 'error'
              ? 'bg-red-500/15 border-red-500/30 text-red-400'
              : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-lg">
          <span className="text-[11px] font-extrabold text-[var(--cyan)] uppercase tracking-wider block">
            TOTAL SUB-ADMINS
          </span>
          <p className="text-3xl font-black text-[var(--text-primary)] font-heading mt-1">
            {subAdmins.length}
          </p>
        </div>
        <div className="p-5 rounded-3xl bg-[var(--bg-secondary)] border border-emerald-500/30 shadow-lg">
          <span className="text-[11px] font-extrabold text-emerald-400 uppercase tracking-wider block">
            ACTIVE LOGINS
          </span>
          <p className="text-3xl font-black text-[var(--text-primary)] font-heading mt-1">
            {activeCount}
          </p>
        </div>
        <div className="p-5 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-lg">
          <span className="text-[11px] font-extrabold text-[var(--orange)] uppercase tracking-wider block">
            CONTROLLABLE MODULES
          </span>
          <p className="text-3xl font-black text-[var(--text-primary)] font-heading mt-1">
            {SUB_ADMIN_MODULES.length}
          </p>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--cyan)]/15 text-[var(--cyan)] flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black font-heading text-[var(--text-primary)]">
                {editingId ? 'Edit Sub-Admin Role & Permissions' : 'Create Sub-Admin Login & Role'}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Enter login credentials and select the pages this sub-admin can view and manage.
              </p>
            </div>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="btn-secondary text-xs py-2 px-3.5"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1.5">
                Sub-Admin Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--cyan)] absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="subadmin@chinmayamission.org"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1.5">
                {editingId ? 'New Password (Optional)' : 'Password *'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--orange)] absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required={!editingId}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={editingId ? 'Leave blank to keep existing' : 'Minimum 6 characters'}
                  className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-3 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1.5">
                Role Title (Optional)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={form.roleName}
                  onChange={(e) => setForm({ ...form, roleName: e.target.value })}
                  placeholder="e.g. Story Board Moderator"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)] block">
                  Select Role Permissions *
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Choose one or more modules this sub-admin can access and manage.
                </span>
              </div>

              <button
                type="button"
                onClick={toggleSelectAll}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-2 cursor-pointer ${
                  allSelected
                    ? 'bg-[var(--cyan)] text-white border-[var(--cyan)] shadow-md'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-[var(--cyan)]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{allSelected ? 'Deselect All' : 'Select All'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SUB_ADMIN_MODULES.map((mod) => {
                const checked = form.permissions.includes(mod.id);
                return (
                  <label
                    key={mod.id}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                      checked
                        ? 'bg-[var(--cyan)]/10 border-[var(--cyan)] shadow-sm'
                        : 'bg-[var(--bg-tertiary)]/50 border-[var(--border-color)] hover:border-[var(--cyan)]/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePermission(mod.id)}
                      className="mt-0.5 w-4 h-4 accent-[var(--cyan)] cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[var(--text-primary)] leading-tight">
                        {mod.label}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-relaxed">
                        {mod.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border-color)]">
            <label className="flex items-center gap-2.5 text-xs font-bold text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 accent-emerald-500 cursor-pointer"
              />
              <span>Account Active (Sub-admin can sign in immediately)</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="btn-primary py-3 px-6 text-xs font-black tracking-wide"
            >
              {saving
                ? 'Saving...'
                : editingId
                ? 'Update Sub-Admin Role'
                : 'Save & Create Sub-Admin'}
            </button>
          </div>
        </form>
      </div>

      <div className="p-6 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[var(--cyan)]" />
            <h3 className="text-lg font-black font-heading text-[var(--text-primary)]">
              Created Sub-Admins &amp; Assigned Roles
            </h3>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search email or permission..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs font-bold text-[var(--text-muted)]">
            Loading sub-admin accounts...
          </div>
        ) : filteredSubAdmins.length === 0 ? (
          <div className="py-12 text-center space-y-2 border border-dashed border-[var(--border-color)] rounded-2xl">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              {subAdmins.length === 0 ? 'No Sub-Admins Created Yet' : 'No Matching Sub-Admins'}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {subAdmins.length === 0
                ? 'Use the form above to create a sub-admin login and assign permissions.'
                : 'Try adjusting your search query.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-[var(--bg-tertiary)] text-[var(--text-muted)] uppercase text-[10px] font-black tracking-wider">
                <tr>
                  <th className="p-3.5 rounded-l-xl">Sub-Admin Login</th>
                  <th className="p-3.5">Role Label</th>
                  <th className="p-3.5">Granted Permissions</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {filteredSubAdmins.map((sa) => {
                  const hasAll = sa.permissions?.length === ALL_SUB_ADMIN_PERMISSION_IDS.length;
                  return (
                    <tr key={sa._id} className="hover:bg-[var(--bg-tertiary)]/30 transition-colors">
                      <td className="p-3.5">
                        <p className="font-bold text-[var(--text-primary)] font-mono">{sa.email}</p>
                        <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                          Created {sa.createdAt ? new Date(sa.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                        </p>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] font-bold text-[var(--text-primary)]">
                          {sa.roleName || 'Sub-Admin'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {hasAll && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-extrabold text-[10px]">
                              ALL MODULES
                            </span>
                          )}
                          {(sa.permissions || []).map((permId) => {
                            const mod = getSubAdminModuleById(permId);
                            return (
                              <span
                                key={permId}
                                className="px-2 py-0.5 rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)] border border-[var(--cyan)]/30 font-bold text-[10px]"
                              >
                                {mod ? mod.label : permId}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                            sa.isActive !== false
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'bg-red-500/15 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {sa.isActive !== false ? 'ACTIVE' : 'DISABLED'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(sa)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--cyan)]/10 hover:bg-[var(--cyan)]/20 text-[var(--cyan)] border border-[var(--cyan)]/30 font-bold cursor-pointer"
                            title="Edit Role & Permissions"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(sa)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-color)] font-bold cursor-pointer"
                            title={sa.isActive !== false ? 'Disable Access' : 'Enable Access'}
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{sa.isActive !== false ? 'Disable' : 'Enable'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(sa)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-bold cursor-pointer"
                            title="Delete Sub-Admin"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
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

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-[var(--bg-secondary)] border-2 border-red-500/40 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h4 className="text-lg font-black font-heading text-red-400">
              Delete Sub-Admin Account?
            </h4>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Are you sure you want to permanently remove{' '}
              <span className="font-mono font-bold text-[var(--text-primary)]">
                {deleteTarget.email}
              </span>
              ? They will immediately lose all access to the Sub-Admin portal.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn-secondary text-xs py-2 px-4"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesManager;
