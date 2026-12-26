import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  Shield,
  ShieldCheck,
  LayoutDashboard,
  Users,
  UserCheck,
  Award,
  Landmark,
  Calendar,
  Image as ImageIcon,
  Layout,
  Settings,
  MessageSquare,
  MessageSquareQuote,
  KeyRound,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  Globe,
  Folder,
  HelpCircle,
  Scale,
} from 'lucide-react';
import { SUB_ADMIN_MODULES } from '../utils/subAdminPermissions';

const SUB_ADMIN_ICONS = {
  bookings: Landmark,
  registrations: Award,
  gallery: Folder,
  story_board: MessageSquareQuote,
  lets_connect: MessageSquare,
  committee_members: Users,
};

export const AdminLayout = ({ children, isSubAdminMode = false }) => {
  const { adminUser, subAdminUser, logout, logoutSubAdmin } = useAdminAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const inSubAdminPortal = isSubAdminMode || location.pathname.startsWith('/subadmin');
  const activeActor = inSubAdminPortal ? subAdminUser : adminUser;

  const handleLogout = () => {
    if (inSubAdminPortal) {
      logoutSubAdmin();
      navigate('/subadmin/login');
    } else {
      logout();
      navigate('/login');
    }
  };

  const navSections = inSubAdminPortal
    ? [
        {
          title: 'PERMITTED MODULES',
          items: SUB_ADMIN_MODULES.filter((mod) =>
            Array.isArray(subAdminUser?.permissions) && subAdminUser.permissions.includes(mod.id)
          ).map((mod) => ({
            name: mod.label,
            path: mod.path,
            icon: SUB_ADMIN_ICONS[mod.id] || ShieldCheck,
          })),
        },
      ]
    : [
        {
          title: 'OVERVIEW & USERS',
          items: [
            { name: 'Dashboard Stats', path: '/dashboard', icon: LayoutDashboard },
            { name: 'Roles', path: '/roles', icon: ShieldCheck },
            { name: 'User Management', path: '/users', icon: Users },
            { name: 'Admin Profile', path: '/profile', icon: UserCheck },
          ],
        },
        {
          title: 'EVENT & REGISTRATIONS',
          items: [
            { name: 'Bookings', path: '/bookings', icon: Landmark },
            { name: 'Story Board', path: '/story-board', icon: MessageSquareQuote },
            { name: 'Registrations', path: '/registrations', icon: Award },
            { name: 'Event Control', path: '/event-config', icon: Calendar },
          ],
        },
        {
          title: 'CONTENT MANAGEMENT (CMS)',
          items: [
            { name: 'Gallery Management', path: '/gallery', icon: Folder },
            { name: 'Update Content', path: '/update-content', icon: Globe },
            { name: 'Committee Members', path: '/committee-members', icon: Users },
            { name: 'Images & Media', path: '/images', icon: ImageIcon },
            { name: 'Home Page CMS', path: '/home-cms', icon: Layout },
            { name: 'About Page CMS', path: '/about-cms', icon: Settings },
            { name: 'Activities CMS', path: '/activities-cms', icon: Sparkles },
            { name: 'General Enquiry', path: '/general-enquiry', icon: HelpCircle },
            { name: "Let's Connect", path: '/lets-connect', icon: MessageSquare },
            { name: 'T&C and PP', path: '/terms-privacy', icon: Scale },
            { name: 'Footer CMS', path: '/footer-cms', icon: Settings },
          ],
        },
        {
          title: 'SECURITY',
          items: [
            { name: 'Change Password', path: '/change-password', icon: KeyRound },
          ],
        },
      ];

  return (
    <div className="min-h-screen bg-[#0B132B] flex flex-col">
      <header className="sticky top-0 z-40 bg-[#1C2541]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-2 rounded-xl bg-[#243054] text-white lg:hidden hover:bg-[#00B4D8]/20 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00B4D8] to-blue-600 text-white flex items-center justify-center font-black shadow-md shadow-[#00B4D8]/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-wider text-[#00B4D8] uppercase">
                  {inSubAdminPortal ? 'IAM SUB-ADMIN PORTAL' : 'ADMIN CONTROL PANEL'}
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-extrabold text-[10px]">
                  LIVE SYSTEM
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-extrabold font-heading text-white truncate max-w-[200px] sm:max-w-none">
                CHINMAYA MISSION, ADONI
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#243054]/70 border border-white/10">
            <div className="w-7 h-7 rounded-lg bg-[#00B4D8] text-white flex items-center justify-center font-black text-xs">
              {activeActor?.fullName ? activeActor.fullName.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-white leading-tight">
                {activeActor?.fullName || (inSubAdminPortal ? 'Sub-Admin' : 'Administrator')}
              </p>
              <p className="text-[10px] text-[#00B4D8] font-mono leading-tight">
                {activeActor?.email || activeActor?.phone || 'admin'}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 text-xs font-bold transition-colors shadow-sm"
            title="Log out of Administrator Session"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="hidden lg:flex flex-col w-64 xl:w-72 bg-[#1C2541]/70 border-r border-white/10 py-6 px-4 space-y-6 overflow-y-auto shrink-0">
          <div className="p-3.5 rounded-2xl bg-[#243054]/80 border border-white/10 space-y-1">
            <span className="text-[10px] font-extrabold text-[#94A3B8] uppercase tracking-wider block">
              AUTHENTICATED AS
            </span>
            <p className="text-xs font-black text-white truncate">
              {activeActor?.fullName || (inSubAdminPortal ? 'Sub-Admin' : 'Chinmaya Administrator')}
            </p>
            <span className="inline-block px-2 py-0.5 rounded-md bg-[#00B4D8]/20 text-[#00B4D8] text-[10px] font-bold">
              ROLE: {inSubAdminPortal ? (activeActor?.roleName || 'SUB-ADMIN').toUpperCase() : 'ADMIN'}
            </span>
          </div>

          <nav className="space-y-6">
            {navSections.map((section) => (
              <div key={section.title} className="space-y-1">
                <span className="text-[10px] font-extrabold text-[#64748B] tracking-wider uppercase px-3 block mb-1.5">
                  {section.title}
                </span>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const IconComp = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                          `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                            isActive
                              ? 'bg-gradient-to-r from-[#00B4D8] to-[#0077B6] text-white shadow-md shadow-[#00B4D8]/20 font-extrabold'
                              : 'text-[#94A3B8] hover:text-white hover:bg-[#243054]/60'
                          }`
                        }
                      >
                        <div className="flex items-center gap-3">
                          <IconComp className="w-4 h-4 shrink-0" />
                          <span>{item.name}</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="pt-4 border-t border-white/10 text-center">
            <p className="text-[11px] text-[#64748B]">
              Chinmaya Mission, Adoni © 2026
            </p>
          </div>
        </aside>

        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <aside className="relative flex-1 flex flex-col max-w-xs w-full bg-[#1C2541] border-r border-white/10 p-5 space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#00B4D8]" />
                  <span className="font-heading font-black text-sm text-white">ADMIN MENU</span>
                </div>
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1.5 rounded-lg bg-[#243054] text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[#243054] border border-white/10">
                <p className="text-xs font-bold text-white truncate">{activeActor?.fullName}</p>
                <p className="text-[10px] text-[#00B4D8] font-mono">{activeActor?.email || activeActor?.phone}</p>
              </div>

              <nav className="space-y-5">
                {navSections.map((section) => (
                  <div key={section.title} className="space-y-1">
                    <span className="text-[10px] font-extrabold text-[#64748B] tracking-wider uppercase px-2 block mb-1">
                      {section.title}
                    </span>
                    <div className="space-y-1">
                      {section.items.map((item) => {
                        const IconComp = item.icon;
                        return (
                          <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setMobileSidebarOpen(false)}
                            className={({ isActive }) =>
                              `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                                isActive
                                  ? 'bg-[#00B4D8] text-white'
                                  : 'text-[#94A3B8] hover:text-white hover:bg-[#243054]'
                              }`
                            }
                          >
                            <IconComp className="w-4 h-4" />
                            <span>{item.name}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </nav>

              <div className="pt-3 border-t border-white/10">
                <button
                  onClick={() => {
                    setMobileSidebarOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500/15 text-red-400 text-xs font-bold"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
