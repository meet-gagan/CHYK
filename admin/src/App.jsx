import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './components/AdminLayout';
import { getDefaultSubAdminPath } from './utils/subAdminPermissions';

import { AdminLoginPage } from './pages/AdminLoginPage';
import { SubAdminLoginPage } from './pages/SubAdminLoginPage';
import { RolesPage } from './pages/RolesPage';
import { SevaBookingsPage } from './pages/SevaBookingsPage';
import { DashboardStatsPage } from './pages/DashboardStatsPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { AdminProfilePage } from './pages/AdminProfilePage';
import { RegistrationsPage } from './pages/RegistrationsPage';
import { EventConfigPage } from './pages/EventConfigPage';
import { ImagesMediaPage } from './pages/ImagesMediaPage';
import { HomePageCmsPage } from './pages/HomePageCmsPage';
import { AboutPageCmsPage } from './pages/AboutPageCmsPage';
import { ActivitiesCmsPage } from './pages/ActivitiesCmsPage';
import { LetsConnectPage } from './pages/LetsConnectPage';
import { GeneralEnquiryPage } from './pages/GeneralEnquiryPage';
import { FooterCmsPage } from './pages/FooterCmsPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';
import { StoryBoardPage } from './pages/StoryBoardPage';
import { UpdateContentPage } from './pages/UpdateContentPage';
import { CommitteeMembersPage } from './pages/CommitteeMembersPage';
import { GalleryManagementPage } from './pages/GalleryManagementPage';
import { TermsPrivacyPage } from './pages/TermsPrivacyPage';

const SubAdminIndexRedirect = () => {
  const { subAdminUser } = useAdminAuth();
  return <Navigate to={getDefaultSubAdminPath(subAdminUser?.permissions)} replace />;
};

export function App() {
  return (
    <AdminAuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<AdminLoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/subadmin/login" element={<SubAdminLoginPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Navigate to="/dashboard" replace />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <DashboardStatsPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <UserManagementPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/roles"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <RolesPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <SevaBookingsPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/subadmin"
            element={
              <ProtectedRoute requireSubAdmin>
                <SubAdminIndexRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/subadmin/bookings"
            element={
              <ProtectedRoute requireSubAdmin requiredPermission="bookings">
                <AdminLayout isSubAdminMode>
                  <SevaBookingsPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/subadmin/registrations"
            element={
              <ProtectedRoute requireSubAdmin requiredPermission="registrations">
                <AdminLayout isSubAdminMode>
                  <RegistrationsPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/subadmin/gallery"
            element={
              <ProtectedRoute requireSubAdmin requiredPermission="gallery">
                <AdminLayout isSubAdminMode>
                  <GalleryManagementPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/subadmin/story-board"
            element={
              <ProtectedRoute requireSubAdmin requiredPermission="story_board">
                <AdminLayout isSubAdminMode>
                  <StoryBoardPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/subadmin/lets-connect"
            element={
              <ProtectedRoute requireSubAdmin requiredPermission="lets_connect">
                <AdminLayout isSubAdminMode>
                  <LetsConnectPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/subadmin/committee-members"
            element={
              <ProtectedRoute requireSubAdmin requiredPermission="committee_members">
                <AdminLayout isSubAdminMode>
                  <CommitteeMembersPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminProfilePage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/story-board"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <StoryBoardPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/registrations"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <RegistrationsPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/event-config"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <EventConfigPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/update-content"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <UpdateContentPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/committee-members"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <CommitteeMembersPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/gallery"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <GalleryManagementPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/images"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <ImagesMediaPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/home-cms"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <HomePageCmsPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/about-cms"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <AboutPageCmsPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/activities-cms"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <ActivitiesCmsPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/banners"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="/general-enquiry"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <GeneralEnquiryPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/lets-connect"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <LetsConnectPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/footer-cms"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <FooterCmsPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/terms-privacy"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <TermsPrivacyPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <ChangePasswordPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AdminAuthProvider>
  );
}

export default App;
