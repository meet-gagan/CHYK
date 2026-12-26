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
import { adminSubAdminService } from '../services/adminApi';
import {
  SUB_ADMIN_MODULES,
  ALL_SUB_ADMIN_PERMISSION_IDS,
  getSubAdminModuleById,
} from '../utils/subAdminPermissions';

export const RolesPage = () => {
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
      const res = await adminSubAdminService.getAll();
      if (res.data?.success) {
        setSubAdmins(res.data.data || []);
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to load sub-admins.');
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
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permId)
        ? prev.permissions.filter((p) => p !== permId)
        : [...prev.permissions, permId],
    }));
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
      showToast('error', 'Please select at least one role permission.');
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
        const res = await adminSubAdminService.update(editingId, payload);
        if (res.data?.success) {
          showToast('success', res.data.message || 'Sub-admin updated successfully.');
          resetForm();
          loadSubAdmins();
        }
      } else {
        const res = await adminSubAdminService.create(payload);
        if (res.data?.success) {
          showToast('success', res.data.message || 'Sub-admin created successfully.');
          resetForm();
          loadSubAdmins();
        }
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save sub-admin.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      const res = await adminSubAdminService.toggle(item._id);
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
      const res = await adminSubAdminService.remove(deleteTarget._id);
      if (res.data?.success) {
        showToast('success', res.data.message || 'Sub-admin deleted permanently.');
        if (editingId === deleteTarget._id) resetForm();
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
          <div className="flex items-center gap-2 text-[#00B4D8] mb-1">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-widest font-heading">
              IAM &amp; ACCESS CONTROL
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-heading text-white">
            Roles &amp; Sub-Admin Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Create sub-admin logins and assign access permissions to specific management pages. Sub-admins log in at{' '}
            <span className="font-mono font-bold text-[#00B4D8]">/subadmin/login</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSubAdmins}
          disabled={loading}
          className="btn-secondary text-xs py-2.5 px-4 self-start md:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#00B4D8]' : ''}`} />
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
        <div className="p-5 rounded-3xl bg-[#1C2541] border border-white/10 shadow-lg">
          <span className="text-[11px] font-extrabold text-[#00B4D8] uppercase tracking-wider block">
            TOTAL SUB-ADMINS
          </span>
          <p className="text-3xl font-black text-white font-heading mt-1">{subAdmins.length}</p>
        </div>
        <div className="p-5 rounded-3xl bg-[#1C2541] border border-emerald-500/30 shadow-lg">
          <span className="text-[11px] font-extrabold text-emerald-400 uppercase tracking-wider block">
            ACTIVE LOGINS
          </span>
          <p className="text-3xl font-black text-white font-heading mt-1">{activeCount}</p>
        </div>
        <div className="p-5 rounded-3xl bg-[#1C2541] border border-white/10 shadow-lg">
          <span className="text-[11px] font-extrabold text-[#FF7B00] uppercase tracking-wider block">
            CONTROLLABLE MODULES
          </span>
          <p className="text-3xl font-black text-white font-heading mt-1">
            {SUB_ADMIN_MODULES.length}
          </p>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#00B4D8]/15 text-[#00B4D8] flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black font-heading text-white">
                {editingId ? 'Edit Sub-Admin Role & Permissions' : 'Create Sub-Admin Login & Role'}
              </h3>
              <p className="text-xs text-slate-400">
                Enter login credentials and select what this sub-admin can manage.
              </p>
            </div>
          </div>

          {editingId && (
            <button type="button" onClick={resetForm} className="btn-secondary text-xs py-2 px-3.5">
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1.5">
                Sub-Admin Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#00B4D8] absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="subadmin@chinmayamission.org"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#0B132B] border border-white/10 text-sm text-white focus:outline-none focus:border-[#00B4D8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1.5">
                {editingId ? 'New Password (Optional)' : 'Password *'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#FF7B00] absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required={!editingId}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={editingId ? 'Leave blank to keep existing' : 'Minimum 6 characters'}
                  className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[#0B132B] border border-white/10 text-sm text-white focus:outline-none focus:border-[#00B4D8]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1.5">
                Role Title (Optional)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={form.roleName}
                  onChange={(e) => setForm({ ...form, roleName: e.target.value })}
                  placeholder="e.g. Story Board Moderator"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#0B132B] border border-white/10 text-sm text-white focus:outline-none focus:border-[#00B4D8]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-white block">
                  Select Role Permissions *
                </span>
                <span className="text-[11px] text-slate-400">
                  Choose one or more modules this sub-admin can access and manage.
                </span>
              </div>

              <button
                type="button"
                onClick={toggleSelectAll}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-2 cursor-pointer ${
                  allSelected
                    ? 'bg-[#00B4D8] text-white border-[#00B4D8] shadow-md'
                    : 'bg-[#243054] text-white border-white/10 hover:border-[#00B4D8]'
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
                        ? 'bg-[#00B4D8]/15 border-[#00B4D8]'
                        : 'bg-[#243054]/50 border-white/10 hover:border-[#00B4D8]/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePermission(mod.id)}
                      className="mt-0.5 w-4 h-4 accent-[#00B4D8] cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-white leading-tight">
                        {mod.label}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                        {mod.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
            <label className="flex items-center gap-2.5 text-xs font-bold text-white cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 accent-emerald-500 cursor-pointer"
              />
              <span>Account Active</span>
            </label>

            <button type="submit" disabled={saving} className="btn-primary py-3 px-6 text-xs font-black">
              {saving ? 'Saving...' : editingId ? 'Update Sub-Admin Role' : 'Save & Create Sub-Admin'}
            </button>
          </div>
        </form>
      </div>

      <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#00B4D8]" />
            <h3 className="text-lg font-black font-heading text-white">
              Created Sub-Admins &amp; Assigned Roles
            </h3>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search email or permission..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0B132B] border border-white/10 text-xs text-white focus:outline-none focus:border-[#00B4D8]"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">
            Loading sub-admin accounts...
          </div>
        ) : filteredSubAdmins.length === 0 ? (
          <div className="py-12 text-center space-y-2 border border-dashed border-white/10 rounded-2xl">
            <p className="text-sm font-bold text-white">
              {subAdmins.length === 0 ? 'No Sub-Admins Created Yet' : 'No Matching Sub-Admins'}
            </p>
            <p className="text-xs text-slate-400">
              {subAdmins.length === 0
                ? 'Use the form above to create a sub-admin login and assign permissions.'
                : 'Try adjusting your search query.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-[#243054] text-slate-300 uppercase text-[10px] font-black tracking-wider">
                <tr>
                  <th className="p-3.5 rounded-l-xl">Sub-Admin Login</th>
                  <th className="p-3.5">Role Label</th>
                  <th className="p-3.5">Granted Permissions</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredSubAdmins.map((sa) => {
                  const hasAll = sa.permissions?.length === ALL_SUB_ADMIN_PERMISSION_IDS.length;
                  return (
                    <tr key={sa._id} className="hover:bg-[#243054]/40 transition-colors">
                      <td className="p-3.5">
                        <p className="font-bold text-white font-mono">{sa.email}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Created {sa.createdAt ? new Date(sa.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                        </p>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-lg bg-[#243054] border border-white/10 font-bold text-white">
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
                                className="px-2 py-0.5 rounded-full bg-[#00B4D8]/15 text-[#00B4D8] border border-[#00B4D8]/30 font-bold text-[10px]"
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
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#00B4D8]/10 hover:bg-[#00B4D8]/20 text-[#00B4D8] border border-[#00B4D8]/30 font-bold cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(sa)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#243054] text-white border border-white/10 font-bold cursor-pointer"
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{sa.isActive !== false ? 'Disable' : 'Enable'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(sa)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-bold cursor-pointer"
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
          <div className="w-full max-w-md bg-[#1C2541] border-2 border-red-500/40 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h4 className="text-lg font-black font-heading text-red-400">
              Delete Sub-Admin Account?
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to permanently remove{' '}
              <span className="font-mono font-bold text-white">{deleteTarget.email}</span>?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="btn-secondary text-xs py-2 px-4">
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
