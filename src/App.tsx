/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SupabaseModal } from './components/SupabaseModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { ChangePasswordModal } from './components/ChangePasswordModal';

import { VisitorHome } from './pages/VisitorHome';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { NewspaperPage } from './pages/NewspaperPage';
import { LibraryPage } from './pages/LibraryPage';
import { CalendarPage } from './pages/CalendarPage';
import { AITutorPage } from './pages/AITutorPage';
import { ComplaintsPage } from './pages/ComplaintsPage';

import { storage } from './lib/storage';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  // Subscribe to storage changes for reactive re-renders
  const [, setTick] = useState(0);
  useEffect(() => {
    const unsubscribe = storage.subscribe(() => {
      setTick(t => t + 1);
    });
    return unsubscribe;
  }, []);

  const auth = storage.getAuthState();

  // If student or user has must_change_password=true, force open the change password modal!
  useEffect(() => {
    if (auth.user && auth.user.must_change_password) {
      setIsChangePasswordOpen(true);
    }
  }, [auth.user]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Cairo',sans-serif] text-slate-800 antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentTab === 'home' && <VisitorHome setCurrentTab={setCurrentTab} />}
        {currentTab === 'login' && (
          <Login
            setCurrentTab={setCurrentTab}
            onOpenChangePasswordModal={() => setIsChangePasswordOpen(true)}
          />
        )}
        {currentTab === 'admin-dashboard' && <AdminDashboard />}
        {currentTab === 'teacher-dashboard' && <TeacherDashboard />}
        {currentTab === 'student-dashboard' && <StudentDashboard />}
        {currentTab === 'newspaper' && <NewspaperPage />}
        {currentTab === 'library' && <LibraryPage setCurrentTab={setCurrentTab} />}
        {currentTab === 'calendar' && <CalendarPage />}
        {currentTab === 'ai-tutor' && <AITutorPage />}
        {currentTab === 'complaints' && <ComplaintsPage />}
      </main>

      {/* Footer */}
      <Footer
        setCurrentTab={setCurrentTab}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
      />

      {/* Modals & Drawers */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />

      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onSuccess={() => setIsChangePasswordOpen(false)}
      />
    </div>
  );
}
