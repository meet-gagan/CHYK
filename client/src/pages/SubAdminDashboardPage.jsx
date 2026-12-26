import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Landmark,
  Award,
  Folder,
  MessageSquareQuote,
  MessageSquare,
  Users,
  ShieldCheck,
  LogOut,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SUB_ADMIN_MODULES } from '../utils/subAdminPermissions';
import { SevaBookingsManager } from './admin/SevaBookingsManager';
import { RegistrationsManager } from './admin/RegistrationsManager';
import { GalleryManager } from './admin/GalleryManager';
import { StoryBoardManager } from './admin/StoryBoardManager';
import { LetsConnectManager } from './admin/LetsConnectManager';
import { CommitteeMembersManager } from './admin/CommitteeMembersManager';

const MODULE_ICONS = {
  bookings: Landmark,
  registrations: Award,
  gallery: Folder,
  story_board: MessageSquareQuote,
  lets_connect: MessageSquare,
  committee_members: Users,
};

export const SubAdminDashboardPage = ({ defaultTab }) => {
  const navigate = useNavigate();
  const { subAdminUser, isSubAdminAuthenticated, logoutSubAdmin, refreshSubAdmin } = useAuth();

  useEffect(() => {
    if (!isSubAdminAuthenticated) {
      navigate('/subadmin/login', { replace: true });
      return;
    }
    refreshSubAdmin();
    const handleFocus = () => refreshSubAdmin();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [isSubAdminAuthenticated, navigate, refreshSubAdmin]);

  const permittedModules = useMemo(() => {
    const perms = Array.isArray(subAdminUser?.permissions) ? subAdminUser.permissions : [];
    return SUB_ADMIN_MODULES.filter((mod) => perms.includes(mod.id));
  }, [subAdminUser]);

  const activeTab = useMemo(() => {
    if (defaultTab && permittedModules.some((m) => m.id === defaultTab)) {
      return defaultTab;
    }
    return permittedModules[0]?.id || null;
  }, [defaultTab, permittedModules]);

  const handleSelectModule = (mod) => {
    navigate(mod.path);
  };

  const handleLogout = () => {
    logoutSubAdmin();
    navigate('/subadmin/login', { replace: true });
  };

  if (!isSubAdminAuthenticated || !subAdminUser) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-in fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[var(--border-color)]">
        <div>
          <span className="px-3 py-1 rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)] font-extrabold text-xs tracking-wider uppercase inline-block mb-2">
            IAM SUB-ADMIN PORTAL
          </span>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-[var(--text-primary)]">
            {subAdminUser.roleName || 'Sub-Admin Workspace'}
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Signed in with role-restricted permissions for{' '}
            {permittedModules.map((m) => m.label).join(', ') || 'assigned modules'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-left">
            <div className="w-8 h-8 rounded-full bg-[var(--cyan)] text-white flex items-center justify-center font-black text-xs shadow-sm">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[var(--text-primary)] truncate max-w-[180px]">
                {subAdminUser.roleName || 'Sub-Admin'}
              </p>
              <span className="text-[10px] font-mono font-bold text-[var(--cyan)] block truncate max-w-[200px]">
                {subAdminUser.email}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="btn-secondary text-xs py-2.5 px-5 border-red-500/30 text-red-500 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>SIGN OUT</span>
          </button>
        </div>
      </div>

      {permittedModules.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[var(--bg-secondary)] border border-amber-500/30 text-center space-y-3 max-w-lg mx-auto">
          <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
          <h2 className="text-lg font-black font-heading text-[var(--text-primary)]">
            No Modules Assigned
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            No permissions are currently assigned to your sub-admin account. Please ask the Super Administrator to enable your access on the Roles page.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
            {permittedModules.map((mod) => {
              const IconComp = MODULE_ICONS[mod.id] || ShieldCheck;
              const isActive = activeTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModule(mod)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'bg-[var(--cyan)] text-white shadow-lg'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-primary)]'
                  }`}
                >
                  <IconComp className="w-4 h-4" />
                  <span>{mod.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'bookings' && <SevaBookingsManager />}
          {activeTab === 'registrations' && <RegistrationsManager />}
          {activeTab === 'gallery' && <GalleryManager />}
          {activeTab === 'story_board' && <StoryBoardManager />}
          {activeTab === 'lets_connect' && <LetsConnectManager />}
          {activeTab === 'committee_members' && <CommitteeMembersManager />}
        </>
      )}
    </div>
  );
};

export default SubAdminDashboardPage;
