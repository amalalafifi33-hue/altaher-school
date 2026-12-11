/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  School,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  ArrowRight,
} from 'lucide-react';
import { storage } from '../lib/storage';

interface LoginProps {
  setCurrentTab: (tab: string) => void;
  onOpenChangePasswordModal: () => void;
}

export const Login: React.FC<LoginProps> = ({ setCurrentTab, onOpenChangePasswordModal }) => {
  const settings = storage.getSettings();
  const [nationalId, setNationalId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = storage.login(nationalId, password);
    setLoading(false);

    if (res.success && res.user) {
      if (res.user.must_change_password) {
        onOpenChangePasswordModal();
      }

      if (res.user.role === 'admin' || res.user.role === 'vice_principal') {
        setCurrentTab('admin-dashboard');
      } else if (res.user.role === 'teacher') {
        setCurrentTab('teacher-dashboard');
      } else if (res.user.role === 'student') {
        setCurrentTab('student-dashboard');
      } else {
        setCurrentTab('home');
      }
    } else {
      setError(res.message);
    }
  };

  const handleQuickFill = (id: string, pass: string) => {
    setNationalId(id);
    setPassword(pass);
    setError(null);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-700 text-white flex items-center justify-center mx-auto shadow-xl shadow-emerald-600/20">
            <School className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 font-['Tajawal']">
            تسجيل الدخول الموحد
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            منصة {settings.name} (الإدارة • المعلمون • الطلاب وأولياء الأمور)
          </p>
        </div>

        {/* Login Form Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl shadow-slate-200/50">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                رقم الهوية الوطنية (اسم المستخدم):
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={nationalId}
                  onChange={e => setNationalId(e.target.value)}
                  placeholder="أدخل رقم الهوية (مثال: 100000001)"
                  required
                  className="w-full text-sm px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 pr-10 font-mono"
                  dir="ltr"
                />
                <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                كلمة المرور:
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور"
                  required
                  className="w-full text-sm px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 pr-10 pl-10"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>تسجيل الدخول إلى الحساب</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

        </div>

        {/* Security & Parent Notice Card */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs text-slate-600 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>تعليمات الحسابات والأمان:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-500 leading-relaxed">
            <li>اسم المستخدم هو رقم الهوية الوطنية دائماً (مع الحفاظ على الأصفار الأولى).</li>
            <li>يتم تفعيل حسابات الطلاب والمعلمين من خلال الإدارة وتغيير كلمة المرور الأولية عند أول دخول.</li>
            <li>لا يوجد حساب منفصل لولي الأمر؛ يدخل ولي الأمر عبر حساب ابنه لمتابعة العلامات والحضور والواجبات.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
