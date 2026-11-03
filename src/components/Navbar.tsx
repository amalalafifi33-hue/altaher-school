/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  School,
  User,
  LogOut,
  Bell,
  BookOpen,
  Newspaper,
  Calendar,
  Sparkles,
  MessageSquareQuote,
  Shield,
  GraduationCap,
  Database,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import { storage } from '../lib/storage';
import { UserRole } from '../types/database';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenSupabaseModal: () => void;
  onOpenNotifications: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenSupabaseModal,
  onOpenNotifications,
}) => {
  const auth = storage.getAuthState();
  const settings = storage.getSettings();
  const notifications = storage.getNotifications();
  const unreadCount = notifications.filter(n => !n.is_read).length;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const roleLabels: Record<UserRole, string> = {
    admin: 'المدير العام',
    vice_principal: 'نائب المدير',
    teacher: 'معلم',
    student: 'طالب / ولي أمر',
    visitor: 'زائر',
  };

  const handleRoleSwitch = (role: UserRole) => {
    storage.switchRoleDemo(role);
    setRoleDropdownOpen(false);
    if (role === 'visitor') {
      setCurrentTab('home');
    } else if (role === 'admin' || role === 'vice_principal') {
      setCurrentTab('admin-dashboard');
    } else if (role === 'teacher') {
      setCurrentTab('teacher-dashboard');
    } else if (role === 'student') {
      setCurrentTab('student-dashboard');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Banner with Shifts & Contact */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
              نظام الدوام المدرسي:
            </span>
            <span className="bg-emerald-900/60 px-2 py-0.5 rounded text-[11px]">
              البنين: السبت والاثنين والأربعاء
            </span>
            <span className="bg-teal-900/60 px-2 py-0.5 rounded text-[11px]">
              البنات: الأحد والثلاثاء والخميس
            </span>
            <span className="hidden md:inline text-emerald-200 text-[11px]">
              الجمعة: عطلة أسبوعية
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenSupabaseModal}
              className="flex items-center gap-1.5 text-xs bg-emerald-600/80 hover:bg-emerald-600 text-emerald-50 px-2.5 py-0.5 rounded-full transition-colors border border-emerald-400/40 cursor-pointer"
              title="إعدادات قاعدة بيانات Supabase / PostgreSQL"
            >
              <Database className="w-3.5 h-3.5 text-emerald-300" />
              <span>قاعدة البيانات (31 جدول)</span>
            </button>
            <span className="text-emerald-200 hidden sm:inline">{settings.phone}</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo & School Name */}
          <div
            onClick={() => setCurrentTab('home')}
            className="flex items-center gap-3 cursor-pointer select-none group"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
              <School className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight font-['Tajawal']">
                  {settings.name}
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  الصفوف 1 - 9
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium line-clamp-1">
                {settings.tagline}
              </p>
            </div>
          </div>

          {/* Navigation Links for Large Screens */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <button
              onClick={() => setCurrentTab('home')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                currentTab === 'home'
                  ? 'bg-emerald-50 text-emerald-700 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              الرئيسية
            </button>

            <button
              onClick={() => setCurrentTab('newspaper')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'newspaper'
                  ? 'bg-emerald-50 text-emerald-700 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Newspaper className="w-4 h-4 text-amber-500" />
              <span>الجريدة الأسبوعية</span>
            </button>

            <button
              onClick={() => setCurrentTab('library')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'library'
                  ? 'bg-emerald-50 text-emerald-700 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="w-4 h-4 text-blue-500" />
              <span>المكتبة الرقمية</span>
            </button>

            <button
              onClick={() => setCurrentTab('calendar')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'calendar'
                  ? 'bg-emerald-50 text-emerald-700 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Calendar className="w-4 h-4 text-purple-500" />
              <span>التقويم المدرسي</span>
            </button>

            <button
              onClick={() => setCurrentTab('ai-tutor')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'ai-tutor'
                  ? 'bg-emerald-50 text-emerald-700 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="w-4 h-4 text-emerald-600 animate-spin-slow" />
              <span>المساعد الذكي</span>
            </button>

            <button
              onClick={() => setCurrentTab('complaints')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'complaints'
                  ? 'bg-emerald-50 text-emerald-700 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <MessageSquareQuote className="w-4 h-4 text-rose-500" />
              <span>الاقتراحات والشكاوى</span>
            </button>
          </nav>

          {/* Right Controls: Role Switcher Demo + Notifications + Login/Dashboard */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Demo Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-slate-200"
                title="التبديل السريع بين الأدوار لتجربة المنصة"
              >
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">تبديل الحساب:</span>
                <span className="text-emerald-700 font-extrabold">{roleLabels[auth.role]}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-slate-100 text-[11px] font-bold text-slate-400">
                    اختر دوراً لتجربة لوحة التحكم:
                  </div>

                  <button
                    onClick={() => handleRoleSwitch('admin')}
                    className="w-full text-right px-3 py-2 text-xs flex items-center justify-between hover:bg-emerald-50 text-slate-700 hover:text-emerald-800"
                  >
                    <span className="font-bold">أ. طاهر العفيفي (المدير العام)</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono">100000001</span>
                  </button>

                  <button
                    onClick={() => handleRoleSwitch('teacher')}
                    className="w-full text-right px-3 py-2 text-xs flex items-center justify-between hover:bg-blue-50 text-slate-700 hover:text-blue-800"
                  >
                    <span className="font-bold">أ. أحمد الحسين (معلم رياضيات)</span>
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-mono">200000001</span>
                  </button>

                  <button
                    onClick={() => handleRoleSwitch('student')}
                    className="w-full text-right px-3 py-2 text-xs flex items-center justify-between hover:bg-purple-50 text-slate-700 hover:text-purple-800"
                  >
                    <span className="font-bold">عمر العفيفي (طالب صف 4)</span>
                    <span className="text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded font-mono">300000001</span>
                  </button>

                  <button
                    onClick={() => handleRoleSwitch('visitor')}
                    className="w-full text-right px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 text-slate-700"
                  >
                    <span className="font-bold">الزائر (الصفحة العامة)</span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">عامة</span>
                  </button>
                </div>
              )}
            </div>

            {/* Notifications Button */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              title="الإشعارات المدرسية"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User Account / Dashboard Link / Login */}
            {auth.isLoggedIn && auth.user ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (auth.role === 'admin' || auth.role === 'vice_principal') {
                      setCurrentTab('admin-dashboard');
                    } else if (auth.role === 'teacher') {
                      setCurrentTab('teacher-dashboard');
                    } else if (auth.role === 'student') {
                      setCurrentTab('student-dashboard');
                    }
                  }}
                  className="hidden sm:flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>لوحة التحكم</span>
                </button>

                <button
                  onClick={() => storage.logout()}
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="تسجيل الخروج"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setCurrentTab('login')}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <User className="w-4 h-4" />
                <span>تسجيل الدخول</span>
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1 shadow-lg animate-in slide-in-from-top duration-150">
          <button
            onClick={() => { setCurrentTab('home'); setMobileMenuOpen(false); }}
            className="w-full text-right px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            الرئيسية
          </button>
          <button
            onClick={() => { setCurrentTab('newspaper'); setMobileMenuOpen(false); }}
            className="w-full text-right px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            الجريدة المدرسية الأسبوعية
          </button>
          <button
            onClick={() => { setCurrentTab('library'); setMobileMenuOpen(false); }}
            className="w-full text-right px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            المكتبة الرقمية
          </button>
          <button
            onClick={() => { setCurrentTab('calendar'); setMobileMenuOpen(false); }}
            className="w-full text-right px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            التقويم المدرسي
          </button>
          <button
            onClick={() => { setCurrentTab('ai-tutor'); setMobileMenuOpen(false); }}
            className="w-full text-right px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            المساعد الذكي التعليمي
          </button>
          <button
            onClick={() => { setCurrentTab('complaints'); setMobileMenuOpen(false); }}
            className="w-full text-right px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            صندوق الاقتراحات والشكاوى
          </button>

          {auth.isLoggedIn && (
            <button
              onClick={() => {
                if (auth.role === 'admin' || auth.role === 'vice_principal') {
                  setCurrentTab('admin-dashboard');
                } else if (auth.role === 'teacher') {
                  setCurrentTab('teacher-dashboard');
                } else if (auth.role === 'student') {
                  setCurrentTab('student-dashboard');
                }
                setMobileMenuOpen(false);
              }}
              className="w-full text-right px-3 py-2 rounded-lg text-sm font-bold text-emerald-800 bg-emerald-50"
            >
              الذهاب إلى لوحة تحكم {roleLabels[auth.role]}
            </button>
          )}
        </div>
      )}
    </header>
  );
};
