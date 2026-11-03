/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Database,
  X,
  CheckCircle2,
  AlertCircle,
  Copy,
  Download,
  ExternalLink,
  ShieldAlert,
  Loader2,
  Table,
} from 'lucide-react';
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  testSupabaseConnection,
  SupabaseConfig,
} from '../lib/supabase-client';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({ isOpen, onClose }) => {
  const [config, setConfig] = useState<SupabaseConfig>(getSupabaseConfig());
  const [url, setUrl] = useState(config.url);
  const [anonKey, setAnonKey] = useState(config.anonKey);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [schemaText, setSchemaText] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      fetch('/api/schema')
        .then(res => res.text())
        .then(data => setSchemaText(data))
        .catch(() => {
          setSchemaText('-- ملف السكيمة متاح في src/lib/supabase-schema.sql');
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setTestResult(null);

    const res = await testSupabaseConnection(url, anonKey);
    setIsTesting(false);
    setTestResult(res);

    const newConfig: SupabaseConfig = {
      url,
      anonKey,
      status: res.success ? 'connected' : 'error',
      errorMessage: res.success ? undefined : res.message,
      lastChecked: new Date().toISOString(),
    };
    setConfig(newConfig);
    saveSupabaseConfig(newConfig);
  };

  const handleCopySchema = () => {
    if (schemaText) {
      navigator.clipboard.writeText(schemaText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadSchema = () => {
    const blob = new Blob([schemaText], { type: 'text/plain;charset=utf-8;' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'altaher-school-31-tables-schema.sql';
    link.click();
  };

  const tableNames = [
    'profiles', 'roles', 'teachers', 'students', 'grades', 'sections',
    'subjects', 'teacher_assignments', 'enrollments', 'schedules',
    'assessments', 'grade_records', 'content', 'approvals', 'assignments',
    'submissions', 'exams', 'questions', 'exam_answers', 'attendance',
    'newspapers', 'newspaper_sections', 'messages', 'notifications', 'events',
    'library_resources', 'awards', 'student_awards', 'complaints', 'import_logs', 'audit_logs'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xs z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-800">
                إعدادات قاعدة بيانات Supabase / PostgreSQL
              </h2>
              <p className="text-xs text-slate-500">
                الهيكل الكامل لـ 31 جدولاً مع سياسات الأمان (RLS) ومفاتيح الربط
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Current Engine Status */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            {config.status === 'connected' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-sm font-bold text-slate-800">
                {config.status === 'connected'
                  ? 'متصل بمشروع Supabase بنجاح'
                  : 'محرك التشغيل النشط: التخزين المحلي التفاعلي المستمر (LocalStorage Dynamic Engine)'}
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {config.status === 'connected'
                  ? `مشروعك على Supabase مربوط ويعمل عبر العنوان: ${config.url}`
                  : 'جميع الوظائف في المنصة (إدارة الطلاب والمعلمين، استيراد Excel، دفتر العلامات، الامتحانات، الجريدة، والمساعد الذكي) تعمل ديناميكياً ومحفوظة بالكامل في متصفحك. لربطها بقاعدة بيانات Supabase سحابية حقيقية، اتبع الخطوات أدناه.'}
              </p>
            </div>
          </div>

          {/* Setup Steps Guide */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-xs flex items-center justify-center font-bold">1</span>
              خطوات ربط قاعدة بيانات Supabase الحقيقية:
            </h3>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-2">
              <p>1. قم بإنشاء مشروع جديد مجاناً على منصة <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-emerald-600 font-bold underline inline-flex items-center gap-1">Supabase.com <ExternalLink className="w-3 h-3" /></a>.</p>
              <p>2. توجه إلى قسم <b>SQL Editor</b> داخل لوحة تحكم Supabase.</p>
              <p>3. انسخ كود الـ SQL الخاص بالمدرسة (يحتوي على الجداول الـ 31 كاملة مع الفهارس وسياسات RLS) واضغط <b>Run</b>.</p>
              <p>4. اذهب إلى <b>Project Settings {'>'} API</b> وانسخ عنوان Project URL ومفتاح Anon Public Key والصقهما أدناه.</p>
            </div>
          </div>

          {/* SQL Download & Copy */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-emerald-900">
                ملف سكيمة قاعدة البيانات (31 جدولاً + RLS)
              </div>
              <div className="text-[11px] text-emerald-700">
                جاهز للتنفيذ المباشر في Supabase SQL Editor
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopySchema}
                className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'تم النسخ!' : 'نسخ الكود'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSchema}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل ملف .sql</span>
              </button>
            </div>
          </div>

          {/* Tables Summary Pill Grid */}
          <div>
            <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <Table className="w-3.5 h-3.5 text-emerald-600" />
              <span>الجداول المشمولة في قاعدة البيانات (31 جدول):</span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
              {tableNames.map((tbl, i) => (
                <span
                  key={tbl}
                  className="text-[11px] font-mono bg-white text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md"
                >
                  {i + 1}. {tbl}
                </span>
              ))}
            </div>
          </div>

          {/* Form to test and connect */}
          <form onSubmit={handleTestAndSave} className="space-y-4 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-800">
              بيانات الاتصال بمشروعك:
            </h4>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Project URL (مثال: https://xyzcompany.supabase.co)
              </label>
              <input
                type="url"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://your-project-id.supabase.co"
                className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Anon Public Key (مفتاح الـ API العام)
              </label>
              <input
                type="password"
                value={anonKey}
                onChange={e => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                dir="ltr"
              />
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  testResult.success
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                إغلاق
              </button>

              <button
                type="submit"
                disabled={isTesting}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
              >
                {isTesting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>جارٍ اختبار الاتصال الحقيقي...</span>
                  </>
                ) : (
                  <span>اختبار الاتصال وحفظ الإعدادات</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
