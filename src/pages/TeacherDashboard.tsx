/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  GraduationCap,
  Calendar,
  Users,
  BookOpen,
  FileCheck2,
  FilePlus,
  HelpCircle,
  Award,
  MessageSquare,
  Plus,
  CheckCircle,
  Clock,
  Send,
  AlertTriangle,
  Upload,
} from 'lucide-react';
import { storage } from '../lib/storage';
import { AssessmentType, ContentType } from '../types/database';

export const TeacherDashboard: React.FC = () => {
  const auth = storage.getAuthState();
  const currentTeacher = storage.getTeachers().find(t => t.national_id === auth.user?.national_id) || storage.getTeachers()[0];

  const grades = storage.getGrades();
  const sections = storage.getSections();
  const subjects = storage.getSubjects();
  const allStudents = storage.getStudents();
  const schedules = storage.getSchedules().filter(s => s.teacher_id === currentTeacher.id);
  const assessments = storage.getAssessments().filter(a => a.teacher_id === currentTeacher.id);
  const gradeRecords = storage.getGradeRecords();
  const homework = storage.getHomework().filter(h => h.teacher_id === currentTeacher.id);
  const submissions = storage.getSubmissions();
  const exams = storage.getExams().filter(e => e.teacher_id === currentTeacher.id);
  const contents = storage.getContent().filter(c => c.teacher_id === currentTeacher.id);
  const messages = storage.getMessages(auth.user?.id);

  // Active section tab
  const [activeTab, setActiveTab] = useState<'schedule' | 'students' | 'gradebook' | 'content' | 'homework' | 'exams' | 'star-nomination' | 'messages'>('gradebook');

  // Filter students to teacher's assigned sections
  const assignedStudents = allStudents.filter(s => currentTeacher.assigned_sections.includes(s.section_id));

  // 1. Gradebook Creation State
  const [showNewAssessmentModal, setShowNewAssessmentModal] = useState(false);
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [assessmentType, setAssessmentType] = useState<AssessmentType>('written');
  const [assessmentMaxScore, setAssessmentMaxScore] = useState(20);
  const [assessmentSectionId, setAssessmentSectionId] = useState(currentTeacher.assigned_sections[0] || '');
  const [studentScores, setStudentScores] = useState<Record<string, { score: number; feedback: string }>>({});

  // 2. Content Upload State
  const [contentTitle, setContentTitle] = useState('');
  const [contentDesc, setContentDesc] = useState('');
  const [contentType, setContentType] = useState<ContentType>('worksheet');
  const [contentUnit, setContentUnit] = useState('الوحدة الأولى: البداية');
  const [contentLesson, setContentLesson] = useState('الدرس الأول');
  const [contentUrl, setContentUrl] = useState('');
  const [contentSuccess, setContentSuccess] = useState(false);

  // 3. Homework State
  const [hwTitle, setHwTitle] = useState('');
  const [hwDesc, setHwDesc] = useState('');
  const [hwDueDate, setHwDueDate] = useState('2026-11-15T23:59');
  const [hwMaxScore, setHwMaxScore] = useState(10);
  const [hwSectionId, setHwSectionId] = useState(currentTeacher.assigned_sections[0] || '');
  const [hwSuccess, setHwSuccess] = useState(false);

  // 4. Grading Homework State
  const [selectedSubm, setSelectedSubm] = useState<string | null>(null);
  const [gradingScore, setGradingScore] = useState<number>(10);
  const [gradingFeedback, setGradingFeedback] = useState<string>('عمل ممتاز ومرتب!');

  // 5. Star of week nomination state
  const [starStudentId, setStarStudentId] = useState(assignedStudents[0]?.id || '');
  const [starReasonCategory, setStarReasonCategory] = useState('التفوق الدراسي والاجتهاد الدائم');
  const [starCustomReason, setStarCustomReason] = useState('');
  const [starSuccess, setStarSuccess] = useState(false);

  // 6. Messaging
  const [msgReceiverId, setMsgReceiverId] = useState(assignedStudents[0]?.profile_id || '');
  const [msgText, setMsgText] = useState('');

  // Handlers
  const handleCreateAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessmentTitle) return;

    const targetSection = sections.find(s => s.id === assessmentSectionId);
    const targetStudents = allStudents.filter(s => s.section_id === assessmentSectionId);

    const gradesMap = targetStudents.map(st => ({
      student_id: st.id,
      score: studentScores[st.id]?.score || 0,
      teacher_feedback: studentScores[st.id]?.feedback || 'تقييم جيد',
    }));

    storage.createAssessment({
      title: assessmentTitle,
      subject_id: currentTeacher.assigned_subjects[0] || 'sub-math',
      grade_id: targetSection?.grade_id || 'grade-4',
      section_id: assessmentSectionId,
      teacher_id: currentTeacher.id,
      type: assessmentType,
      max_score: assessmentMaxScore,
      date: new Date().toISOString().split('T')[0],
      notes: 'تم رصد التقييم وإرساله للاعتماد',
    }, gradesMap);

    setShowNewAssessmentModal(false);
    setAssessmentTitle('');
    setStudentScores({});
  };

  const handleUploadContent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentTitle) return;
    storage.addContent({
      title: contentTitle,
      description: contentDesc,
      subject_id: currentTeacher.assigned_subjects[0] || 'sub-math',
      grade_id: currentTeacher.assigned_grades[0] || 'grade-4',
      teacher_id: currentTeacher.id,
      content_type: contentType,
      unit_name: contentUnit,
      lesson_title: contentLesson,
      external_url: contentUrl,
      is_public: true,
    });
    setContentSuccess(true);
    setContentTitle('');
    setContentDesc('');
    setContentUrl('');
    setTimeout(() => setContentSuccess(false), 4000);
  };

  const handleCreateHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle) return;
    const targetSection = sections.find(s => s.id === hwSectionId);
    storage.addHomework({
      title: hwTitle,
      description: hwDesc,
      subject_id: currentTeacher.assigned_subjects[0] || 'sub-math',
      grade_id: targetSection?.grade_id || 'grade-4',
      section_id: hwSectionId,
      teacher_id: currentTeacher.id,
      due_date: new Date(hwDueDate).toISOString(),
      max_score: hwMaxScore,
    });
    setHwSuccess(true);
    setHwTitle('');
    setHwDesc('');
    setTimeout(() => setHwSuccess(false), 4000);
  };

  const handleNominateStar = (e: React.FormEvent) => {
    e.preventDefault();
    const st = allStudents.find(s => s.id === starStudentId);
    if (!st) return;

    storage.nominateStarOfWeek({
      student_id: st.id,
      student_name: st.full_name,
      grade_id: st.grade_id,
      award_id: 'aw-star',
      award_name: 'نجم الأسبوع الماسي',
      reason: `${starReasonCategory} - ${starCustomReason || 'سلوك وانضباط متميز في الحصة'}`,
    });

    setStarSuccess(true);
    setStarCustomReason('');
    setTimeout(() => setStarSuccess(false), 4000);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText) return;
    const targetStudent = allStudents.find(s => s.profile_id === msgReceiverId);
    storage.sendMessage(
      msgReceiverId,
      targetStudent?.full_name || 'طالب',
      msgText,
      'إشعار من معلم المساق'
    );
    setMsgText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Teacher Profile Banner */}
      <div className="bg-gradient-to-r from-blue-800 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
            <GraduationCap className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black font-['Tajawal']">
              {currentTeacher.full_name}
            </h1>
            <p className="text-xs text-blue-200">
              التخصص: {currentTeacher.specialization} | رقم الهوية: <span className="font-mono">{currentTeacher.national_id}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <span className="bg-blue-950/60 px-3 py-1.5 rounded-xl border border-blue-400/30">
            {assignedStudents.length} طلاب مسندين
          </span>
          <span className="bg-blue-950/60 px-3 py-1.5 rounded-xl border border-blue-400/30">
            {schedules.length} حصص أسبوعية
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200">
        {[
          { id: 'gradebook', label: 'دفتر العلامات الإلكتروني', icon: FileCheck2 },
          { id: 'students', label: `طلابي (${assignedStudents.length})`, icon: Users },
          { id: 'content', label: 'المحتوى التعليمي', icon: BookOpen },
          { id: 'homework', label: 'بنك الواجبات', icon: FilePlus },
          { id: 'exams', label: 'الاختبارات الإلكترونية', icon: HelpCircle },
          { id: 'schedule', label: 'جدولي الأسبوعي', icon: Calendar },
          { id: 'star-nomination', label: 'ترشيح نجم الأسبوع', icon: Award },
          { id: 'messages', label: 'المحادثات المدرسية', icon: MessageSquare },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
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
      {/* GRADEBOOK TAB */}
      {/* ========================================================================= */}
      {activeTab === 'gradebook' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                دفتر التقييمات ورصد الدرجات
              </h2>
              <p className="text-xs text-slate-500">
                ترصد الدرجات وتُرسل بطلب اعتماد للإدارة. لا تظهر للطلاب إلا بعد موافقة الإدارة.
              </p>
            </div>

            <button
              onClick={() => setShowNewAssessmentModal(true)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md shadow-blue-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء تقييم ورصد درجات جديد</span>
            </button>
          </div>

          {/* Assessments List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assessments.map(asm => (
              <div key={asm.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      {asm.type === 'oral' ? 'شفوي' : asm.type === 'written' ? 'تحريري' : asm.type === 'homework' ? 'واجب' : asm.type === 'participation' ? 'مشاركة' : asm.type === 'exam' ? 'اختبار' : 'نشاط صفي'}
                    </span>
                    <h3 className="text-sm font-bold text-slate-800 mt-1">{asm.title}</h3>
                    <p className="text-xs text-slate-500 font-mono">الدرجة العظمى: {asm.max_score} | التاريخ: {asm.date}</p>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    asm.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : asm.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {asm.status === 'approved' ? 'معتمد ومنشور للطلاب' : asm.status === 'pending' ? 'قيد مراجعة الإدارة' : 'أُعيد للتعديل'}
                  </span>
                </div>

                {asm.rejection_reason && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs">
                    <b>ملاحظة الإدارة للتعديل:</b> {asm.rejection_reason}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* New Assessment Modal */}
          {showNewAssessmentModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200">
                <h3 className="text-base font-bold text-slate-800 mb-4">
                  إعداد تقييم جديد ورصد درجات الطلاب
                </h3>

                <form onSubmit={handleCreateAssessment} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">عنوان التقييم:</label>
                    <input
                      type="text"
                      value={assessmentTitle}
                      onChange={e => setAssessmentTitle(e.target.value)}
                      placeholder="مثال: اختبار الوحدة الأولى - الهندسة والحساب"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">نوع التقييم:</label>
                      <select
                        value={assessmentType}
                        onChange={e => setAssessmentType(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      >
                        <option value="written">تحريري</option>
                        <option value="oral">شفوي</option>
                        <option value="homework">واجب</option>
                        <option value="participation">مشاركة</option>
                        <option value="exam">اختبار</option>
                        <option value="activity">نشاط صفي</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">الدرجة العظمى:</label>
                      <input
                        type="number"
                        value={assessmentMaxScore}
                        onChange={e => setAssessmentMaxScore(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">الشعبة الصفية المستهدفة:</label>
                    <select
                      value={assessmentSectionId}
                      onChange={e => setAssessmentSectionId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    >
                      {sections.filter(s => currentTeacher.assigned_sections.includes(s.id)).map(s => (
                        <option key={s.id} value={s.id}>{s.name_ar}</option>
                      ))}
                    </select>
                  </div>

                  {/* Student score input table */}
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <label className="block font-bold text-slate-700">
                      رصد درجات طلاب الشعبة (الدرجة القصوى: {assessmentMaxScore}):
                    </label>
                    <div className="max-h-56 overflow-y-auto space-y-2 border border-slate-200 p-2 rounded-2xl">
                      {allStudents
                        .filter(s => s.section_id === assessmentSectionId)
                        .map(st => (
                          <div key={st.id} className="flex items-center justify-between gap-3 p-2 bg-slate-50 rounded-xl">
                            <span className="font-bold text-slate-800">{st.full_name}</span>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                max={assessmentMaxScore}
                                min={0}
                                step="0.5"
                                placeholder="الدرجة"
                                onChange={e => {
                                  const val = Number(e.target.value);
                                  setStudentScores(prev => ({
                                    ...prev,
                                    [st.id]: { score: val, feedback: prev[st.id]?.feedback || 'تقييم جيد' },
                                  }));
                                }}
                                className="w-20 px-2 py-1 bg-white border border-slate-200 rounded-lg text-center font-mono font-bold"
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowNewAssessmentModal(false)}
                      className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
                    >
                      حفظ وإرسال للاعتماد الإداري
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* STUDENTS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800">
            الطلاب في الشعب المسندة إليك
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="p-3">رقم الهوية</th>
                  <th className="p-3">اسم الطالب</th>
                  <th className="p-3">هاتف ولي الأمر</th>
                  <th className="p-3">سجل العلامات في مساقك</th>
                  <th className="p-3 text-center">محادثة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignedStudents.map(student => {
                  const studentRecords = gradeRecords.filter(r => r.student_id === student.id);
                  return (
                    <tr key={student.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold" dir="ltr">{student.national_id}</td>
                      <td className="p-3 font-bold">{student.full_name}</td>
                      <td className="p-3 font-mono" dir="ltr">{student.parent_phone}</td>
                      <td className="p-3">
                        {studentRecords.length > 0 ? (
                          <span className="text-emerald-700 font-bold">
                            {studentRecords.length} تقييمات مسجلة
                          </span>
                        ) : (
                          <span className="text-slate-400">لا توجد درجات بعد</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => {
                            setMsgReceiverId(student.profile_id);
                            setActiveTab('messages');
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 text-blue-700 font-bold rounded-lg cursor-pointer"
                        >
                          إرسال رسالة
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CONTENT TAB */}
      {/* ========================================================================= */}
      {activeTab === 'content' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-800">
              رفع مادة تعليمية جديدة (PDF، ورقة عمل، فيديو، شرح)
            </h2>

            <form onSubmit={handleUploadContent} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">عنوان المادة التعليمية:</label>
                  <input
                    type="text"
                    value={contentTitle}
                    onChange={e => setContentTitle(e.target.value)}
                    placeholder="مثال: ورقة عمل مراجعة الكسور العشرية"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">نوع المحتوى:</label>
                  <select
                    value={contentType}
                    onChange={e => setContentType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    <option value="worksheet">ورقة عمل تدريبية</option>
                    <option value="pdf">ملف شرح PDF</option>
                    <option value="video">فيديو شرح مرئي</option>
                    <option value="presentation">عرض تقديمي</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الوحدة والدرس:</label>
                  <input
                    type="text"
                    value={contentUnit}
                    onChange={e => setContentUnit(e.target.value)}
                    placeholder="الوحدة الثانية: الهندسة"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 mb-2"
                  />
                  <input
                    type="text"
                    value={contentLesson}
                    onChange={e => setContentLesson(e.target.value)}
                    placeholder="الدرس الثالث: قياس الزوايا"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">وصف المادة التعليمية:</label>
                  <textarea
                    value={contentDesc}
                    onChange={e => setContentDesc(e.target.value)}
                    placeholder="اكتب تعليمات للطلاب حول كيفية الاستفادة من هذه المادة..."
                    rows={4}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  ></textarea>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">رابط الملف أو الفيديو (اختياري):</label>
                  <input
                    type="url"
                    value={contentUrl}
                    onChange={e => setContentUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono"
                    dir="ltr"
                  />
                </div>

                {contentSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold">
                    تم رفع المادة وإرسال طلب اعتماد للإدارة بنجاح!
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  رفع المادة وإرسالها للاعتماد
                </button>
              </div>
            </form>
          </div>

          {/* Uploaded Content List */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800">المواد التعليمية التي قمت برفعها:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contents.map(cnt => (
                <div key={cnt.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-900">{cnt.title}</h4>
                      <span className="text-[10px] text-slate-500">{cnt.unit_name} - {cnt.lesson_title}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${cnt.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {cnt.status === 'approved' ? 'معتمد' : 'بانتظار الاعتماد'}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] line-clamp-2">{cnt.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* HOMEWORK TAB */}
      {/* ========================================================================= */}
      {activeTab === 'homework' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-800">إضافة واجب مدرسي جديد</h2>
            <form onSubmit={handleCreateHomework} className="space-y-3 text-xs max-w-xl">
              <div>
                <label className="block font-bold text-slate-700 mb-1">عنوان الواجب:</label>
                <input
                  type="text"
                  value={hwTitle}
                  onChange={e => setHwTitle(e.target.value)}
                  placeholder="مثال: حل تدريبات درس القسمة ص 45"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">التعليمات والمطلوب:</label>
                <textarea
                  value={hwDesc}
                  onChange={e => setHwDesc(e.target.value)}
                  placeholder="اكتب تفاصيل الواجب والمسائل المطلوبة بالتحديد..."
                  rows={3}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">آخر موعد للتسليم:</label>
                  <input
                    type="datetime-local"
                    value={hwDueDate}
                    onChange={e => setHwDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الدرجة:</label>
                  <input
                    type="number"
                    value={hwMaxScore}
                    onChange={e => setHwMaxScore(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                  />
                </div>
              </div>

              {hwSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold">
                  تم نشر الواجب وإشعار الطلاب بنجاح!
                </div>
              )}

              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl cursor-pointer"
              >
                نشر الواجب للطلاب
              </button>
            </form>
          </div>

          {/* Submissions Review */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800">تسليمات الطلاب للواجبات:</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th className="p-3">اسم الطالب</th>
                    <th className="p-3">الواجب</th>
                    <th className="p-3">تاريخ التسليم</th>
                    <th className="p-3">الحل المرسل</th>
                    <th className="p-3">الحالة والدرجة</th>
                    <th className="p-3 text-center">تصحيح</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map(sub => {
                    const st = allStudents.find(s => s.id === sub.student_id);
                    const hw = homework.find(h => h.id === sub.assignment_id);
                    return (
                      <tr key={sub.id} className="hover:bg-slate-50">
                        <td className="p-3 font-bold">{st?.full_name}</td>
                        <td className="p-3">{hw?.title}</td>
                        <td className="p-3 font-mono text-slate-400">
                          {new Date(sub.submitted_at).toLocaleDateString('ar-EG')}
                        </td>
                        <td className="p-3 max-w-xs truncate text-slate-600">
                          {sub.text_answer || 'مرفق ملف'}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${sub.status === 'graded' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {sub.status === 'graded' ? `تم التصحيح (${sub.score} / 10)` : 'بانتظار التصحيح'}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => {
                              setSelectedSubm(sub.id);
                              setGradingScore(sub.score || 10);
                              setGradingFeedback(sub.teacher_feedback || 'إجابة ممتازة ودقيقة!');
                            }}
                            className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-lg cursor-pointer"
                          >
                            تصحيح
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Grading Modal */}
          {selectedSubm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
                <h3 className="text-base font-bold text-slate-800">تصحيح واجب الطالب</h3>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">الدرجة المستحقة (من 10):</label>
                  <input
                    type="number"
                    max={10}
                    min={0}
                    value={gradingScore}
                    onChange={e => setGradingScore(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ملاحظات وتشجيع المعلم:</label>
                  <textarea
                    value={gradingFeedback}
                    onChange={e => setGradingFeedback(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  ></textarea>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSubm(null)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                  >
                    إلغاء
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      storage.gradeSubmission(selectedSubm, gradingScore, gradingFeedback);
                      setSelectedSubm(null);
                    }}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
                  >
                    اعتماد الدرجة
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* STAR OF WEEK NOMINATION TAB */}
      {/* ========================================================================= */}
      {activeTab === 'star-nomination' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="max-w-xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                ترشيح طالب لنجم الأسبوع الماسي
              </h2>
              <p className="text-xs text-slate-500">
                يُرسل الترشيح إلى إدارة المدرسة للاعتماد قبل ظهوره في لوحة الشرف والجريدة المدرسية.
              </p>
            </div>

            <form onSubmit={handleNominateStar} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اختر الطالب المرشح:</label>
                <select
                  value={starStudentId}
                  onChange={e => setStarStudentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  {assignedStudents.map(st => (
                    <option key={st.id} value={st.id}>{st.full_name} ({st.national_id})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">سبب الترشيح الرئيسي:</label>
                <select
                  value={starReasonCategory}
                  onChange={e => setStarReasonCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="التفوق الدراسي">التفوق الدراسي والاجتهاد الدائم</option>
                  <option value="المشاركة الفعالة">المشاركة والتفاعل في الحصة</option>
                  <option value="الالتزام والانضباط">الالتزام المدرسي والواجبات</option>
                  <option value="التطور الملحوظ">التطور والتحسن الملحوظ في المستوى</option>
                  <option value="الإبداع والمبادرة">الإبداع والمبادرات العلمية</option>
                  <option value="السلوك الإيجابي">السلوك الإيجابي ومساعدة الزملاء</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">تفاصيل ومبررات الترشيح:</label>
                <textarea
                  value={starCustomReason}
                  onChange={e => setStarCustomReason(e.target.value)}
                  placeholder="اكتب كلمات تشجيعية حول سبب استحقاق الطالب للنجم..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                ></textarea>
              </div>

              {starSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold">
                  تم رفع ترشيح نجم الأسبوع للإدارة بنجاح!
                </div>
              )}

              <button
                type="submit"
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl shadow-xs cursor-pointer"
              >
                إرسال الترشيح للاعتماد الإداري
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MESSAGES TAB */}
      {/* ========================================================================= */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800">
            المحادثات الخاصة والمشرفة مع الطلاب
          </h2>
          <p className="text-xs text-slate-500">
            نظام تواصل آمن ومراقب إدارياً لدعم ومساندة الطلبة تعليمياً.
          </p>

          <form onSubmit={handleSendMessage} className="max-w-xl space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">إرسال رسالة إلى الطالب:</label>
              <select
                value={msgReceiverId}
                onChange={e => setMsgReceiverId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
              >
                {assignedStudents.map(st => (
                  <option key={st.id} value={st.profile_id}>{st.full_name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">نص الرسالة:</label>
              <textarea
                value={msgText}
                onChange={e => setMsgText(e.target.value)}
                placeholder="اكتب رسالتك للطالب هنا..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
              ></textarea>
            </div>

            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>إرسال الرسالة</span>
            </button>
          </form>

          {/* Messages Feed */}
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-700">سجل الرسائل:</h3>
            {messages.length === 0 ? (
              <p className="text-xs text-slate-400">لا توجد رسائل سابقة.</p>
            ) : (
              messages.map(m => (
                <div key={m.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>من: {m.sender_name} إلى: {m.receiver_name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(m.created_at).toLocaleDateString('ar-EG')}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-1">{m.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
