export const SUB_ADMIN_MODULES = [
  {
    id: 'bookings',
    label: 'Bookings',
    description: 'View, confirm and delete Seva bookings & donations',
    path: '/subadmin/bookings',
    adminPath: '/bookings',
  },
  {
    id: 'registrations',
    label: 'Registrations',
    description: 'View, edit, delete & export Marathon registrations and batches',
    path: '/subadmin/registrations',
    adminPath: '/registrations',
  },
  {
    id: 'gallery',
    label: 'Gallery Management',
    description: 'Create, edit, publish folders and manage gallery media',
    path: '/subadmin/gallery',
    adminPath: '/gallery',
  },
  {
    id: 'story_board',
    label: 'Story Board',
    description: 'View details and create, edit, approve or delete thoughts',
    path: '/subadmin/story-board',
    adminPath: '/story-board',
  },
  {
    id: 'lets_connect',
    label: "Let's Connect",
    description: "View, update status and delete Let's Connect messages",
    path: '/subadmin/lets-connect',
    adminPath: '/lets-connect',
  },
  {
    id: 'committee_members',
    label: 'Committee Members',
    description: 'View, edit, update, delete & add Who We Are committee members',
    path: '/subadmin/committee-members',
    adminPath: '/committee-members',
  },
];

export const ALL_SUB_ADMIN_PERMISSION_IDS = SUB_ADMIN_MODULES.map((m) => m.id);

export const getSubAdminModuleById = (id) =>
  SUB_ADMIN_MODULES.find((m) => m.id === id) || null;

export const getDefaultSubAdminPath = (permissions = []) => {
  if (!Array.isArray(permissions) || permissions.length === 0) {
    return '/subadmin';
  }
  const firstModule = SUB_ADMIN_MODULES.find((m) => permissions.includes(m.id));
  return firstModule ? firstModule.path : '/subadmin';
};

export const hasSubAdminPermission = (user, permission) => {
  if (!user || (user.role || '').toLowerCase() !== 'subadmin') return false;
  if (user.isActive === false) return false;
  return Array.isArray(user.permissions) && user.permissions.includes(permission);
};
