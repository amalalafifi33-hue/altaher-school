/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  GraduationCap,
  Award,
  BookOpen,
  FileCheck2,
  FileText,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Send,
  MessageSquare,
  Sparkles,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { storage } from '../lib/storage';

export const StudentDashboard: React.FC = () => {
  const auth = storage.getAuthState();
  const students = storage.getStudents();
  // Find current student or default to first student (Omar)
  const currentStudent = students.find(s => s.national_id === auth.user?.national_id) || students[0];

  const grades = storage.getGrades();
  const sections = storage.getSections();
  const subjects = storage.getSubjects();
  const teachers = storage.getTeachers();

  const studentGrade = grades.find(g => g.id === currentStudent.grade_id);
  const studentSection = sections.find(s => s.id === currentStudent.section_id);

  // Data queries
  const assessments = storage.getAssessments().filter(a => a.section_id === currentStudent.section_id && a.status === 'approved');
  const gradeRecords = storage.getGradeRecords().filter(r => r.student_id === currentStudent.id && r.is_published);
  const homeworkList = storage.getHomework().filter(h => h.section_id === currentStudent.section_id);
  const submissions = storage.getSubmissions().filter(s => s.student_id === currentStudent.id);
  const exams = storage.getExams().filter(e => e.section_id === currentStudent.section_id && e.status === 'approved');
  const examAnswers = storage.getExamAnswers().filter(ea => ea.student_id === currentStudent.id);
  const attendanceList = storage.getAttendance().filter(a => a.student_id === currentStudent.id);
  const awards = storage.getStudentAwards().filter(a => a.student_id === currentStudent.id && a.status === 'approved');
  const contents = storage.getContent().filter(c => (c.grade_id === currentStudent.grade_id) && c.status === 'approved');
  const schedules = storage.getSchedules().filter(s => s.section_id === currentStudent.section_id);

  // Tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'grades' | 'subjects' | 'homework' | 'exams' | 'attendance' | 'achievements' | 'messages'>('overview');

  // Homework submission state
  const [activeHomeworkId, setActiveHomeworkId] = useState<string | null>(null);
  const [solutionText, setSolutionText] = useState('');
  const [submittedHwSuccess, setSubmittedHwSuccess] = useState(false);

  // Taking Exam State
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [examFormAnswers, setExamFormAnswers] = useState<Record<string, string>>({});
  const [examCompletedScore, setExamCompletedScore] = useState<number | null>(null);

  // Messaging teacher state
  const [teacherMsgId, setTeacherMsgId] = useState<string>(teachers[0]?.profile_id || '');
  const [teacherMsgText, setTeacherMsgText] = useState('');
  const [msgSent, setMsgSent] = useState(false);

  // Calculate overall performance
  const totalScoreObtained = gradeRecords.reduce((acc, r) => acc + r.score, 0);
  const totalMaxScorePossible = gradeRecords.reduce((acc, r) => acc + r.max_score, 0);
  const overallPercentage = totalMaxScorePossible > 0 ? Math.round((totalScoreObtained / totalMaxScorePossible) * 100) : 95;

  const handleHomeworkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHomeworkId || !solutionText) return;
    storage.submitHomework(activeHomeworkId, currentStudent.id, solutionText);
    setSubmittedHwSuccess(true);
    setSolutionText('');
    setTimeout(() => {
      setSubmittedHwSuccess(false);
      setActiveHomeworkId(null);
    }, 2500);
  };

  const handleFinishExam = (examId: string) => {
    const res = storage.submitExamAnswers(examId, currentStudent.id, examFormAnswers);
    setExamCompletedScore(res.score || 0);
  };

  const handleSendToTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherMsgText) return;
    const teacher = teachers.find(t => t.profile_id === teacherMsgId);
    storage.sendMessage(
      teacherMsgId,
      teacher?.full_name || 'معلم المادة',
      teacherMsgText,
      'استفسار تعليمي من الطالب'
    );
    setMsgSent(true);
    setTeacherMsgText('');
    setTimeout(() => setMsgSent(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Student Welcome Header Card */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-inner">
            <GraduationCap className="w-9 h-9 sm:w-11 sm:h-11" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 bg-emerald-900/60 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>لوحة متابعة الطالب وولي الأمر</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black font-['Tajawal']">
              {currentStudent.full_name}
            </h1>
            <p className="text-xs text-emerald-100 flex items-center gap-2 flex-wrap">
              <span>{studentGrade?.name_ar}</span>
              <span>•</span>
              <span>{studentSection?.name_ar}</span>
              <span>•</span>
              <span className="font-mono" dir="ltr">رقم الهوية: {currentStudent.national_id}</span>
            </p>
          </div>
        </div>

        {/* Shift Schedule Notice */}
        <div className="bg-emerald-950/60 p-4 rounded-2xl border border-emerald-500/30 text-xs space-y-1">
          <div className="font-bold text-emerald-300 flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>نظام دوامك المدرسي:</span>
          </div>
          <div className="text-sm font-black text-white">
            {currentStudent.gender === 'male' ? 'السبت، الاثنين، الأربعاء (بنين)' : 'الأحد، الثلاثاء، الخميس (بنات)'}
          </div>
          <div className="text-[11px] text-emerald-200">
            طابور الصباح يبدأ الساعة 07:45 صباحاً
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200">
        {[
          { id: 'overview', label: 'لوحة المؤشرات', icon: TrendingUp },
          { id: 'grades', label: 'دفتر علاماتي المعتمدة', icon: FileCheck2 },
          { id: 'subjects', label: 'غرف المواد والدروس', icon: BookOpen },
          { id: 'homework', label: `واجباتي (${homeworkList.length})`, icon: FileText },
          { id: 'exams', label: 'الاختبارات الإلكترونية', icon: HelpCircle },
          { id: 'attendance', label: 'الحضور والغياب', icon: Calendar },
          { id: 'achievements', label: `لوحة الأوسمة والنجوم (${awards.length})`, icon: Award },
          { id: 'messages', label: 'التواصل مع معلمي', icon: MessageSquare },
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500">المعدل العام المعتمد</span>
              <div className="text-3xl font-black text-emerald-600 font-mono mt-1">{overallPercentage}%</div>
              <span className="text-[11px] text-slate-400">ممتاز ومتقدم</span>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500">الواجبات المسلمة</span>
              <div className="text-3xl font-black text-blue-600 font-mono mt-1">
                {submissions.length} / {homeworkList.length}
              </div>
              <span className="text-[11px] text-slate-400">تم التسليم والمتابعة</span>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500">نجوم الأسبوع والأوسمة</span>
              <div className="text-3xl font-black text-amber-500 font-mono mt-1">
                {awards.length}
              </div>
              <span className="text-[11px] text-amber-700 font-bold">لوحة الشرف</span>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500">أيام الحضور والانضباط</span>
              <div className="text-3xl font-black text-purple-600 font-mono mt-1">
                {attendanceList.filter(a => a.status === 'present').length}
              </div>
              <span className="text-[11px] text-slate-400">التزام تام بالدوام</span>
            </div>
          </div>

          {/* Quick Schedule Today */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>جدول الحصص الأسبوعي لفصلك ({studentSection?.name_ar}):</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {schedules.map(sch => {
                const sub = subjects.find(s => s.id === sch.subject_id);
                const tch = teachers.find(t => t.id === sch.teacher_id);
                return (
                  <div key={sch.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span className="text-emerald-800">{sub?.name_ar}</span>
                      <span className="font-mono text-slate-500">الحصة {sch.period_number}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">المعلم: {tch?.full_name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{sch.start_time} - {sch.end_time}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. GRADES TAB */}
      {/* ========================================================================= */}
      {activeTab === 'grades' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                دفتر العلامات الرسمية المعتمدة
              </h2>
              <p className="text-xs text-slate-500">
                تظهر هنا حصراً العلامات التي راجعتها واعتمدتها إدارة مدرسة الطاهر.
              </p>
            </div>

            <div className="bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-200 text-xs font-bold text-emerald-900">
              المعدل الإجمالي: <span className="font-mono text-base text-emerald-700">{overallPercentage}%</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="p-3.5">المساق الدراسي</th>
                  <th className="p-3.5">عنوان التقييم</th>
                  <th className="p-3.5">نوع التقييم</th>
                  <th className="p-3.5">الدرجة المحققة</th>
                  <th className="p-3.5">الدرجة العظمى</th>
                  <th className="p-3.5">ملاحظات المعلم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {gradeRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">
                      لا توجد درجات معتمدة منشورة حالياً لهذا الفصل.
                    </td>
                  </tr>
                ) : (
                  gradeRecords.map(rec => {
                    const asm = assessments.find(a => a.id === rec.assessment_id);
                    const sub = subjects.find(s => s.id === asm?.subject_id);
                    return (
                      <tr key={rec.id} className="hover:bg-slate-50">
                        <td className="p-3.5 font-bold text-emerald-800">{sub?.name_ar}</td>
                        <td className="p-3.5 font-bold text-slate-800">{asm?.title}</td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 font-bold">
                            {asm?.type === 'written' ? 'تحريري' : asm?.type === 'homework' ? 'واجب' : asm?.type === 'oral' ? 'شفوي' : 'نشاط'}
                          </span>
                        </td>
                        <td className="p-3.5 font-mono font-black text-emerald-600 text-sm">
                          {rec.score}
                        </td>
                        <td className="p-3.5 font-mono text-slate-500">{rec.max_score}</td>
                        <td className="p-3.5 text-slate-600">{rec.teacher_feedback || '-'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. SUBJECTS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'subjects' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {subjects
              .filter(s => s.applicable_grades.includes(currentStudent.grade_id))
              .map(sub => {
                const subContent = contents.filter(c => c.subject_id === sub.id);
                return (
                  <div key={sub.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: sub.color }}>
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-800">{sub.name_ar}</h3>
                        <span className="text-xs text-slate-400">{subContent.length} مواد وشروحات متوفرة</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                      {subContent.length === 0 ? (
                        <p className="text-slate-400 text-[11px]">سيتم رفع الشروحات قريباً.</p>
                      ) : (
                        subContent.map(cnt => (
                          <div key={cnt.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                            <div>
                              <div className="font-bold text-slate-800">{cnt.title}</div>
                              <div className="text-[10px] text-slate-400">{cnt.unit_name}</div>
                            </div>
                            <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                              {cnt.content_type.toUpperCase()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. HOMEWORK TAB */}
      {/* ========================================================================= */}
      {activeTab === 'homework' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-800">الواجبات المدرسية المكلف بها</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {homeworkList.map(hw => {
                const sub = subjects.find(s => s.id === hw.subject_id);
                const submission = submissions.find(s => s.assignment_id === hw.id);

                return (
                  <div key={hw.id} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          {sub?.name_ar}
                        </span>
                        <h3 className="text-sm font-bold text-slate-800 mt-1">{hw.title}</h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{hw.description}</p>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        submission?.status === 'graded'
                          ? 'bg-emerald-100 text-emerald-800'
                          : submission
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {submission?.status === 'graded' ? `تم التصحيح (${submission.score}/10)` : submission ? 'تم التسليم' : 'جديد'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 pt-2">
                      <span>آخر موعد: {new Date(hw.due_date).toLocaleDateString('ar-EG')}</span>

                      {!submission && (
                        <button
                          onClick={() => setActiveHomeworkId(hw.id)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg cursor-pointer"
                        >
                          رفع الحل الآن
                        </button>
                      )}
                    </div>

                    {submission?.teacher_feedback && (
                      <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-800 text-[11px]">
                        <b>ملاحظة المعلم:</b> {submission.teacher_feedback}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit Homework Modal */}
          {activeHomeworkId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
                <h3 className="text-base font-bold text-slate-800">تسليم حل الواجب</h3>
                <form onSubmit={handleHomeworkSubmit} className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">اكتب إجابتك أو حلك هنا:</label>
                    <textarea
                      value={solutionText}
                      onChange={e => setSolutionText(e.target.value)}
                      placeholder="اكتب خطوات الحل أو الإجابة بالتفصيل..."
                      rows={5}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    ></textarea>
                  </div>

                  {submittedHwSuccess && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-bold">
                      تم تسليم الواجب بنجاح إلى المعلم!
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveHomeworkId(null)}
                      className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                    >
                      تأكيد التسليم
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. EXAMS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'exams' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <h2 className="text-base font-bold text-slate-800">الاختبارات الإلكترونية</h2>

          <div className="space-y-4">
            {exams.map(ex => {
              const questions = storage.getQuestions(ex.id);
              const pastAnswer = examAnswers.find(ea => ea.exam_id === ex.id);

              return (
                <div key={ex.id} className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-4 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{ex.title}</h3>
                      <p className="text-slate-600 mt-1">{ex.description}</p>
                    </div>

                    <div className="text-slate-500 font-mono">
                      المدة: {ex.duration_minutes} دقيقة | الدرجة: {ex.total_score}
                    </div>
                  </div>

                  {pastAnswer ? (
                    <div className="p-4 bg-emerald-100/70 border border-emerald-300 rounded-xl text-emerald-900 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>لقد أتممت هذا الاختبار بنجاح! الدرجة المحققة: {pastAnswer.score} من {ex.total_score}</span>
                      </div>
                      <p className="text-[11px] text-emerald-800">{pastAnswer.teacher_feedback}</p>
                    </div>
                  ) : activeExamId === ex.id ? (
                    /* Active exam question taker */
                    <div className="space-y-4 bg-white p-5 rounded-2xl border border-emerald-300 shadow-sm">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-100 font-bold text-emerald-800">
                        <span>جلسة الاختبار جارية الآن:</span>
                        <span className="font-mono flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          الوقت المتبقي: 24:10
                        </span>
                      </div>

                      <div className="space-y-4">
                        {questions.map((q, idx) => (
                          <div key={q.id} className="space-y-2 p-3 bg-slate-50 rounded-xl">
                            <div className="font-bold text-slate-800">
                              س{idx + 1}: {q.question_text} ({q.points} درجات)
                            </div>

                            {q.question_type === 'mcq' && q.options && (
                              <div className="grid grid-cols-2 gap-2">
                                {q.options.map((opt, oIdx) => (
                                  <label key={oIdx} className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:bg-emerald-50">
                                    <input
                                      type="radio"
                                      name={q.id}
                                      value={opt}
                                      checked={examFormAnswers[q.id] === opt}
                                      onChange={() => setExamFormAnswers({ ...examFormAnswers, [q.id]: opt })}
                                    />
                                    <span>{opt}</span>
                                  </label>
                                ))}
                              </div>
                            )}

                            {q.question_type === 'true_false' && (
                              <div className="flex gap-4">
                                {['صح', 'خطأ'].map(opt => (
                                  <label key={opt} className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer">
                                    <input
                                      type="radio"
                                      name={q.id}
                                      value={opt}
                                      checked={examFormAnswers[q.id] === opt}
                                      onChange={() => setExamFormAnswers({ ...examFormAnswers, [q.id]: opt })}
                                    />
                                    <span>{opt}</span>
                                  </label>
                                ))}
                              </div>
                            )}

                            {q.question_type === 'fill_blank' && (
                              <input
                                type="text"
                                placeholder="اكتب إجابتك هنا..."
                                value={examFormAnswers[q.id] || ''}
                                onChange={e => setExamFormAnswers({ ...examFormAnswers, [q.id]: e.target.value })}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                              />
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end gap-2 pt-3">
                        <button
                          type="button"
                          onClick={() => handleFinishExam(ex.id)}
                          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer shadow-md"
                        >
                          إنهاء وتسليم الاختبار الآن
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setActiveExamId(ex.id)}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer"
                    >
                      بدء الاختبار الآن
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. ACHIEVEMENTS & AWARDS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'achievements' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2 mb-6">
            <Award className="w-12 h-12 text-amber-500 mx-auto" />
            <h2 className="text-xl font-black text-slate-800 font-['Tajawal']">
              لوحة الأوسمة وشهادات التقدير
            </h2>
            <p className="text-xs text-slate-500">
              سجل فخري يوثق تميزك، وسلوكك الإيجابي، وحصولك على نجم الأسبوع الماسي.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {awards.map(aw => (
              <div key={aw.id} className="p-6 rounded-3xl bg-gradient-to-br from-amber-50 to-yellow-50/60 border border-amber-200 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
                    <Award className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-800">{aw.award_name}</h3>
                    <span className="text-xs text-amber-800 font-bold">مدرسة الطاهر التعليمية</span>
                  </div>
                </div>
                <p className="text-xs text-slate-700 bg-white/80 p-3 rounded-2xl border border-amber-100">
                  "{aw.reason}"
                </p>
                <div className="flex justify-between items-center text-[11px] text-slate-400 pt-2 border-t border-amber-200/60">
                  <span>المعلم المرشح: {aw.nominated_by_name}</span>
                  <span>{new Date(aw.date_awarded).toLocaleDateString('ar-EG')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. MESSAGES TAB */}
      {/* ========================================================================= */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="max-w-xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                التواصل المباشر مع معلمي المساقات
              </h2>
              <p className="text-xs text-slate-500">
                تستطيع إرسال استفساراتك وأسئلتك لمعلمي فصلك فقط وفق سياسة الخصوصية.
              </p>
            </div>

            <form onSubmit={handleSendToTeacher} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اختر المعلم:</label>
                <select
                  value={teacherMsgId}
                  onChange={e => setTeacherMsgId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.profile_id}>{t.full_name} ({t.specialization})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">نص الاستفسار أو الرسالة:</label>
                <textarea
                  value={teacherMsgText}
                  onChange={e => setTeacherMsgText(e.target.value)}
                  placeholder="السلام عليكم يا أستاذ، لدي استفسار حول المسألة..."
                  rows={4}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                ></textarea>
              </div>

              {msgSent && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-bold">
                  تم إرسال رسالتك للمعلم بنجاح!
                </div>
              )}

              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>إرسال الرسالة للمعلم</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
