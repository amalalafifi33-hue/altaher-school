/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { School, Phone, Mail, MapPin, Heart, ShieldCheck, Clock } from 'lucide-react';
import { storage } from '../lib/storage';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
  onOpenSupabaseModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentTab, onOpenSupabaseModal }) => {
  const settings = storage.getSettings();

  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Col 1: About School */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
                <School className="w-6 h-6" />
              </div>
              <span className="text-xl font-black text-white font-['Tajawal']">
                {settings.name}
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              منصة تعليمية وتربوية متكاملة تهدف إلى توفير بيئة تعليمية رقمية متطورة تلبي احتياجات الطلبة والمعلمين والإدارة من الصف الأول حتى الصف التاسع الأساسي.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/60 p-2.5 rounded-xl border border-emerald-800/40">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>نظام مؤمّن بضوابط أمنية وسياسات خصوصية متقدمة</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase">
              روابط سريعة
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button
                  onClick={() => setCurrentTab('home')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  الرئيسية ونبذة المدرسة
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentTab('newspaper')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  الجريدة المدرسية الأسبوعية
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentTab('library')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  المكتبة الرقمية والمقررات
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentTab('calendar')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  التقويم المدرسي ومواعيد الامتحانات
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentTab('ai-tutor')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-emerald-300 font-semibold"
                >
                  المساعد الذكي (رفيق الطاهر)
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentTab('complaints')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  صندوق الاقتراحات والشكاوى
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: School Shifts & Schedules */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              نظام الدوام المدرسي
            </h3>
            <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/60 space-y-2.5 text-xs">
              <div>
                <span className="font-bold text-emerald-300 block mb-0.5">دوام الأولاد:</span>
                <span className="text-slate-300">السبت، الاثنين، الأربعاء</span>
              </div>
              <div className="border-t border-slate-700/60 pt-2">
                <span className="font-bold text-teal-300 block mb-0.5">دوام البنات:</span>
                <span className="text-slate-300">الأحد، الثلاثاء، الخميس</span>
              </div>
              <div className="border-t border-slate-700/60 pt-2 text-[11px] text-slate-400">
                يوم الجمعة عطلة أسبوعية رسمية.
              </div>
            </div>
          </div>

          {/* Col 4: Contact & Database Status */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase">
              معلومات التواصل
            </h3>
            <div className="space-y-2.5 text-sm text-slate-400">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span dir="ltr">{settings.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{settings.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{settings.address}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={onOpenSupabaseModal}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>حالة قاعدة البيانات (31 جدول)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {settings.name}. جميع الحقوق محفوظة.</p>
          <p className="flex items-center gap-1.5">
            صُممت المنصة وفق أحدث المعايير التربوية والتقنية
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};
