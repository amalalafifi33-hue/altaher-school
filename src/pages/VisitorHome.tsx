/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  School,
  Sparkles,
  Newspaper,
  BookOpen,
  Award,
  Calendar,
  ArrowLeft,
  Flame,
  CheckCircle,
  Users,
  Compass,
  HeartHandshake,
  MessageSquareQuote,
  Send,
  Eye,
  Vote,
} from 'lucide-react';
import { storage } from '../lib/storage';

interface VisitorHomeProps {
  setCurrentTab: (tab: string) => void;
}

export const VisitorHome: React.FC<VisitorHomeProps> = ({ setCurrentTab }) => {
  const settings = storage.getSettings();
  const students = storage.getStudents();
  const teachers = storage.getTeachers();
  const grades = storage.getGrades();
  const newspapers = storage.getNewspapers();
  const currentIssue = newspapers.find(n => n.is_published) || newspapers[0];
  const articles = storage.getNewspaperArticles(currentIssue?.id);
  const stars = storage.getStudentAwards().filter(a => a.status === 'approved');
  const library = storage.getLibraryResources().filter(l => l.is_public);
  const events = storage.getEvents().filter(e => e.is_public);

  // Quick suggestion box state
  const [suggestionName, setSuggestionName] = useState('');
  const [suggestionPhone, setSuggestionPhone] = useState('');
  const [suggestionSubject, setSuggestionSubject] = useState('');
  const [suggestionDetails, setSuggestionDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSendSuggestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestionSubject || !suggestionDetails) return;
    storage.addComplaint(suggestionSubject, suggestionDetails, suggestionName, suggestionPhone);
    setSubmitted(true);
    setSuggestionName('');
    setSuggestionPhone('');
    setSuggestionSubject('');
    setSuggestionDetails('');
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Breaking News Ticker */}
      <div className="bg-amber-500/10 border-y border-amber-500/20 py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-amber-500 text-white text-xs font-black px-2.5 py-1 rounded-md shrink-0">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>أخبار عاجلة</span>
          </div>
          <div className="text-xs text-amber-950 font-medium overflow-hidden whitespace-nowrap animate-marquee">
            📢 يسعد إدارة مدرسة الطاهر إعلان صدور العدد الأسبوعي الجديد من الجريدة المدرسية التفاعلية •
            فتح باب التسجيل وتحديث البيانات للعام الدراسي الجديد •
            تكريم نجوم الأسبوع في الطابور الصباحي غداً بمشيئة الله •
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-teal-800 to-slate-900 text-white shadow-2xl p-8 sm:p-12 lg:p-16">
          {/* Decorative background blurs */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-teal-400/20 blur-3xl pointer-events-none"></div>

          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 bg-emerald-700/60 backdrop-blur-md border border-emerald-400/30 px-3.5 py-1.5 rounded-full text-xs font-bold text-emerald-200">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span>المنصة التعليمية الإلكترونية الرسمية</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight font-['Tajawal']">
              مرحباً بكم في <br />
              <span className="text-emerald-300">{settings.name}</span>
            </h1>

            <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed font-normal">
              صرح تربوي تعليمي رائد يحتضن الطلبة من الصف الأول الأساسي حتى الصف التاسع. بيئة مدرسية محفزة على الإبداع، التميز، والتعلم الرقمي التفاعلي باللغة العربية.
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setCurrentTab('login')}
                className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl text-sm transition-all shadow-lg shadow-emerald-500/30 flex items-center gap-2 cursor-pointer"
              >
                <span>تسجيل دخول (طالب / معلم / إدارة)</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                onClick={() => setCurrentTab('newspaper')}
                className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl text-sm transition-all backdrop-blur-md border border-white/20 flex items-center gap-2 cursor-pointer"
              >
                <Newspaper className="w-4 h-4 text-amber-300" />
                <span>تصفح الجريدة الأسبوعية</span>
              </button>

              <button
                onClick={() => setCurrentTab('ai-tutor')}
                className="px-6 py-3.5 bg-teal-600/60 hover:bg-teal-600 text-white font-bold rounded-2xl text-sm transition-all border border-teal-400/40 flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span>المساعد الذكي</span>
              </button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-emerald-700/50">
              <div>
                <div className="text-2xl sm:text-3xl font-black text-white font-mono">
                  {students.length}
                </div>
                <div className="text-xs text-emerald-200 font-medium">طالب وطالبة</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-white font-mono">
                  {teachers.length}
                </div>
                <div className="text-xs text-emerald-200 font-medium">معلماً ومعلمة</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-white font-mono">
                  {grades.length}
                </div>
                <div className="text-xs text-emerald-200 font-medium">صفوف دراسية (1 - 9)</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-white font-mono">
                  100%
                </div>
                <div className="text-xs text-emerald-200 font-medium">محتوى تفاعلي معتمد</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* School Shifts Information Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                التنظيم الأكاديمي
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 font-['Tajawal']">
                جدول الدوام والمناوبات الأسبوعية
              </h2>
              <p className="text-xs text-slate-500">
                تنظيم متوازن يضمن استفادة قصوى لجميع المراحل وفق التقويم المعتمد.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
                <div className="text-xs font-bold text-emerald-800 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  دوام البنين
                </div>
                <div className="text-sm font-black text-emerald-950">
                  السبت، الاثنين، الأربعاء
                </div>
                <div className="text-[11px] text-emerald-700 mt-1">
                  من 08:00 صباحاً حتى 01:15 ظهراً
                </div>
              </div>

              <div className="bg-teal-50 rounded-2xl p-4 border border-teal-100">
                <div className="text-xs font-bold text-teal-800 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                  دوام البنات
                </div>
                <div className="text-sm font-black text-teal-950">
                  الأحد، الثلاثاء، الخميس
                </div>
                <div className="text-[11px] text-teal-700 mt-1">
                  من 08:00 صباحاً حتى 01:15 ظهراً
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <div className="text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                  العطلة الأسبوعية
                </div>
                <div className="text-sm font-black text-slate-800">
                  يوم الجمعة
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  عطلة رسمية لجميع الكوادر والطلبة
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured: Weekly School Newspaper Showcase */}
      {currentIssue && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-100/50 rounded-3xl p-6 sm:p-10 border border-amber-200 shadow-sm">
            <div className="flex flex-col lg:flex-row items-center gap-8 justify-between">
              <div className="space-y-4 max-w-xl">
                <div className="inline-flex items-center gap-1.5 bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-black">
                  <Newspaper className="w-3.5 h-3.5" />
                  <span>الجريدة المدرسية الأسبوعية • العدد {currentIssue.issue_number}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Tajawal']">
                  {currentIssue.title}
                </h2>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {currentIssue.summary}
                </p>

                <div className="flex flex-wrap gap-2 text-xs font-semibold text-amber-900">
                  <span className="bg-white/80 px-3 py-1 rounded-lg border border-amber-200">أخبار المدرسة</span>
                  <span className="bg-white/80 px-3 py-1 rounded-lg border border-amber-200">زوايا المواد</span>
                  <span className="bg-white/80 px-3 py-1 rounded-lg border border-amber-200">شخصية الأسبوع</span>
                  <span className="bg-white/80 px-3 py-1 rounded-lg border border-amber-200">تحدي التصويت التفاعلي</span>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => setCurrentTab('newspaper')}
                    className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-md shadow-amber-600/20 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <span>فتح الجريدة وقراءة المقالات كاملة</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Cover Showcase */}
              <div className="w-full lg:w-96 shrink-0">
                <div className="relative group overflow-hidden rounded-2xl shadow-xl border-4 border-white bg-slate-900">
                  <img
                    src={currentIssue.cover_image}
                    alt={currentIssue.title}
                    className="w-full h-64 sm:h-72 object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent p-5 flex flex-col justify-end text-white">
                    <span className="text-xs text-amber-300 font-bold">
                      تاريخ الإصدار: {new Date(currentIssue.publication_date).toLocaleDateString('ar-EG', { dateStyle: 'long' })}
                    </span>
                    <h3 className="text-base font-bold line-clamp-2 mt-1">
                      {currentIssue.title}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Stars of the Week (نجوم الأسبوع) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold">
            <Award className="w-3.5 h-3.5 text-yellow-600" />
            <span>لوحة الشرف والتميز</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 font-['Tajawal']">
            نجوم الأسبوع المعتمدون
          </h2>
          <p className="text-xs text-slate-500">
            تكريم أسبوعي للطلبة المتميزين في السلوك الإيجابي، والتحصيل الدراسي، والمبادرة والتعاون.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stars.map((star, idx) => (
            <div
              key={star.id}
              className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-400/20 to-transparent rounded-bl-full pointer-events-none"></div>

              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-white text-xl font-black shadow-md shadow-amber-500/20">
                  <Award className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-800">
                    {star.student_name}
                  </h3>
                  <span className="inline-block text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md mt-1">
                    {star.award_name}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100 mb-3">
                "{star.reason}"
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                <span>ترشيح: {star.nominated_by_name}</span>
                <span>{new Date(star.date_awarded).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Public Digital Library Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div className="space-y-2">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                مصادر المعرفة المفتوحة
              </span>
              <h2 className="text-2xl sm:text-3xl font-black font-['Tajawal']">
                المكتبة الإلكترونية والمقررات
              </h2>
              <p className="text-xs text-slate-400">
                نماذج أوراق عمل، شروحات مرئية، وقصص مصورة متاحة للطلبة والزوار.
              </p>
            </div>

            <button
              onClick={() => setCurrentTab('library')}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-2"
            >
              <span>دخول المكتبة كاملة</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {library.slice(0, 3).map(res => (
              <div
                key={res.id}
                className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700 hover:border-emerald-500/50 transition-colors"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white line-clamp-1">{res.title}</h3>
                    <span className="text-[10px] text-slate-400">{res.unit || 'مقررات عامة'}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                  {res.description}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-700/60 pt-2">
                  <span>نوع الملف: {res.resource_type.toUpperCase()}</span>
                  <span className="text-emerald-400 font-bold">{res.download_count} تنزيل</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* School Activities & Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
            الحياة المدرسية
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 font-['Tajawal']">
            الأنشطة والفعاليات المدرسية
          </h2>
          <p className="text-xs text-slate-500">
            إذاعة صباحية مميزة، معارض فنية وعلمية، ورحلات ميدانية تعزز انتماء وبناء شخصية الطالب.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs">
            <img
              src="https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=600&q=80"
              alt="المعرض العلمي"
              className="w-full h-44 object-cover"
            />
            <div className="p-5 space-y-2">
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">معرض علمي</span>
              <h3 className="text-sm font-bold text-slate-800">المعرض السنوي للعلوم والمخترعين الصغار</h3>
              <p className="text-xs text-slate-500 line-clamp-2">
                مشاريع طلابية متميزة في الفيزياء والطاقة البديلة والتجارب المخبرية بإشراف معلمي العلوم.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs">
            <img
              src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=600&q=80"
              alt="الإذاعة المدرسية"
              className="w-full h-44 object-cover"
            />
            <div className="p-5 space-y-2">
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">الإذاعة المدرسية</span>
              <h3 className="text-sm font-bold text-slate-800">برنامج الإذاعة الصباحية الأسبوعي</h3>
              <p className="text-xs text-slate-500 line-clamp-2">
                فقرات دينية وثقافية وصحية يقدمها طلاب الصفوف الابتدائية والإعدادية يومياً.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs">
            <img
              src="https://images.unsplash.com/photo-1526976668912-1a811878dd37?auto=format&fit=crop&w=600&q=80"
              alt="المسابقات الرياضية"
              className="w-full h-44 object-cover"
            />
            <div className="p-5 space-y-2">
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">نشاط رياضي</span>
              <h3 className="text-sm font-bold text-slate-800">دوري كرة القدم والمنافسات الرياضية</h3>
              <p className="text-xs text-slate-500 line-clamp-2">
                منافسات شيقة بين فصول المدرسة لتعزيز اللياقة البدنية وروح الفريق والتعاون.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visitor Suggestion Box & Contact */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50 rounded-3xl p-6 sm:p-10 border border-emerald-200 shadow-sm">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md shadow-emerald-600/20">
              <MessageSquareQuote className="w-6 h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 font-['Tajawal']">
              صندوق الاقتراحات والملاحظات المباشرة
            </h2>
            <p className="text-xs text-slate-600">
              رأيكم محل تقديرنا واهتمامنا البالغ. تذهب هذه الرسائل مباشرة إلى إدارة المدرسة لمتابعتها باهتمام وسرية.
            </p>
          </div>

          <form onSubmit={handleSendSuggestion} className="max-w-xl mx-auto space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الاسم الكامل (اختياري):</label>
                <input
                  type="text"
                  value={suggestionName}
                  onChange={e => setSuggestionName(e.target.value)}
                  placeholder="مثال: ولي أمر الطالب..."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">رقم الهاتف (اختياري للرد):</label>
                <input
                  type="text"
                  value={suggestionPhone}
                  onChange={e => setSuggestionPhone(e.target.value)}
                  placeholder="0599xxxxxx"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">موضوع الرسالة:</label>
              <input
                type="text"
                value={suggestionSubject}
                onChange={e => setSuggestionSubject(e.target.value)}
                placeholder="عنوان الاقتراح أو الاستفسار"
                required
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">التفاصيل:</label>
              <textarea
                value={suggestionDetails}
                onChange={e => setSuggestionDetails(e.target.value)}
                placeholder="اكتب رسالتك أو اقتراحك هنا..."
                rows={4}
                required
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              ></textarea>
            </div>

            {submitted && (
              <div className="p-3 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2 border border-emerald-200">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>تم إرسال اقتراحك بنجاح وسيتم الاطلاع عليه من قبل إدارة المدرسة. شكراً لمشاركتك!</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Send className="w-4 h-4" />
              <span>إرسال الاقتراح إلى إدارة المدرسة</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
