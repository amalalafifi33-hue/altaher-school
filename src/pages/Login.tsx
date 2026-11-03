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

          {/* Quick autofill helper for easy evaluation */}
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
            <div className="text-[11px] font-bold text-slate-500 flex items-center justify-between">
              <span>حسابات تجريبية جاهزة للاختبار السريع:</span>
              <span className="text-[10px] text-emerald-600 font-semibold">اضغط للتعبئة</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickFill('100000001', 'admin123')}
                className="text-right p-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-colors"
              >
                <div className="font-bold text-slate-800">أ. طاهر (المدير)</div>
                <div className="text-[10px] text-slate-400 font-mono">100000001 / admin123</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('200000001', 'teacher123')}
                className="text-right p-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 transition-colors"
              >
                <div className="font-bold text-slate-800">أ. أحمد (معلم رياضيات)</div>
                <div className="text-[10px] text-slate-400 font-mono">200000001 / teacher123</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('300000001', 'student123')}
                className="text-right p-2 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors"
              >
                <div className="font-bold text-slate-800">عمر (طالب صف 4)</div>
                <div className="text-[10px] text-slate-400 font-mono">300000001 / student123</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('300000003', '123456')}
                className="text-right p-2 rounded-xl bg-amber-50 hover:bg-amber-100/70 border border-amber-200 transition-colors"
              >
                <div className="font-bold text-amber-900">طالب جديد (يوسف)</div>
                <div className="text-[10px] text-amber-700 font-mono">300000003 / 123456 (يلزم تغييرها)</div>
              </button>
            </div>
          </div>
        </div>

        {/* Security & Parent Notice Card */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs text-slate-600 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>تعليمات الحسابات والأمان:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-500 leading-relaxed">
            <li>اسم المستخدم هو رقم الهوية الوطنية دائماً (مع الحفاظ على الأصفار الأولى).</li>
            <li>كلمة المرور الافتراضية للطلاب الجدد هي <b>123456</b> ويتم إجبار الطالب على تغييرها عند أول دخول.</li>
            <li>لا يوجد حساب منفصل لولي الأمر؛ يدخل ولي الأمر عبر حساب ابنه لمتابعة العلامات والحضور والواجبات.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
