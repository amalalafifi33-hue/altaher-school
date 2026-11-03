/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Download,
  FileText,
  Video,
  Presentation,
  ExternalLink,
  Lock,
  Sparkles,
} from 'lucide-react';
import { storage } from '../lib/storage';

interface LibraryPageProps {
  setCurrentTab: (tab: string) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({ setCurrentTab }) => {
  const auth = storage.getAuthState();
  const grades = storage.getGrades();
  const subjects = storage.getSubjects();
  const allResources = storage.getLibraryResources();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  const filteredResources = allResources.filter(res => {
    // Visitor cannot view private resources
    if (!auth.isLoggedIn && !res.is_public) return false;

    const matchesSearch = res.title.includes(searchTerm) || res.description.includes(searchTerm);
    const matchesGrade = selectedGrade === 'all' || res.grade_id === selectedGrade;
    const matchesSubject = selectedSubject === 'all' || res.subject_id === selectedSubject;
    const matchesType = selectedType === 'all' || res.resource_type === selectedType;

    return matchesSearch && matchesGrade && matchesSubject && matchesType;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-blue-900/60 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold text-blue-200">
            <BookOpen className="w-4 h-4 text-blue-300" />
            <span>المكتبة الرقمية والمقررات التعليمية المعتمدة</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-['Tajawal'] tracking-tight">
            مكتبة الطاهر الإلكترونية
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
            مستودع معرفي رقمي يضم أوراق عمل، مذكرات مراجعة، عروض تقديمية، وشروحات تفاعلية لجميع الصفوف من الأول حتى التاسع الأساسي.
          </p>
        </div>

        {!auth.isLoggedIn && (
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-xs space-y-2 max-w-xs">
            <span className="font-bold flex items-center gap-1.5 text-blue-200">
              <Lock className="w-3.5 h-3.5" />
              <span>أنت تتصفح كمستخدم زائر:</span>
            </span>
            <p className="text-[11px] text-slate-200">
              تظهر لك المواد المصرح بها للعامة فقط. سجل دخولك كطالب للاطلاع على كافة النماذج والاختبارات التدريبية الخاصة بفصلك.
            </p>
            <button
              onClick={() => setCurrentTab('login')}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-center"
            >
              تسجيل الدخول
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="ابحث بالعنوان، الكلمات المفتاحية، أو اسم الدرس..."
              className="w-full text-xs px-3.5 py-3 pr-10 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <select
              value={selectedGrade}
              onChange={e => setSelectedGrade(e.target.value)}
              className="text-xs px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-semibold text-slate-700"
            >
              <option value="all">جميع الصفوف (1-9)</option>
              {grades.map(g => (
                <option key={g.id} value={g.id}>{g.name_ar}</option>
              ))}
            </select>

            <select
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value)}
              className="text-xs px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-semibold text-slate-700"
            >
              <option value="all">جميع المواد</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name_ar}</option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="text-xs px-3 py-2.5 rounded-2xl border border-slate-200 bg-white font-semibold text-slate-700"
            >
              <option value="all">كل الأنواع</option>
              <option value="pdf">ملفات PDF</option>
              <option value="worksheet">أوراق عمل</option>
              <option value="video">فيديوهات شرح</option>
              <option value="presentation">عروض تقديمية</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.length === 0 ? (
          <div className="col-span-full text-center py-16 text-slate-400">
            <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-bold">لا توجد مصادر مطابقة لبحثك</p>
            <p className="text-xs text-slate-500 mt-1">جرب تغيير شروط التصفية أو مسح كلمات البحث.</p>
          </div>
        ) : (
          filteredResources.map(res => {
            const sub = subjects.find(s => s.id === res.subject_id);
            const grd = grades.find(g => g.id === res.grade_id);

            return (
              <div
                key={res.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                      {sub?.name_ar} • {grd?.name_ar}
                    </span>

                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      res.is_public ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {res.is_public ? 'متاح للعامة' : 'للطلاب فقط'}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {res.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {res.description}
                  </p>

                  {(res.unit || res.lesson) && (
                    <div className="text-[11px] text-slate-400 font-medium">
                      {res.unit} {res.lesson ? `• ${res.lesson}` : ''}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">
                    {res.file_size || '2.5 MB'}
                  </span>

                  <button
                    onClick={() => {
                      res.download_count += 1;
                      alert(`جارٍ تنزيل: ${res.title}`);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تحميل المادة</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
