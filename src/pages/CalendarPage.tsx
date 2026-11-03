/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Award,
  Sparkles,
  BookOpen,
  Newspaper,
  Plus,
} from 'lucide-react';
import { storage } from '../lib/storage';

export const CalendarPage: React.FC = () => {
  const auth = storage.getAuthState();
  const events = storage.getEvents();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventType, setNewEventType] = useState<'exam' | 'activity' | 'holiday' | 'newspaper_release'>('activity');
  const [newEventDate, setNewEventDate] = useState('2026-11-20T08:00');

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle) return;
    storage.addEvent({
      title: newEventTitle,
      description: newEventDesc,
      event_type: newEventType,
      start_date: new Date(newEventDate).toISOString(),
      target_audience: 'all',
      is_public: true,
    });
    setShowAddModal(false);
    setNewEventTitle('');
    setNewEventDesc('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-purple-900/60 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold text-purple-200">
            <CalendarIcon className="w-4 h-4 text-purple-300" />
            <span>التقويم الأكاديمي والأنشطة المدرسية</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-['Tajawal'] tracking-tight">
            التقويم المدرسي
          </h1>
          <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
            مواعيد الاختبارات الموحدة، الفعاليات والأنشطة الطلابية، الإجازات الرسمية، ومواعيد صدور الجريدة الأسبوعية.
          </p>
        </div>

        {(auth.role === 'admin' || auth.role === 'vice_principal') && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-3 bg-white text-slate-900 font-bold rounded-2xl text-xs sm:text-sm shadow-md hover:bg-purple-50 transition-colors flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-purple-600" />
            <span>إضافة موعد أو فعالية</span>
          </button>
        )}
      </div>

      {/* Events Timeline List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map(ev => (
          <div
            key={ev.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                  ev.event_type === 'exam'
                    ? 'bg-rose-100 text-rose-800'
                    : ev.event_type === 'holiday'
                    ? 'bg-amber-100 text-amber-800'
                    : ev.event_type === 'newspaper_release'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {ev.event_type === 'exam'
                  ? 'امتحانات'
                  : ev.event_type === 'holiday'
                  ? 'عطلة رسمية'
                  : ev.event_type === 'newspaper_release'
                  ? 'صدور الجريدة'
                  : 'نشاط وفعالية'}
              </span>

              <span className="text-[11px] font-mono text-slate-400">
                {new Date(ev.start_date).toLocaleDateString('ar-EG', {
                  month: 'short',
                  day: 'numeric',
                  weekday: 'short',
                })}
              </span>
            </div>

            <h3 className="text-base font-bold text-slate-900">{ev.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{ev.description}</p>
          </div>
        ))}
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <h3 className="text-base font-bold text-slate-800">إضافة فعالية إلى التقويم</h3>
            <form onSubmit={handleAddEvent} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">عنوان الفعالية:</label>
                <input
                  type="text"
                  value={newEventTitle}
                  onChange={e => setNewEventTitle(e.target.value)}
                  placeholder="مثال: المعرض الفني السنوي"
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">نوع الفعالية:</label>
                <select
                  value={newEventType}
                  onChange={e => setNewEventType(e.target.value as any)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="activity">نشاط مدرسي</option>
                  <option value="exam">امتحانات رسمية</option>
                  <option value="holiday">عطلة رسمية</option>
                  <option value="newspaper_release">إصدار جريدة مدرسية</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">التاريخ والوقت:</label>
                <input
                  type="datetime-local"
                  value={newEventDate}
                  onChange={e => setNewEventDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">التفاصيل:</label>
                <textarea
                  value={newEventDesc}
                  onChange={e => setNewEventDesc(e.target.value)}
                  placeholder="تفاصيل الفعالية..."
                  rows={3}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold"
                >
                  إدراج في التقويم
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
