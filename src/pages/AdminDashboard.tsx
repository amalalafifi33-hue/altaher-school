/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Users,
  GraduationCap,
  Layers,
  BookOpen,
  Calendar,
  CheckSquare,
  Bell,
  FileSpreadsheet,
  FileText,
  ShieldAlert,
  Plus,
  Search,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Clock,
  Printer,
  ChevronRight,
  Filter,
  UserCheck,
  UserX,
  AlertTriangle,
  Building,
} from 'lucide-react';
import { storage } from '../lib/storage';
import { downloadStudentTemplate, parseStudentCsv, exportToCsv } from '../lib/excel-helper';
import { Grade, Section, Subject, Teacher, Student, ApprovalRequest, ScheduleItem } from '../types/database';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'excel-import' | 'teachers' | 'grades-sections' | 'subjects' | 'schedules' | 'approvals' | 'notifications' | 'reports' | 'audit'>('overview');

  const settings = storage.getSettings();
  const students = storage.getStudents();
  const teachers = storage.getTeachers();
  const grades = storage.getGrades();
  const sections = storage.getSections();
  const subjects = storage.getSubjects();
  const schedules = storage.getSchedules();
  const approvals = storage.getApprovals();
  const auditLogs = storage.getAuditLogs();
  const notifications = storage.getNotifications();
  const assessments = storage.getAssessments();
  const gradeRecords = storage.getGradeRecords();
  const attendance = storage.getAttendance();

  // Search and filter states
  const [studentSearch, setStudentSearch] = useState('');
  const [studentGradeFilter, setStudentGradeFilter] = useState('all');
  const [teacherSearch, setTeacherSearch] = useState('');

  // Modals / forms states
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudent, setNewStudent] = useState({
    national_id: '',
    full_name: '',
    parent_phone: '',
    grade_id: grades[0]?.id || '',
    section_id: sections[0]?.id || '',
    gender: 'male' as 'male' | 'female',
  });

  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [newTeacher, setNewTeacher] = useState({
    national_id: '',
    full_name: '',
    phone: '',
    email: '',
    specialization: 'اللغة العربية والتربية الإسلامية',
    assigned_grades: [grades[0]?.id || ''],
    assigned_sections: [sections[0]?.id || ''],
    assigned_subjects: [subjects[0]?.id || ''],
    initialPassword: 'teacher123',
  });

  // Excel import state
  const [importGradeId, setImportGradeId] = useState(grades[3]?.id || grades[0]?.id || '');
  const [importSectionId, setImportSectionId] = useState(sections[0]?.id || '');
  const [importGender, setImportGender] = useState<'boys' | 'girls'>('boys');
  const [excelText, setExcelText] = useState('');
  const [importPreview, setImportPreview] = useState<{ national_id: string; full_name: string; parent_phone: string }[]>([]);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [importResult, setImportResult] = useState<{ total: number; successful: number; failed: number } | null>(null);

  // Approvals return modal
  const [returnModalApprovalId, setReturnModalApprovalId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');

  // Add Schedule Item
  const [newSchedule, setNewSchedule] = useState({
    day_of_week: 'saturday' as ScheduleItem['day_of_week'],
    period_number: 1,
    start_time: '08:00',
    end_time: '08:45',
    grade_id: grades[3]?.id || grades[0]?.id || '',
    section_id: sections[0]?.id || '',
    subject_id: subjects[0]?.id || '',
    teacher_id: teachers[0]?.id || '',
    classroom: 'قاعة 401',
  });
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  // Add Notification
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifTarget, setNotifTarget] = useState<'all' | 'teachers' | 'students' | 'grade'>('all');
  const [notifGradeId, setNotifGradeId] = useState(grades[0]?.id || '');
  const [notifSuccess, setNotifSuccess] = useState(false);

  // Dynamic Class/Section add
  const [newGradeName, setNewGradeName] = useState('');
  const [newGradeOrder, setNewGradeOrder] = useState<number>(grades.length + 1);
  const [newSectionName, setNewSectionName] = useState('');
  const [newSectionGradeId, setNewSectionGradeId] = useState(grades[0]?.id || '');
  const [newSectionGender, setNewSectionGender] = useState<'boys' | 'girls'>('boys');

  // KPI Calculations
  const totalStudents = students.length;
  const boysCount = students.filter(s => s.gender === 'male').length;
  const girlsCount = students.filter(s => s.gender === 'female').length;
  const pendingApprovalsCount = approvals.filter(a => a.status === 'pending').length;
  const totalPresentToday = attendance.filter(a => a.status === 'present').length;
  const attendanceRate = attendance.length > 0 ? Math.round((totalPresentToday / attendance.length) * 100) : 96;

  // Handlers
  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const res = storage.addStudent(newStudent);
    if (res.success) {
      setShowAddStudentModal(false);
      setNewStudent({
        national_id: '',
        full_name: '',
        parent_phone: '',
        grade_id: grades[0]?.id || '',
        section_id: sections[0]?.id || '',
        gender: 'male',
      });
    } else {
      alert(res.message);
    }
  };

  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const res = storage.addTeacher(newTeacher);
    if (res.success) {
      setShowAddTeacherModal(false);
      setNewTeacher({
        national_id: '',
        full_name: '',
        phone: '',
        email: '',
        specialization: '',
        assigned_grades: [grades[0]?.id || ''],
        assigned_sections: [sections[0]?.id || ''],
        assigned_subjects: [subjects[0]?.id || ''],
        initialPassword: 'teacher123',
      });
    } else {
      alert(res.message);
    }
  };

  const handleParseExcel = () => {
    setImportResult(null);
    const parsed = parseStudentCsv(excelText);
    setImportPreview(parsed.records);
    setImportErrors(parsed.errors);
  };

  const handleConfirmImport = () => {
    if (importPreview.length === 0) return;
    const res = storage.bulkImportStudents(
      importPreview,
      importGradeId,
      importSectionId,
      importGender,
      'students_import.csv'
    );
    setImportResult({
      total: res.total,
      successful: res.successful,
      failed: res.failed,
    });
    setImportErrors(res.errors);
    setImportPreview([]);
    setExcelText('');
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    setScheduleError(null);
    const res = storage.addScheduleItem(newSchedule);
    if (!res.success) {
      setScheduleError(res.message);
    } else {
      setScheduleError(null);
    }
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle || !notifMessage) return;
    storage.addNotification({
      title: notifTitle,
      message: notifMessage,
      target_type: notifTarget,
      target_id: notifTarget === 'grade' ? notifGradeId : undefined,
    });
    setNotifSuccess(true);
    setNotifTitle('');
    setNotifMessage('');
    setTimeout(() => setNotifSuccess(false), 4000);
  };

  // Helper getters
  const getGradeName = (id?: string) => grades.find(g => g.id === id)?.name_ar || '-';
  const getSectionName = (id?: string) => sections.find(s => s.id === id)?.name_ar || '-';
  const getSubjectName = (id?: string) => subjects.find(s => s.id === id)?.name_ar || '-';
  const getTeacherName = (id?: string) => teachers.find(t => t.id === id)?.full_name || '-';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <Building className="w-4 h-4" />
            <span>لوحة تحكم الإدارة العامة • مدرسة الطاهر التعليمية</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-['Tajawal']">
            إدارة المنصة والعمليات الأكاديمية
          </h1>
          <p className="text-xs text-emerald-100">
            المدير العام: {settings.principalName} | نظام الصفوف (1 - 9) وقاعدة بيانات 31 جدول
          </p>
        </div>

        <div className="flex items-center gap-2">
          {pendingApprovalsCount > 0 && (
            <button
              onClick={() => setActiveTab('approvals')}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs transition-colors flex items-center gap-2 shadow-md cursor-pointer animate-pulse"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>{pendingApprovalsCount} طلبات اعتماد معلقة!</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200">
        {[
          { id: 'overview', label: 'المؤشرات الرئيسية', icon: Layers },
          { id: 'students', label: 'إدارة الطلاب', icon: Users },
          { id: 'excel-import', label: 'استيراد Excel', icon: FileSpreadsheet },
          { id: 'teachers', label: 'إدارة المعلمين', icon: GraduationCap },
          { id: 'grades-sections', label: 'الصفوف والشعب', icon: Building },
          { id: 'subjects', label: 'المساقات الدراسية', icon: BookOpen },
          { id: 'schedules', label: 'الجداول الأسبوعية', icon: Calendar },
          { id: 'approvals', label: `مركز الاعتمادات (${pendingApprovalsCount})`, icon: CheckSquare },
          { id: 'notifications', label: 'إرسال الإشعارات', icon: Bell },
          { id: 'reports', label: 'التقارير الأكاديمية', icon: FileText },
          { id: 'audit', label: 'سجل التدقيق الإداري', icon: ShieldAlert },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 1. OVERVIEW TAB */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold">إجمالي الطلاب</span>
                <Users className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-800 font-mono">{totalStudents}</div>
              <div className="text-[11px] text-slate-500 mt-1 flex gap-2">
                <span className="text-emerald-700 font-bold">{boysCount} بنين</span>
                <span>•</span>
                <span className="text-teal-700 font-bold">{girlsCount} بنات</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold">الهيئة التدريسية</span>
                <GraduationCap className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-black text-slate-800 font-mono">{teachers.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                موزعون على {subjects.length} مساقات
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold">الصفوف والشعب</span>
                <Building className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-2xl font-black text-slate-800 font-mono">{grades.length} صفوف</div>
              <div className="text-[11px] text-slate-500 mt-1">
                تضم {sections.length} شعبة دراسية
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold">طلبات الاعتماد المعلقة</span>
                <CheckSquare className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-black text-amber-600 font-mono">{pendingApprovalsCount}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                علامات ومحتوى بانتظار الموافقة
              </div>
            </div>
          </div>

          {/* Visual Breakdown Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Shifts & Attendance */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-800">حالة الدوام والمناوبات</h3>
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100">
                  <div className="flex justify-between items-center text-xs font-bold text-emerald-900 mb-1">
                    <span>شعبة البنين (السبت، الاثنين، الأربعاء)</span>
                    <span>{boysCount} طالب</span>
                  </div>
                  <div className="w-full bg-emerald-200 rounded-full h-2">
                    <div className="bg-emerald-600 h-2 rounded-full" style={{ width: `${(boysCount / Math.max(totalStudents, 1)) * 100}%` }}></div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-teal-50 border border-teal-100">
                  <div className="flex justify-between items-center text-xs font-bold text-teal-900 mb-1">
                    <span>شعبة البنات (الأحد، الثلاثاء، الخميس)</span>
                    <span>{girlsCount} طالبة</span>
                  </div>
                  <div className="w-full bg-teal-200 rounded-full h-2">
                    <div className="bg-teal-600 h-2 rounded-full" style={{ width: `${(girlsCount / Math.max(totalStudents, 1)) * 100}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="text-slate-500">متوسط نسبة الحضور التراكمي:</span>
                <span className="font-black text-emerald-600 font-mono text-sm">{attendanceRate}%</span>
              </div>
            </div>

            {/* Recent Pending Approvals Quick List */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">
                  آخر طلبات الاعتماد المقدمة من المعلمين
                </h3>
                <button
                  onClick={() => setActiveTab('approvals')}
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-bold"
                >
                  عرض الكل ({approvals.length})
                </button>
              </div>

              {approvals.slice(0, 3).map(app => (
                <div
                  key={app.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-800">{app.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      مقدم الطلب: {app.submitted_by_name} • {new Date(app.created_at).toLocaleDateString('ar-EG')}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                        app.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : app.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {app.status === 'pending' ? 'معلق' : app.status === 'approved' ? 'معتمد' : 'مرفوض'}
                    </span>
                    {app.status === 'pending' && (
                      <button
                        onClick={() => storage.resolveApproval(app.id, 'approve')}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                      >
                        اعتماد
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. STUDENTS MANAGEMENT TAB */}
      {/* ========================================================================= */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex flex-1 items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <input
                  type="text"
                  value={studentSearch}
                  onChange={e => setStudentSearch(e.target.value)}
                  placeholder="بحث باسم الطالب أو رقم الهوية..."
                  className="w-full text-xs px-3.5 py-2.5 pr-9 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>

              <select
                value={studentGradeFilter}
                onChange={e => setStudentGradeFilter(e.target.value)}
                className="text-xs px-3 py-2.5 rounded-2xl border border-slate-200 bg-white text-slate-700 font-semibold"
              >
                <option value="all">جميع الصفوف (1-9)</option>
                {grades.map(g => (
                  <option key={g.id} value={g.id}>{g.name_ar}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('excel-import')}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>استيراد جماعي من Excel</span>
              </button>

              <button
                onClick={() => setShowAddStudentModal(true)}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة طالب فردي</span>
              </button>
            </div>
          </div>

          {/* Students Table */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th className="py-3.5 px-4">رقم الهوية</th>
                    <th className="py-3.5 px-4">اسم الطالب</th>
                    <th className="py-3.5 px-4">الصف والشعبة</th>
                    <th className="py-3.5 px-4">الجنس والدوام</th>
                    <th className="py-3.5 px-4">هاتف ولي الأمر</th>
                    <th className="py-3.5 px-4">حالة الحساب</th>
                    <th className="py-3.5 px-4 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students
                    .filter(s => {
                      const matchSearch = s.full_name.includes(studentSearch) || s.national_id.includes(studentSearch);
                      const matchGrade = studentGradeFilter === 'all' || s.grade_id === studentGradeFilter;
                      return matchSearch && matchGrade;
                    })
                    .map(student => (
                      <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-800" dir="ltr">
                          {student.national_id}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {student.full_name}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          {getGradeName(student.grade_id)} - {getSectionName(student.section_id)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              student.gender === 'male'
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-teal-50 text-teal-800'
                            }`}
                          >
                            {student.gender === 'male' ? 'بنين (سبت/اثنين/أربعاء)' : 'بنات (أحد/ثلاثاء/خميس)'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600" dir="ltr">
                          {student.parent_phone}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              student.is_active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {student.is_active ? 'نشط' : 'موقوف'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => storage.toggleStudentStatus(student.id)}
                              className={`p-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                                student.is_active
                                  ? 'text-rose-600 hover:bg-rose-50'
                                  : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                              title={student.is_active ? 'إيقاف الحساب' : 'إعادة تفعيل الحساب'}
                            >
                              {student.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                            </button>

                            <button
                              onClick={() => {
                                const nextSec = sections.find(s => s.grade_id === student.grade_id && s.id !== student.section_id);
                                if (nextSec) {
                                  storage.transferStudent(student.id, student.grade_id, nextSec.id);
                                } else {
                                  alert('لا توجد شعبة بديلة في نفس الصف حالياً.');
                                }
                              }}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                              title="نقل إلى شعبة أخرى"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Student Modal */}
          {showAddStudentModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
                <h3 className="text-base font-bold text-slate-800 mb-4">
                  إضافة طالب جديد وإنشاء حسابه تلقائياً
                </h3>
                <form onSubmit={handleCreateStudent} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      رقم الهوية الوطنية (يُحفظ كنص مع الأصفار الأولى):
                    </label>
                    <input
                      type="text"
                      value={newStudent.national_id}
                      onChange={e => setNewStudent({ ...newStudent, national_id: e.target.value })}
                      placeholder="0401234567"
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">الاسم الرباعي للطالب:</label>
                    <input
                      type="text"
                      value={newStudent.full_name}
                      onChange={e => setNewStudent({ ...newStudent, full_name: e.target.value })}
                      placeholder="محمد عبد الله خليل رضوان"
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">رقم هاتف ولي الأمر:</label>
                    <input
                      type="text"
                      value={newStudent.parent_phone}
                      onChange={e => setNewStudent({ ...newStudent, parent_phone: e.target.value })}
                      placeholder="0599123456"
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                      dir="ltr"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">الصف الدراسي:</label>
                      <select
                        value={newStudent.grade_id}
                        onChange={e => setNewStudent({ ...newStudent, grade_id: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      >
                        {grades.map(g => (
                          <option key={g.id} value={g.id}>{g.name_ar}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">الشعبة:</label>
                      <select
                        value={newStudent.section_id}
                        onChange={e => setNewStudent({ ...newStudent, section_id: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      >
                        {sections.filter(s => s.grade_id === newStudent.grade_id).map(s => (
                          <option key={s.id} value={s.id}>{s.name_ar}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">الجنس ونظام الدوام:</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          checked={newStudent.gender === 'male'}
                          onChange={() => setNewStudent({ ...newStudent, gender: 'male' })}
                        />
                        <span>ذكر (دوام السبت، الاثنين، الأربعاء)</span>
                      </label>

                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          checked={newStudent.gender === 'female'}
                          onChange={() => setNewStudent({ ...newStudent, gender: 'female' })}
                        />
                        <span>أنثى (دوام الأحد، الثلاثاء، الخميس)</span>
                      </label>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 border border-slate-200">
                    سيتم تعيين كلمة المرور الأولية الموحدة <b>123456</b> تلقائياً، وإجبار الطالب على تغييرها عند أول دخول.
                  </div>

                  <div className="flex justify-end gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowAddStudentModal(false)}
                      className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                    >
                      حفظ وإنشاء الحساب
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. EXCEL IMPORT TAB */}
      {/* ========================================================================= */}
      {activeTab === 'excel-import' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-lg font-black text-slate-800 font-['Tajawal']">
                أداة الاستيراد الجماعي للطلاب من Excel / CSV
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                تتضمن 3 أعمدة فقط: [رقم الهوية، اسم الطالب، رقم هاتف ولي الأمر]
              </p>
            </div>

            <button
              onClick={downloadStudentTemplate}
              className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Download className="w-4 h-4" />
              <span>تنزيل نموذج Excel الفارغ (3 أعمدة)</span>
            </button>
          </div>

          {/* Import Controls: Grade, Section, Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">الصف المستهدف:</label>
              <select
                value={importGradeId}
                onChange={e => setImportGradeId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                {grades.map(g => (
                  <option key={g.id} value={g.id}>{g.name_ar}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">الشعبة الصفية:</label>
              <select
                value={importSectionId}
                onChange={e => setImportSectionId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                {sections.filter(s => s.grade_id === importGradeId).map(s => (
                  <option key={s.id} value={s.id}>{s.name_ar}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">جنس الطلاب ونظام الدوام:</label>
              <select
                value={importGender}
                onChange={e => setImportGender(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="boys">بنين (دوام السبت، الاثنين، الأربعاء)</option>
                <option value="girls">بنات (دوام الأحد، الثلاثاء، الخميس)</option>
              </select>
            </div>
          </div>

          {/* Text Area for copy paste / upload */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700">
                الصق محتوى ملف Excel هنا (أو الصق أسطر الـ CSV):
              </label>
              <button
                onClick={() => {
                  setExcelText(`0409988771,عمر يوسف الصالح,0599112233
0409988772,بلال خالد الأحمد,0599445566
0409988773,فادي سمير النجار,0599778899`);
                }}
                className="text-xs text-emerald-600 hover:underline font-semibold"
              >
                تعبئة بيانات تجريبية سريعة
              </button>
            </div>
            <textarea
              value={excelText}
              onChange={e => setExcelText(e.target.value)}
              placeholder={`رقم الهوية,اسم الطالب,رقم هاتف ولي الأمر
0401122334,أحمد محمد الخالدي,0599111222
0401122335,سالم عبد الرحمن الزهراني,0599333444`}
              rows={5}
              className="w-full text-xs font-mono p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              dir="ltr"
            ></textarea>

            <button
              onClick={handleParseExcel}
              disabled={!excelText.trim()}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>فحص ومعاينة البيانات قبل الاستيراد</span>
            </button>
          </div>

          {/* Validation Errors Box */}
          {importErrors.length > 0 && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-1.5 text-xs text-rose-800">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>تنبيهات وأخطاء تم اكتشافها في البيانات:</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-rose-700">
                {importErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Import Result Notification */}
          {importResult && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <span className="font-bold">اكتملت عملية الاستيراد: </span>
                تم بنجاح تسجيل {importResult.successful} طالب من أصل {importResult.total}، مع تعيين كلمة المرور الأولية 123456 وإنشاء ملفاتهم وحساباتهم تلقائياً.
              </div>
            </div>
          )}

          {/* Preview Table */}
          {importPreview.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800">
                  معاينة السجلات الجاهزة للاستيراد ({importPreview.length} طالب):
                </h3>

                <button
                  onClick={handleConfirmImport}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  تأكيد الاستيراد وإنشاء الحسابات الآن
                </button>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                <table className="w-full text-right">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="p-3">#</th>
                      <th className="p-3">رقم الهوية</th>
                      <th className="p-3">اسم الطالب</th>
                      <th className="p-3">رقم هاتف ولي الأمر</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {importPreview.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-3 font-mono text-slate-400">{idx + 1}</td>
                        <td className="p-3 font-mono font-bold" dir="ltr">{row.national_id}</td>
                        <td className="p-3 font-bold">{row.full_name}</td>
                        <td className="p-3 font-mono" dir="ltr">{row.parent_phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. TEACHERS MANAGEMENT TAB */}
      {/* ========================================================================= */}
      {activeTab === 'teachers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <input
                type="text"
                value={teacherSearch}
                onChange={e => setTeacherSearch(e.target.value)}
                placeholder="بحث باسم المعلم أو التخصص..."
                className="w-full text-xs px-3.5 py-2.5 pr-9 rounded-2xl border border-slate-200 bg-white"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            </div>

            <button
              onClick={() => setShowAddTeacherModal(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة معلم جديد</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teachers
              .filter(t => t.full_name.includes(teacherSearch) || t.specialization.includes(teacherSearch))
              .map(teacher => (
                <div key={teacher.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">{teacher.full_name}</h3>
                      <p className="text-xs text-blue-600 font-semibold">{teacher.specialization}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                    <div className="flex justify-between">
                      <span className="text-slate-400">رقم الهوية:</span>
                      <span className="font-mono font-bold" dir="ltr">{teacher.national_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">رقم الهاتف:</span>
                      <span className="font-mono" dir="ltr">{teacher.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">المساقات المسندة:</span>
                      <span className="font-bold">{teacher.assigned_subjects.map(s => getSubjectName(s)).join('، ')}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-100">
                    <span className="text-slate-400">حالة الحساب:</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${teacher.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                      {teacher.is_active ? 'نشط' : 'موقوف'}
                    </span>
                  </div>
                </div>
              ))}
          </div>

          {/* Add Teacher Modal */}
          {showAddTeacherModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
                <h3 className="text-base font-bold text-slate-800 mb-4">
                  إضافة معلم جديد إلى الهيئة التدريسية
                </h3>
                <form onSubmit={handleCreateTeacher} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">الاسم الرباعي للمعلم:</label>
                    <input
                      type="text"
                      value={newTeacher.full_name}
                      onChange={e => setNewTeacher({ ...newTeacher, full_name: e.target.value })}
                      placeholder="أ. حسام محمد عيسى النجار"
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">رقم الهوية الوطنية:</label>
                      <input
                        type="text"
                        value={newTeacher.national_id}
                        onChange={e => setNewTeacher({ ...newTeacher, national_id: e.target.value })}
                        placeholder="200000005"
                        required
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">رقم الهاتف:</label>
                      <input
                        type="text"
                        value={newTeacher.phone}
                        onChange={e => setNewTeacher({ ...newTeacher, phone: e.target.value })}
                        placeholder="0599111222"
                        required
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">التخصص والدرجة العلمية:</label>
                    <input
                      type="text"
                      value={newTeacher.specialization}
                      onChange={e => setNewTeacher({ ...newTeacher, specialization: e.target.value })}
                      placeholder="بكالوريوس رياضيات وأساليب تدريس"
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">كلمة المرور الأولية:</label>
                    <input
                      type="text"
                      value={newTeacher.initialPassword}
                      onChange={e => setNewTeacher({ ...newTeacher, initialPassword: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowAddTeacherModal(false)}
                      className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                    >
                      حفظ وإنشاء حساب المعلم
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. GRADES & SECTIONS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'grades-sections' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Add Section */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-800">إضافة شعبة جديدة</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">الصف:</label>
                  <select
                    value={newSectionGradeId}
                    onChange={e => setNewSectionGradeId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    {grades.map(g => (
                      <option key={g.id} value={g.id}>{g.name_ar}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">اسم الشعبة:</label>
                  <input
                    type="text"
                    value={newSectionName}
                    onChange={e => setNewSectionName(e.target.value)}
                    placeholder="مثال: شعبة (ج)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الجنس والمناوبة:</label>
                  <select
                    value={newSectionGender}
                    onChange={e => setNewSectionGender(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    <option value="boys">بنين (السبت، الاثنين، الأربعاء)</option>
                    <option value="girls">بنات (الأحد، الثلاثاء، الخميس)</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    if (!newSectionName) return;
                    storage.addSection(newSectionGradeId, newSectionName, newSectionGender);
                    setNewSectionName('');
                  }}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  إضافة الشعبة
                </button>
              </div>
            </div>

            {/* Shift Rules Info */}
            <div className="bg-emerald-50 rounded-3xl p-6 border border-emerald-100 space-y-3 text-xs text-emerald-950">
              <h3 className="text-sm font-bold text-emerald-900">نظام المناوبات المعمول به</h3>
              <p className="leading-relaxed">
                تنقسم أيام الأسبوع في مدرسة الطاهر التعليمية بالتناوب العادل لخدمة الطلاب والطالبات:
              </p>
              <div className="bg-white p-3.5 rounded-2xl border border-emerald-200 space-y-2">
                <div className="font-bold text-emerald-800">
                  • السبت، الاثنين، الأربعاء: دوام البنين بجميع المراحل.
                </div>
                <div className="font-bold text-teal-800">
                  • الأحد، الثلاثاء، الخميس: دوام البنات بجميع المراحل.
                </div>
                <div className="text-slate-500 text-[11px]">
                  • الجمعة: عطلة أسبوعية رسمية.
                </div>
              </div>
            </div>
          </div>

          {/* Grades & Sections List */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-800">قائمة الصفوف والشعب الحالية:</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {grades.map(g => {
                const gradeSecs = sections.filter(s => s.grade_id === g.id);
                return (
                  <div key={g.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="font-bold text-slate-900 flex justify-between">
                      <span>{g.name_ar}</span>
                      <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded">المستوى {g.level_order}</span>
                    </div>
                    <div className="space-y-1">
                      {gradeSecs.map(s => (
                        <div key={s.id} className="flex justify-between items-center text-slate-600 text-[11px]">
                          <span>{s.name_ar}</span>
                          <span className={s.gender === 'boys' ? 'text-emerald-700 font-bold' : 'text-teal-700 font-bold'}>
                            {s.gender === 'boys' ? 'بنين' : 'بنات'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. SUBJECTS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'subjects' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {subjects.map(sub => (
              <div key={sub.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold" style={{ backgroundColor: sub.color }}>
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">{sub.name_ar}</h3>
                  <span className="text-xs font-mono text-slate-400">الكود: {sub.code}</span>
                </div>
                <div className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                  يطبق على: {sub.applicable_grades.length} صفوف دراسية
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. SCHEDULES TAB */}
      {/* ========================================================================= */}
      {activeTab === 'schedules' && (
        <div className="space-y-6">
          {/* Add Schedule Form */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800">إضافة حصة جديدة في الجدول الأسبوعي</h3>

            <form onSubmit={handleAddSchedule} className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اليوم:</label>
                <select
                  value={newSchedule.day_of_week}
                  onChange={e => setNewSchedule({ ...newSchedule, day_of_week: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  <option value="saturday">السبت (بنين)</option>
                  <option value="sunday">الأحد (بنات)</option>
                  <option value="monday">الاثنين (بنين)</option>
                  <option value="tuesday">الثلاثاء (بنات)</option>
                  <option value="wednesday">الأربعاء (بنين)</option>
                  <option value="thursday">الخميس (بنات)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الحصة:</label>
                <select
                  value={newSchedule.period_number}
                  onChange={e => setNewSchedule({ ...newSchedule, period_number: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {[1, 2, 3, 4, 5, 6].map(p => (
                    <option key={p} value={p}>الحصة {p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الصف:</label>
                <select
                  value={newSchedule.grade_id}
                  onChange={e => setNewSchedule({ ...newSchedule, grade_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {grades.map(g => (
                    <option key={g.id} value={g.id}>{g.name_ar}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">المادة:</label>
                <select
                  value={newSchedule.subject_id}
                  onChange={e => setNewSchedule({ ...newSchedule, subject_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name_ar}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">المعلم:</label>
                <select
                  value={newSchedule.teacher_id}
                  onChange={e => setNewSchedule({ ...newSchedule, teacher_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.full_name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  إدراج في الجدول
                </button>
              </div>
            </form>

            {scheduleError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{scheduleError}</span>
              </div>
            )}
          </div>

          {/* Schedule Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 overflow-hidden shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800">الحصص المجدولة حالياً:</h3>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة الجدول</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">اليوم</th>
                    <th className="p-3">الحصة والوقت</th>
                    <th className="p-3">الصف والشعبة</th>
                    <th className="p-3">المساق</th>
                    <th className="p-3">المعلم</th>
                    <th className="p-3 text-center">حذف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schedules.map(sch => (
                    <tr key={sch.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-800">
                        {sch.day_of_week === 'saturday' ? 'السبت' : sch.day_of_week === 'sunday' ? 'الأحد' : sch.day_of_week === 'monday' ? 'الاثنين' : sch.day_of_week === 'tuesday' ? 'الثلاثاء' : sch.day_of_week === 'wednesday' ? 'الأربعاء' : 'الخميس'}
                      </td>
                      <td className="p-3 font-mono">الحصة {sch.period_number} ({sch.start_time} - {sch.end_time})</td>
                      <td className="p-3">{getGradeName(sch.grade_id)} - {getSectionName(sch.section_id)}</td>
                      <td className="p-3 font-bold text-emerald-800">{getSubjectName(sch.subject_id)}</td>
                      <td className="p-3">{getTeacherName(sch.teacher_id)}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => storage.deleteScheduleItem(sch.id)}
                          className="text-rose-600 hover:text-rose-800 text-xs font-bold"
                        >
                          إلغاء
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. APPROVALS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-800">
              مركز الاعتمادات الإداري الموحد (العلامات، المحتوى، والمشاركات)
            </h2>
            <p className="text-xs text-slate-500">
              وفق سياسة النشر، لا يظهر أي محتوى أو دفتر علامات للطلاب أو الزوار قبل اعتماده رسمياً من الإدارة.
            </p>

            <div className="space-y-3">
              {approvals.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  لا توجد طلبات اعتماد معلقة حالياً.
                </div>
              ) : (
                approvals.map(app => (
                  <div
                    key={app.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-emerald-300 transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          {app.target_entity_type === 'grade_book' ? 'دفتر علامات' : app.target_entity_type === 'content' ? 'محتوى تعليمي' : 'ترشيح'}
                        </span>
                        <h3 className="text-sm font-bold text-slate-800 mt-1">{app.title}</h3>
                        <p className="text-xs text-slate-500">{app.description}</p>
                      </div>

                      <div className="text-xs text-slate-400 shrink-0">
                        مقدم الطلب: <b className="text-slate-700">{app.submitted_by_name}</b> <br />
                        التاريخ: {new Date(app.created_at).toLocaleDateString('ar-EG')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${app.status === 'pending' ? 'bg-amber-100 text-amber-800' : app.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        الحالة: {app.status === 'pending' ? 'بانتظار الاعتماد' : app.status === 'approved' ? 'معتمد ومنشور' : 'تم الرفض / الإرجاع'}
                      </span>

                      {app.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => storage.resolveApproval(app.id, 'approve')}
                            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                          >
                            اعتماد ونشر
                          </button>
                          <button
                            onClick={() => {
                              const reason = prompt('أدخل سبب إرجاع الطلب للمعلم للتعديل:');
                              if (reason) storage.resolveApproval(app.id, 'return', reason);
                            }}
                            className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold cursor-pointer"
                          >
                            إرجاع للتعديل
                          </button>
                          <button
                            onClick={() => storage.resolveApproval(app.id, 'reject')}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold cursor-pointer"
                          >
                            رفض
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. NOTIFICATIONS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'notifications' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <h2 className="text-base font-bold text-slate-800">
            بث الإشعارات والتعميمات الإدارية
          </h2>

          <form onSubmit={handleSendNotification} className="max-w-xl space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">عنوان الإشعار:</label>
              <input
                type="text"
                value={notifTitle}
                onChange={e => setNotifTitle(e.target.value)}
                placeholder="مثال: موعد اختبارات نصف الفصل الدراسي"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">الفئة المستهدفة:</label>
              <select
                value={notifTarget}
                onChange={e => setNotifTarget(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
              >
                <option value="all">جميع المستخدمين (طلاب ومعلمون)</option>
                <option value="students">جميع الطلاب فقط</option>
                <option value="teachers">الهيئة التدريسية فقط</option>
                <option value="grade">صف دراسي محدد</option>
              </select>
            </div>

            {notifTarget === 'grade' && (
              <div>
                <label className="block font-bold text-slate-700 mb-1">اختر الصف:</label>
                <select
                  value={notifGradeId}
                  onChange={e => setNotifGradeId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                >
                  {grades.map(g => (
                    <option key={g.id} value={g.id}>{g.name_ar}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">نص الإشعار:</label>
              <textarea
                value={notifMessage}
                onChange={e => setNotifMessage(e.target.value)}
                placeholder="اكتب تفاصيل الإشعار هنا..."
                rows={4}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
              ></textarea>
            </div>

            {notifSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold">
                تم بث الإشعار بنجاح لجميع الفئات المحددة!
              </div>
            )}

            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer"
            >
              إرسال الإشعار الآن
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 10. REPORTS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <h2 className="text-base font-bold text-slate-800">
            التقارير الأكاديمية والإحصائية الشاملة
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h3 className="text-xs font-bold text-slate-800">تقرير بيانات الطلاب والصفوف</h3>
              <p className="text-[11px] text-slate-500">
                يشمل أرقام الهويات، الصفوف، الشعب، وهواتف أولياء الأمور وحالة الحساب.
              </p>
              <button
                onClick={() => {
                  const headers = ['رقم الهوية', 'اسم الطالب', 'الصف', 'الشعبة', 'الجنس', 'هاتف ولي الأمر', 'الحالة'];
                  const rows = students.map(s => [
                    s.national_id,
                    s.full_name,
                    getGradeName(s.grade_id),
                    getSectionName(s.section_id),
                    s.gender === 'male' ? 'ذكر' : 'أنثى',
                    s.parent_phone,
                    s.is_active ? 'نشط' : 'موقوف',
                  ]);
                  exportToCsv('تقرير_الطلاب_مدرسة_الطاهر', headers, rows);
                }}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>تصدير تقرير الطلاب (Excel/CSV)</span>
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h3 className="text-xs font-bold text-slate-800">تقرير العلامات والتحصيل</h3>
              <p className="text-[11px] text-slate-500">
                سجل التقييمات المعتمدة ودرجات الطلاب ونسب النجاح والدرجات العظمى.
              </p>
              <button
                onClick={() => {
                  const headers = ['اسم الطالب', 'التقييم', 'الدرجة', 'الدرجة العظمى', 'الملاحظات'];
                  const rows = gradeRecords.map(r => {
                    const st = students.find(s => s.id === r.student_id);
                    const asm = assessments.find(a => a.id === r.assessment_id);
                    return [st?.full_name || '-', asm?.title || '-', r.score, r.max_score, r.teacher_feedback || '-'];
                  });
                  exportToCsv('تقرير_العلامات_مدرسة_الطاهر', headers, rows);
                }}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>تصدير تقرير العلامات (Excel/CSV)</span>
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h3 className="text-xs font-bold text-slate-800">تقرير الحضور والغياب</h3>
              <p className="text-[11px] text-slate-500">
                سجلات الحضور اليومية ونسب الالتزام بحسب الشعبة ومناوبة البنين/البنات.
              </p>
              <button
                onClick={() => {
                  const headers = ['التاريخ', 'اسم الطالب', 'الحالة', 'السبب'];
                  const rows = attendance.map(a => {
                    const st = students.find(s => s.id === a.student_id);
                    return [a.date, st?.full_name || '-', a.status === 'present' ? 'حاضر' : a.status === 'absent' ? 'غائب' : a.status === 'late' ? 'متأخر' : 'بعذر', a.reason || '-'];
                  });
                  exportToCsv('تقرير_الحضور_مدرسة_الطاهر', headers, rows);
                }}
                className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>تصدير تقرير الحضور (Excel/CSV)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 11. AUDIT LOGS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800">
            سجل التدقيق الإداري والعمليات الحساسة (Audit Log)
          </h2>
          <p className="text-xs text-slate-500">
            يسجل النظام آلياً هوية منفذ العملية، الوقت بالتفصيل، ونوع الإجراء وفقاً لمتطلبات الحوكمة والأمن السيبراني.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">الوقت والتاريخ</th>
                  <th className="p-3">المستخدم والمنصب</th>
                  <th className="p-3">الإجراء</th>
                  <th className="p-3">الكيان</th>
                  <th className="p-3">التفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono text-slate-400">
                      {new Date(log.timestamp).toLocaleDateString('ar-EG', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="p-3 font-bold text-slate-800">
                      {log.user_name} ({log.user_role})
                    </td>
                    <td className="p-3 font-bold text-emerald-800">{log.action}</td>
                    <td className="p-3 font-mono text-slate-500">{log.entity_type}</td>
                    <td className="p-3 text-slate-600">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
