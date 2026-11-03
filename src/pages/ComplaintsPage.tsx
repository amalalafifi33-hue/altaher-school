/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  MessageSquareQuote,
  Send,
  CheckCircle,
  Clock,
  ShieldCheck,
  Building,
} from 'lucide-react';
import { storage } from '../lib/storage';

export const ComplaintsPage: React.FC = () => {
  const auth = storage.getAuthState();
  const complaints = storage.getComplaints();

  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [name, setName] = useState(auth.user?.full_name || '');
  const [phone, setPhone] = useState(auth.user?.phone || '');
  const [submitted, setSubmitted] = useState(false);

  // Admin reply states
  const [replyText, setReplyText] = useState('');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !details) return;
    storage.addComplaint(subject, details, name, phone);
    setSubmitted(true);
    setSubject('');
    setDetails('');
    setTimeout(() => setSubmitted(false), 5000);
  };

  const handleAdminReply = (id: string) => {
    if (!replyText) return;
    storage.updateComplaintStatus(id, 'resolved', replyText);
    setSelectedComplaintId(null);
    setReplyText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-800 via-emerald-800 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-2">
        <div className="inline-flex items-center gap-2 bg-emerald-700/60 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold text-emerald-200">
          <MessageSquareQuote className="w-4 h-4 text-emerald-300" />
          <span>صوتك مسموع ومحل تقديرنا</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-['Tajawal'] tracking-tight">
          صندوق الاقتراحات والملاحظات المدرسية
        </h1>
        <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl leading-relaxed">
          نحرص في مدرسة الطاهر التعليمية على فتح قنوات اتصال مباشرة وصريحة مع أولياء الأمور والطلاب والزوار لتطوير البيئة المدرسية.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form to submit complaint */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <h2 className="text-base font-bold text-slate-800">
            تقديم مقترح أو ملاحظة جديدة للإدارة
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">الاسم الكامل:</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="الاسم الثلاثي أو اللقب"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">رقم الهاتف للتواصل:</label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="0599xxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white font-mono"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">موضوع الرسالة:</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="مثال: مقترح تحسين تنظيم النقل المدرسي"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">تفاصيل الاقتراح أو الملاحظة:</label>
              <textarea
                value={details}
                onChange={e => setDetails(e.target.value)}
                placeholder="اشرح اقتراحك بالتفصيل..."
                rows={5}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
              ></textarea>
            </div>

            {submitted && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-bold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>تم إرسال اقتراحك للإدارة العامة بنجاح، وستتم متابعته باهتمام!</span>
              </div>
            )}

            <button
              type="submit"
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-600/20"
            >
              <Send className="w-4 h-4" />
              <span>إرسال الرسالة إلى إدارة المدرسة</span>
            </button>
          </form>
        </div>

        {/* Info card */}
        <div className="space-y-4">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 space-y-3 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>سياسة الخصوصية والمتابعة:</span>
            </div>
            <p className="leading-relaxed">
              تصل جميع الملاحظات مباشرة إلى مدير المدرسة ونائب المدير فقط. يتم التعامل مع كافة الشكاوى بسرية تامة دون الكشف عن هوية مقدمها.
            </p>
            <div className="p-3 bg-white rounded-xl border border-slate-200 font-semibold text-slate-700">
              متوسط وقت المعالجة والرد: أقل من 48 ساعة عمل.
            </div>
          </div>
        </div>
      </div>

      {/* Admin Complaint Management View (Visible only to Admin / Vice Principal) */}
      {(auth.role === 'admin' || auth.role === 'vice_principal') && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Building className="w-4 h-4 text-emerald-600" />
              <span>صندوق الوارد الإداري للاقتراحات والشكاوى ({complaints.length})</span>
            </h2>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
              خاص بالإدارة
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {complaints.map(cmp => (
              <div key={cmp.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{cmp.subject}</h3>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      مقدم الطلب: <b className="text-slate-700">{cmp.submitter_name}</b> {cmp.submitter_phone ? `(${cmp.submitter_phone})` : ''} • {new Date(cmp.created_at).toLocaleDateString('ar-EG')}
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    cmp.status === 'resolved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : cmp.status === 'under_review'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {cmp.status === 'resolved' ? 'تمت المعالجة' : cmp.status === 'under_review' ? 'قيد المراجعة' : 'جديد'}
                  </span>
                </div>

                <p className="text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-100">
                  {cmp.details}
                </p>

                {cmp.admin_reply && (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900">
                    <b>رد الإدارة المعتمد:</b> {cmp.admin_reply}
                  </div>
                )}

                {selectedComplaintId === cmp.id ? (
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <textarea
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                      placeholder="اكتب رد الإدارة على مقدم الاقتراح..."
                      rows={2}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                    ></textarea>
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setSelectedComplaintId(null)}
                        className="px-3 py-1 text-slate-600 hover:bg-slate-200 rounded-lg"
                      >
                        إلغاء
                      </button>
                      <button
                        onClick={() => handleAdminReply(cmp.id)}
                        className="px-4 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg"
                      >
                        إرسال الرد وتحديث الحالة
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => {
                        setSelectedComplaintId(cmp.id);
                        setReplyText(cmp.admin_reply || '');
                      }}
                      className="text-xs text-emerald-700 font-bold hover:underline"
                    >
                      {cmp.admin_reply ? 'تعديل الرد' : 'كتابة رد إداري'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
