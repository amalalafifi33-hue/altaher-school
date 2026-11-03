/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Local Persistent Storage & Dynamic State Engine for Al-Taher LMS.
 * Implements real CRUD, RBAC, Excel bulk import, attendance, gradebook,
 * weekly newspaper, exam engine, and audit logging for all 31 tables.
 */

import {
  Profile,
  Teacher,
  Student,
  Grade,
  Section,
  Subject,
  TeacherAssignment,
  ScheduleItem,
  Assessment,
  GradeRecord,
  EducationalContent,
  ApprovalRequest,
  Assignment,
  Submission,
  Exam,
  Question,
  ExamAnswer,
  Attendance,
  NewspaperIssue,
  NewspaperArticle,
  Message,
  Notification,
  SchoolEvent,
  LibraryResource,
  AwardBadge,
  StudentAward,
  Complaint,
  ImportLog,
  AuditLog,
  UserRole,
} from '../types/database';

export interface SchoolSettings {
  name: string;
  tagline: string;
  logoUrl?: string;
  principalName: string;
  phone: string;
  email: string;
  address: string;
  boysShiftDays: string[];
  girlsShiftDays: string[];
  weekendDay: string;
}

export interface AuthState {
  user: Profile | null;
  role: UserRole;
  isLoggedIn: boolean;
  token?: string;
}

const STORAGE_KEYS = {
  SETTINGS: 'altaher_settings',
  AUTH: 'altaher_current_auth',
  PASSWORDS: 'altaher_passwords', // simulated secure hash/store for passwords
  PROFILES: 'altaher_profiles',
  TEACHERS: 'altaher_teachers',
  STUDENTS: 'altaher_students',
  GRADES: 'altaher_grades',
  SECTIONS: 'altaher_sections',
  SUBJECTS: 'altaher_subjects',
  ASSIGNMENTS: 'altaher_teacher_assignments',
  SCHEDULES: 'altaher_schedules',
  ASSESSMENTS: 'altaher_assessments',
  GRADE_RECORDS: 'altaher_grade_records',
  CONTENT: 'altaher_content',
  APPROVALS: 'altaher_approvals',
  HOMEWORK: 'altaher_homework',
  SUBMISSIONS: 'altaher_submissions',
  EXAMS: 'altaher_exams',
  QUESTIONS: 'altaher_questions',
  EXAM_ANSWERS: 'altaher_exam_answers',
  ATTENDANCE: 'altaher_attendance',
  NEWSPAPERS: 'altaher_newspapers',
  NEWSPAPER_ARTICLES: 'altaher_newspaper_articles',
  MESSAGES: 'altaher_messages',
  NOTIFICATIONS: 'altaher_notifications',
  EVENTS: 'altaher_events',
  LIBRARY: 'altaher_library',
  AWARDS: 'altaher_awards',
  STUDENT_AWARDS: 'altaher_student_awards',
  COMPLAINTS: 'altaher_complaints',
  IMPORT_LOGS: 'altaher_import_logs',
  AUDIT_LOGS: 'altaher_audit_logs',
};

// Initial Seed Data
const defaultSettings: SchoolSettings = {
  name: 'مدرسة الطاهر التعليمية',
  tagline: 'منارة العلم، والتربية الأصيلة، والتعليم المبتكر',
  principalName: 'أ. طاهر العفيفي',
  phone: '+970 59 123 4567',
  email: 'info@altaher-school.edu',
  address: 'غزة - شارع المدارس الرئيسي',
  boysShiftDays: ['السبت', 'الاثنين', 'الأربعاء'],
  girlsShiftDays: ['الأحد', 'الثلاثاء', 'الخميس'],
  weekendDay: 'الجمعة',
};

const defaultGrades: Grade[] = [
  { id: 'grade-1', name_ar: 'الصف الأول الأساسي', level_order: 1, cycle: 'primary_lower' },
  { id: 'grade-2', name_ar: 'الصف الثاني الأساسي', level_order: 2, cycle: 'primary_lower' },
  { id: 'grade-3', name_ar: 'الصف الثالث الأساسي', level_order: 3, cycle: 'primary_upper' },
  { id: 'grade-4', name_ar: 'الصف الرابع الأساسي', level_order: 4, cycle: 'primary_upper' },
  { id: 'grade-5', name_ar: 'الصف الخامس الأساسي', level_order: 5, cycle: 'primary_upper' },
  { id: 'grade-6', name_ar: 'الصف السادس الأساسي', level_order: 6, cycle: 'primary_upper' },
  { id: 'grade-7', name_ar: 'الصف السابع الأساسي', level_order: 7, cycle: 'middle' },
  { id: 'grade-8', name_ar: 'الصف الثامن الأساسي', level_order: 8, cycle: 'middle' },
  { id: 'grade-9', name_ar: 'الصف التاسع الأساسي', level_order: 9, cycle: 'middle' },
];

const defaultSections: Section[] = [
  // 4th Grade
  { id: 'sec-4a', grade_id: 'grade-4', name_ar: 'شعبة (أ) - بنين', gender: 'boys', shift_days: ['السبت', 'الاثنين', 'الأربعاء'], max_students: 35 },
  { id: 'sec-4b', grade_id: 'grade-4', name_ar: 'شعبة (ب) - بنات', gender: 'girls', shift_days: ['الأحد', 'الثلاثاء', 'الخميس'], max_students: 35 },
  // 7th Grade
  { id: 'sec-7a', grade_id: 'grade-7', name_ar: 'شعبة (أ) - بنين', gender: 'boys', shift_days: ['السبت', 'الاثنين', 'الأربعاء'], max_students: 35 },
  { id: 'sec-7b', grade_id: 'grade-7', name_ar: 'شعبة (ب) - بنات', gender: 'girls', shift_days: ['الأحد', 'الثلاثاء', 'الخميس'], max_students: 35 },
  // 1st Grade
  { id: 'sec-1a', grade_id: 'grade-1', name_ar: 'شعبة (أ) - بنين', gender: 'boys', shift_days: ['السبت', 'الاثنين', 'الأربعاء'], max_students: 30 },
  { id: 'sec-1b', grade_id: 'grade-1', name_ar: 'شعبة (ب) - بنات', gender: 'girls', shift_days: ['الأحد', 'الثلاثاء', 'الخميس'], max_students: 30 },
];

const defaultSubjects: Subject[] = [
  { id: 'sub-arabic', name_ar: 'اللغة العربية', code: 'ARB', applicable_grades: defaultGrades.map(g => g.id), color: '#059669', icon: 'BookOpen', is_active: true },
  { id: 'sub-math', name_ar: 'الرياضيات', code: 'MTH', applicable_grades: defaultGrades.map(g => g.id), color: '#2563eb', icon: 'Calculator', is_active: true },
  { id: 'sub-english', name_ar: 'اللغة الإنجليزية', code: 'ENG', applicable_grades: defaultGrades.map(g => g.id), color: '#7c3aed', icon: 'Languages', is_active: true },
  { id: 'sub-science', name_ar: 'العلوم العامة', code: 'SCI', applicable_grades: defaultGrades.slice(2).map(g => g.id), color: '#ea580c', icon: 'Atom', is_active: true },
];

const defaultProfiles: Profile[] = [
  {
    id: 'prof-admin',
    national_id: '100000001',
    full_name: 'أ. طاهر العفيفي',
    role: 'admin',
    phone: '0599000001',
    email: 'admin@altaher.edu',
    gender: 'male',
    is_active: true,
    must_change_password: false,
    created_at: '2026-09-01T08:00:00Z',
    updated_at: '2026-09-01T08:00:00Z',
  },
  {
    id: 'prof-vice',
    national_id: '100000002',
    full_name: 'أ. إبراهيم رضوان',
    role: 'vice_principal',
    phone: '0599000002',
    email: 'vice@altaher.edu',
    gender: 'male',
    is_active: true,
    must_change_password: false,
    created_at: '2026-09-01T08:00:00Z',
    updated_at: '2026-09-01T08:00:00Z',
  },
  {
    id: 'prof-t-math',
    national_id: '200000001',
    full_name: 'أ. أحمد الحسين',
    role: 'teacher',
    phone: '0599111001',
    email: 'ahmed.m@altaher.edu',
    gender: 'male',
    is_active: true,
    must_change_password: false,
    created_at: '2026-09-01T08:00:00Z',
    updated_at: '2026-09-01T08:00:00Z',
  },
  {
    id: 'prof-t-arabic',
    national_id: '200000002',
    full_name: 'أ. مريم السالم',
    role: 'teacher',
    phone: '0599111002',
    email: 'maryam.s@altaher.edu',
    gender: 'female',
    is_active: true,
    must_change_password: false,
    created_at: '2026-09-01T08:00:00Z',
    updated_at: '2026-09-01T08:00:00Z',
  },
  {
    id: 'prof-t-science',
    national_id: '200000003',
    full_name: 'أ. خالد النجار',
    role: 'teacher',
    phone: '0599111003',
    email: 'khaled.n@altaher.edu',
    gender: 'male',
    is_active: true,
    must_change_password: false,
    created_at: '2026-09-01T08:00:00Z',
    updated_at: '2026-09-01T08:00:00Z',
  },
  {
    id: 'prof-s-omar',
    national_id: '300000001',
    full_name: 'عمر طاهر العفيفي',
    role: 'student',
    phone: '0599222001',
    gender: 'male',
    is_active: true,
    must_change_password: false,
    created_at: '2026-09-01T08:00:00Z',
    updated_at: '2026-09-01T08:00:00Z',
  },
  {
    id: 'prof-s-sara',
    national_id: '300000002',
    full_name: 'سارة أحمد الحسين',
    role: 'student',
    phone: '0599222002',
    gender: 'female',
    is_active: true,
    must_change_password: false,
    created_at: '2026-09-01T08:00:00Z',
    updated_at: '2026-09-01T08:00:00Z',
  },
  {
    id: 'prof-s-youssef',
    national_id: '300000003',
    full_name: 'يوسف محمود القدوة',
    role: 'student',
    phone: '0599222003',
    gender: 'male',
    is_active: true,
    must_change_password: true, // Requires mandatory password reset on first login!
    created_at: '2026-09-01T08:00:00Z',
    updated_at: '2026-09-01T08:00:00Z',
  },
];

// In a real database passwords are hash-checked; here we store securely keyed by national_id
const defaultPasswords: Record<string, string> = {
  '100000001': 'admin123',
  '100000002': 'admin123',
  '200000001': 'teacher123',
  '200000002': 'teacher123',
  '200000003': 'teacher123',
  '300000001': 'student123',
  '300000002': 'student123',
  '300000003': '123456', // Initial default student password
};

const defaultTeachers: Teacher[] = [
  {
    id: 't-1',
    profile_id: 'prof-t-math',
    national_id: '200000001',
    full_name: 'أ. أحمد الحسين',
    phone: '0599111001',
    email: 'ahmed.m@altaher.edu',
    specialization: 'الرياضيات والمنطق العلمي',
    hire_date: '2024-08-15',
    is_active: true,
    assigned_grades: ['grade-4', 'grade-7'],
    assigned_sections: ['sec-4a', 'sec-7b'],
    assigned_subjects: ['sub-math'],
  },
  {
    id: 't-2',
    profile_id: 'prof-t-arabic',
    national_id: '200000002',
    full_name: 'أ. مريم السالم',
    phone: '0599111002',
    email: 'maryam.s@altaher.edu',
    specialization: 'اللغة العربية والآداب',
    hire_date: '2023-08-20',
    is_active: true,
    assigned_grades: ['grade-4', 'grade-7'],
    assigned_sections: ['sec-4a', 'sec-4b', 'sec-7b'],
    assigned_subjects: ['sub-arabic'],
  },
  {
    id: 't-3',
    profile_id: 'prof-t-science',
    national_id: '200000003',
    full_name: 'أ. خالد النجار',
    phone: '0599111003',
    email: 'khaled.n@altaher.edu',
    specialization: 'العلوم العامة والأحياء',
    hire_date: '2025-02-01',
    is_active: true,
    assigned_grades: ['grade-4', 'grade-7'],
    assigned_sections: ['sec-4a', 'sec-7a'],
    assigned_subjects: ['sub-science'],
  },
];

const defaultStudents: Student[] = [
  {
    id: 's-1',
    profile_id: 'prof-s-omar',
    national_id: '300000001',
    full_name: 'عمر طاهر العفيفي',
    parent_phone: '0599222001',
    grade_id: 'grade-4',
    section_id: 'sec-4a',
    gender: 'male',
    is_active: true,
    must_change_password: false,
    enrollment_date: '2026-09-01',
  },
  {
    id: 's-2',
    profile_id: 'prof-s-sara',
    national_id: '300000002',
    full_name: 'سارة أحمد الحسين',
    parent_phone: '0599222002',
    grade_id: 'grade-7',
    section_id: 'sec-7b',
    gender: 'female',
    is_active: true,
    must_change_password: false,
    enrollment_date: '2026-09-01',
  },
  {
    id: 's-3',
    profile_id: 'prof-s-youssef',
    national_id: '300000003',
    full_name: 'يوسف محمود القدوة',
    parent_phone: '0599222003',
    grade_id: 'grade-1',
    section_id: 'sec-1a',
    gender: 'male',
    is_active: true,
    must_change_password: true,
    enrollment_date: '2026-09-01',
  },
];

const defaultSchedules: ScheduleItem[] = [
  // 4th Grade Boys Section A (Sat, Mon, Wed)
  { id: 'sch-1', day_of_week: 'saturday', period_number: 1, start_time: '08:00', end_time: '08:45', grade_id: 'grade-4', section_id: 'sec-4a', subject_id: 'sub-arabic', teacher_id: 't-2', classroom: 'قاعة 401' },
  { id: 'sch-2', day_of_week: 'saturday', period_number: 2, start_time: '08:50', end_time: '09:35', grade_id: 'grade-4', section_id: 'sec-4a', subject_id: 'sub-math', teacher_id: 't-1', classroom: 'قاعة 401' },
  { id: 'sch-3', day_of_week: 'saturday', period_number: 3, start_time: '09:50', end_time: '10:35', grade_id: 'grade-4', section_id: 'sec-4a', subject_id: 'sub-science', teacher_id: 't-3', classroom: 'مختبر العلوم' },
  { id: 'sch-4', day_of_week: 'monday', period_number: 1, start_time: '08:00', end_time: '08:45', grade_id: 'grade-4', section_id: 'sec-4a', subject_id: 'sub-math', teacher_id: 't-1', classroom: 'قاعة 401' },
  { id: 'sch-5', day_of_week: 'monday', period_number: 2, start_time: '08:50', end_time: '09:35', grade_id: 'grade-4', section_id: 'sec-4a', subject_id: 'sub-arabic', teacher_id: 't-2', classroom: 'قاعة 401' },
  { id: 'sch-6', day_of_week: 'wednesday', period_number: 1, start_time: '08:00', end_time: '08:45', grade_id: 'grade-4', section_id: 'sec-4a', subject_id: 'sub-science', teacher_id: 't-3', classroom: 'مختبر العلوم' },
  // 7th Grade Girls Section B (Sun, Tue, Thu)
  { id: 'sch-7', day_of_week: 'sunday', period_number: 1, start_time: '08:00', end_time: '08:45', grade_id: 'grade-7', section_id: 'sec-7b', subject_id: 'sub-math', teacher_id: 't-1', classroom: 'قاعة 702' },
  { id: 'sch-8', day_of_week: 'sunday', period_number: 2, start_time: '08:50', end_time: '09:35', grade_id: 'grade-7', section_id: 'sec-7b', subject_id: 'sub-arabic', teacher_id: 't-2', classroom: 'قاعة 702' },
];

const defaultAssessments: Assessment[] = [
  {
    id: 'asm-1',
    title: 'اختبار الشهر الأول - الكسور والعمليات الحسابية',
    subject_id: 'sub-math',
    grade_id: 'grade-4',
    section_id: 'sec-4a',
    teacher_id: 't-1',
    type: 'written',
    max_score: 20,
    date: '2026-10-15',
    notes: 'اختبار نصف الفصل الدراسي',
    status: 'approved',
    created_at: '2026-10-16T10:00:00Z',
  },
  {
    id: 'asm-2',
    title: 'واجب القراءة والتعبير - درس حب الوطن',
    subject_id: 'sub-arabic',
    grade_id: 'grade-4',
    section_id: 'sec-4a',
    teacher_id: 't-2',
    type: 'homework',
    max_score: 10,
    date: '2026-10-22',
    notes: 'تقييم الواجب الأسبوعي',
    status: 'approved',
    created_at: '2026-10-23T11:00:00Z',
  },
  {
    id: 'asm-3',
    title: 'النشاط الصفي - تجربة تصنيف المواد الموصلة والعازلة',
    subject_id: 'sub-science',
    grade_id: 'grade-4',
    section_id: 'sec-4a',
    teacher_id: 't-3',
    type: 'activity',
    max_score: 10,
    date: '2026-11-01',
    notes: 'نشاط استكشافي تفاعلي',
    status: 'pending', // Pending Admin Approval!
    created_at: '2026-11-02T09:00:00Z',
  },
];

const defaultGradeRecords: GradeRecord[] = [
  { id: 'gr-1', assessment_id: 'asm-1', student_id: 's-1', score: 19, max_score: 20, teacher_feedback: 'ممتاز جداً، فهم رائع لتوحيد المقامات', is_published: true },
  { id: 'gr-2', assessment_id: 'asm-2', student_id: 's-1', score: 10, max_score: 10, teacher_feedback: 'خط جميل وتعبير متناسق', is_published: true },
  { id: 'gr-3', assessment_id: 'asm-3', student_id: 's-1', score: 9.5, max_score: 10, teacher_feedback: 'مشاركة ممتازة في المختبر', is_published: false },
];

const defaultContent: EducationalContent[] = [
  {
    id: 'cnt-1',
    title: 'ملخص شامل: جدول الضرب وطرق الحساب الذهني السريع',
    description: 'دليل مبسط لطلاب الصف الرابع لحفظ جدول الضرب باستخدام الأنماط الحسابية الشيقة.',
    subject_id: 'sub-math',
    grade_id: 'grade-4',
    teacher_id: 't-1',
    content_type: 'pdf',
    file_name: 'multiplication_mastery_g4.pdf',
    unit_name: 'الوحدة الثانية: الضرب والقسمة',
    lesson_title: 'الدرس الأول: خواص الضرب',
    is_public: true,
    status: 'approved',
    created_at: '2026-10-10T10:00:00Z',
  },
  {
    id: 'cnt-2',
    title: 'فيديو شرح: حالات المادة وتحولاتها الفيزيائية',
    description: 'تجربة افتراضية توضح حركة الجزيئات في الحالة الصلبة والسائلة والغازية.',
    subject_id: 'sub-science',
    grade_id: 'grade-4',
    teacher_id: 't-3',
    content_type: 'video',
    external_url: 'https://youtube.com/watch?v=sample-science',
    unit_name: 'الوحدة الأولى: المادة والطاقة',
    lesson_title: 'الدرس الثالث: تحولات المادة',
    is_public: true,
    status: 'approved',
    created_at: '2026-10-15T12:00:00Z',
  },
  {
    id: 'cnt-3',
    title: 'ورقة عمل تفاعلية: كان وأخواتها وإعراب المبتدأ والخبر',
    description: 'تمارين مكثفة لتمييز الأفعال الناسخة وتأثيرها الإعرابي.',
    subject_id: 'sub-arabic',
    grade_id: 'grade-7',
    teacher_id: 't-2',
    content_type: 'worksheet',
    file_name: 'kana_wa_akhawatoha.pdf',
    unit_name: 'الوحدة الثالثة: قواعد اللغة',
    lesson_title: 'الدرس الثاني: الأفعال الناسخة',
    is_public: false,
    status: 'pending', // Pending approval!
    created_at: '2026-11-02T14:30:00Z',
  },
];

const defaultApprovals: ApprovalRequest[] = [
  {
    id: 'app-1',
    target_entity_type: 'content',
    target_entity_id: 'cnt-3',
    submitted_by_id: 'prof-t-arabic',
    submitted_by_name: 'أ. مريم السالم',
    title: 'ورقة عمل: كان وأخواتها وإعراب المبتدأ والخبر',
    description: 'طلب نشر ورقة عمل تدريبية لطلاب الصف السابع الأساسي.',
    grade_id: 'grade-7',
    subject_id: 'sub-arabic',
    status: 'pending',
    created_at: '2026-11-02T14:30:00Z',
  },
  {
    id: 'app-2',
    target_entity_type: 'grade_book',
    target_entity_id: 'asm-3',
    submitted_by_id: 'prof-t-science',
    submitted_by_name: 'أ. خالد النجار',
    title: 'اعتماد درجات: النشاط الصفي في مادة العلوم',
    description: 'تم رصد درجات نشاط المختبر لطلاب شعبة (أ) بنين - الصف الرابع.',
    grade_id: 'grade-4',
    section_id: 'sec-4a',
    subject_id: 'sub-science',
    status: 'pending',
    created_at: '2026-11-02T09:00:00Z',
  },
];

const defaultHomework: Assignment[] = [
  {
    id: 'hw-1',
    title: 'واجب المسائل اللفظية في القسمة المطولة',
    description: 'حل التدريبات من 1 إلى 5 في الصفحة 48 من الكتاب المدرسي وتدوين خطوات القسمة كاملة.',
    subject_id: 'sub-math',
    grade_id: 'grade-4',
    section_id: 'sec-4a',
    teacher_id: 't-1',
    due_date: '2026-11-10T23:59:00Z',
    max_score: 10,
    status: 'approved',
    created_at: '2026-11-02T08:00:00Z',
  },
  {
    id: 'hw-2',
    title: 'التعبير الكتابي: وصف يوم ماطر في حارتنا',
    description: 'اكتب فقرة من 6 أسطر مستخدماً علامات الترقيم والتشبيهات الأدبية الجميلة.',
    subject_id: 'sub-arabic',
    grade_id: 'grade-4',
    section_id: 'sec-4a',
    teacher_id: 't-2',
    due_date: '2026-11-08T23:59:00Z',
    max_score: 10,
    status: 'approved',
    created_at: '2026-11-01T08:00:00Z',
  },
];

const defaultSubmissions: Submission[] = [
  {
    id: 'subm-1',
    assignment_id: 'hw-2',
    student_id: 's-1',
    submitted_at: '2026-11-02T16:00:00Z',
    text_answer: 'في صباح يوم ماطر، استيقظت على صوت قطرات الندى تداعب زجاج نافذتي...',
    status: 'graded',
    score: 10,
    teacher_feedback: 'تعبير أدبي رائع ومفردات فصيحة، بارك الله فيك يا عمر!',
    graded_at: '2026-11-03T09:00:00Z',
  },
];

const defaultExams: Exam[] = [
  {
    id: 'ex-1',
    title: 'الاختبار الإلكتروني القصير: العمليات الرياضية والهندسة',
    description: 'اختبار ذاتي يحتوي على أسئلة موضوعية وتصحيح فوري.',
    subject_id: 'sub-math',
    grade_id: 'grade-4',
    section_id: 'sec-4a',
    teacher_id: 't-1',
    duration_minutes: 25,
    total_score: 10,
    start_window: '2026-11-01T08:00:00Z',
    end_window: '2026-11-15T23:59:00Z',
    status: 'approved',
    created_at: '2026-10-30T10:00:00Z',
  },
];

const defaultQuestions: Question[] = [
  {
    id: 'q-1',
    exam_id: 'ex-1',
    question_type: 'mcq',
    question_text: 'ما هو ناتج ضرب 8 × 7؟',
    options: ['48', '54', '56', '64'],
    correct_answer: '56',
    points: 3,
    explanation: '8 مضروبة في 7 تساوي 56.',
  },
  {
    id: 'q-2',
    exam_id: 'ex-1',
    question_type: 'true_false',
    question_text: 'المربع هو مستطيل تساوت جميع أضلاعه في الطول.',
    options: ['صح', 'خطأ'],
    correct_answer: 'صح',
    points: 3,
    explanation: 'نعم، المربع هو حالة خاصة من المستطيل تكون فيها الأضلاع متساوية.',
  },
  {
    id: 'q-3',
    exam_id: 'ex-1',
    question_type: 'fill_blank',
    question_text: 'الكسر الذي يمثل نصف الشيء يكتب على شكل 1 على...',
    correct_answer: '2',
    points: 4,
    explanation: 'النصف هو 1/2.',
  },
];

const defaultExamAnswers: ExamAnswer[] = [
  {
    id: 'ea-1',
    exam_id: 'ex-1',
    student_id: 's-1',
    answers: { 'q-1': '56', 'q-2': 'صح', 'q-3': '2' },
    score: 10,
    is_submitted: true,
    submitted_at: '2026-11-02T11:00:00Z',
    teacher_feedback: 'علامة كاملة 10/10! إجابات دقيقة ومتقنة.',
  },
];

const defaultAttendance: Attendance[] = [
  { id: 'att-1', date: '2026-11-01', student_id: 's-1', grade_id: 'grade-4', section_id: 'sec-4a', status: 'present', recorded_by_id: 'prof-t-math' },
  { id: 'att-2', date: '2026-10-29', student_id: 's-1', grade_id: 'grade-4', section_id: 'sec-4a', status: 'present', recorded_by_id: 'prof-t-math' },
  { id: 'att-3', date: '2026-10-27', student_id: 's-1', grade_id: 'grade-4', section_id: 'sec-4a', status: 'late', reason: 'ازدحام مروري', recorded_by_id: 'prof-t-arabic' },
  { id: 'att-4', date: '2026-10-25', student_id: 's-1', grade_id: 'grade-4', section_id: 'sec-4a', status: 'present', recorded_by_id: 'prof-t-math' },
];

const defaultNewspapers: NewspaperIssue[] = [
  {
    id: 'news-iss-1',
    issue_number: 14,
    title: 'العدد الرابع عشر - أسبوع الابتكار والإبداع الصغير',
    publication_date: '2026-11-01',
    cover_image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80',
    is_published: true,
    is_archived: false,
    summary: 'عدد حافل بالإنجازات المدرسية، ركن العلوم المدهشة، شخصية الأسبوع، وتحدي الرياضيات التفاعلي.',
  },
  {
    id: 'news-iss-0',
    issue_number: 13,
    title: 'العدد الثالث عشر - أسبوع الشجرة والمحافظة على البيئة',
    publication_date: '2026-10-24',
    cover_image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80',
    is_published: true,
    is_archived: true,
    summary: 'احتفال المدرسة بيوم البيئة وغرس شتلات الزيتون في حديقة المدرسة.',
  },
];

const defaultNewspaperArticles: NewspaperArticle[] = [
  {
    id: 'art-1',
    issue_id: 'news-iss-1',
    category: 'school_news',
    title: 'مدرسة الطاهر تفتتح المعرض العلمي السنوي للمخترعين الصغار',
    content: 'افتتح الأستاذ طاهر العفيفي مدير المدرسة فعاليات المعرض العلمي بحضور الهيئة التدريسية والطلاب، حيث قدم طلاب الصفين الرابع والسابع نماذج هندسية ومشاريع متطورة في الطاقة المتجددة.',
    author_name: 'اللجنة الإعلامية المدرسية',
    author_role: 'admin',
    image_url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80',
    order_index: 1,
  },
  {
    id: 'art-2',
    issue_id: 'news-iss-1',
    category: 'personality',
    title: 'شخصية الأسبوع: العالم الصغير إبراهيم الفارابي',
    content: 'نتعرف في هذا العدد على سيرة أحد أعظم علماء الحضارة الإسلامية الذي برع في الفلسفة والرياضيات والموسيقى والفيزياء، وكيف أثّر في النهضة العلمية العالمية.',
    author_name: 'أ. مريم السالم',
    author_role: 'teacher',
    image_url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
    order_index: 2,
  },
  {
    id: 'art-3',
    issue_id: 'news-iss-1',
    category: 'did_you_know',
    title: 'هل تعلم؟ أسرار كوكب الأرض والغلاف الجوي',
    content: 'هل تعلم أن الغلاف الجوي يحمي كوكب الأرض من ملايين النيازك يومياً؟ وهل تعلم أن سرعة الضوء تبلغ حوالي 300,000 كم في الثانية الواحدة؟ سبحان الخالق العظيم!',
    author_name: 'أ. خالد النجار',
    author_role: 'teacher',
    order_index: 3,
  },
  {
    id: 'art-4',
    issue_id: 'news-iss-1',
    category: 'weekly_challenge',
    title: 'تحدي الأسبوع التفاعلي: لغز الرقم المفقود',
    content: 'إذا كان حاصل ضرب رقمين هو 72، ومجموعهما هو 17، فما هو الرقم الأكبر بينهما؟ شارك بصوتك الآن في التحدي!',
    author_name: 'أ. أحمد الحسين',
    author_role: 'teacher',
    order_index: 4,
    poll_data: {
      question: 'ما هو الرقم الأكبر في التحدي؟',
      options: [
        { text: 'الرقم 9', votes: 42 },
        { text: 'الرقم 8', votes: 15 },
        { text: 'الرقم 12', votes: 6 },
      ],
    },
  },
  {
    id: 'art-5',
    issue_id: 'news-iss-1',
    category: 'puzzles',
    title: 'لغز الأسبوع الذهبي',
    content: 'أمشي بلا أقدام، وأطير بلا أجنحة، وأبكي بلا عيون.. فما أنا؟',
    author_name: 'أسرة التحرير',
    author_role: 'admin',
    puzzle_answer: 'السحابة (الغيوم)',
    order_index: 5,
  },
];

const defaultAwards: AwardBadge[] = [
  { id: 'aw-star', name_ar: 'نجم الأسبوع الماسي', category: 'star_of_week', icon: 'Star', color: '#eab308', description: 'يُمنح للطالب الأكثر تميزاً في السلوك والتحصيل والمبادرة' },
  { id: 'aw-excellence', name_ar: 'وسام التفوق الدراسي', category: 'excellence', icon: 'Trophy', color: '#059669', description: 'لإحراز الدرجات العالية والاجتهاد الدائم' },
  { id: 'aw-reading', name_ar: 'فارس القراءة والمطالعة', category: 'reading', icon: 'BookOpen', color: '#2563eb', description: 'لتلخيص واستعارة أكبر عدد من الكتب المفيدة' },
  { id: 'aw-behavior', name_ar: 'وسام الأخلاق الرفيعة', category: 'behavior', icon: 'Heart', color: '#ec4899', description: 'للتعاون والاحترام ومساعدة الزملاء' },
];

const defaultStudentAwards: StudentAward[] = [
  {
    id: 'saw-1',
    student_id: 's-1',
    student_name: 'عمر طاهر العفيفي',
    grade_id: 'grade-4',
    award_id: 'aw-star',
    award_name: 'نجم الأسبوع الماسي',
    reason: 'التفوق في الرياضيات والمساعدة الدائمة لزملائه في الفصل',
    date_awarded: '2026-11-01',
    status: 'approved',
    nominated_by_id: 'prof-t-math',
    nominated_by_name: 'أ. أحمد الحسين',
  },
  {
    id: 'saw-2',
    student_id: 's-2',
    student_name: 'سارة أحمد الحسين',
    grade_id: 'grade-7',
    award_id: 'aw-reading',
    award_name: 'فارس القراءة والمطالعة',
    reason: 'تلخيص 5 كتب أدبية وعلمية خلال شهر أكتوبر',
    date_awarded: '2026-10-25',
    status: 'approved',
    nominated_by_id: 'prof-t-arabic',
    nominated_by_name: 'أ. مريم السالم',
  },
];

const defaultLibrary: LibraryResource[] = [
  {
    id: 'lib-1',
    title: 'قصص الحكمة والأخلاق للصغار',
    description: 'مجموعة شيقة من القصص المصورة التي تعزز قيم الصدق والأمانة والإحسان.',
    subject_id: 'sub-arabic',
    grade_id: 'grade-1',
    unit: 'القيم والآداب',
    lesson: 'قصص الأطفال',
    resource_type: 'pdf',
    file_url: 'sample-book.pdf',
    file_size: '3.4 MB',
    is_public: true,
    download_count: 142,
    created_at: '2026-09-10T10:00:00Z',
  },
  {
    id: 'lib-2',
    title: 'دليل التجارب العلمية المنزلية الآمنة',
    description: 'كتيب استكشافي يحتوي على 20 تجربة علمية يمكن تنفيذها بأدوات بسيطة.',
    subject_id: 'sub-science',
    grade_id: 'grade-4',
    unit: 'الاستكشاف والبيئة',
    lesson: 'التجارب المخبرية',
    resource_type: 'pdf',
    file_url: 'safe-science-experiments.pdf',
    file_size: '5.1 MB',
    is_public: true,
    download_count: 289,
    created_at: '2026-09-15T12:00:00Z',
  },
  {
    id: 'lib-3',
    title: 'أوراق مراجعة شاملة لاختبار نصف الفصل',
    description: 'نماذج تدريبية واختبارات تجريبية مجابة لمساق الرياضيات للصف السابع.',
    subject_id: 'sub-math',
    grade_id: 'grade-7',
    unit: 'الجبر والأعداد الصحيحة',
    lesson: 'مراجعات عامة',
    resource_type: 'worksheet',
    file_size: '2.2 MB',
    is_public: false, // For students only
    download_count: 87,
    created_at: '2026-10-20T14:00:00Z',
  },
];

const defaultEvents: SchoolEvent[] = [
  {
    id: 'ev-1',
    title: 'صدور العدد 15 من الجريدة المدرسية الأسبوعية',
    description: 'سيتم نشر العدد الجديد يوم الأحد متضمناً فعاليات يوم المعلم وتكريم المتفوقين.',
    event_type: 'newspaper_release',
    start_date: '2026-11-08T08:00:00Z',
    target_audience: 'all',
    is_public: true,
  },
  {
    id: 'ev-2',
    title: 'امتحانات منتصف الفصل الدراسي الأول',
    description: 'تبدأ الامتحانات الموحدة لجميع الصفوف من الأول حتى التاسع وفق الجدول المعتمد.',
    event_type: 'exam',
    start_date: '2026-11-15T08:00:00Z',
    end_date: '2026-11-25T13:00:00Z',
    target_audience: 'all',
    is_public: true,
  },
  {
    id: 'ev-3',
    title: 'عطلة رسمية بمناسبة المولد النبوي الشريف',
    description: 'عطلة رسمية لجميع الطلاب والهيئة التدريسية والإدارية.',
    event_type: 'holiday',
    start_date: '2026-11-12T00:00:00Z',
    end_date: '2026-11-12T23:59:00Z',
    target_audience: 'all',
    is_public: true,
  },
];

const defaultNotifications: Notification[] = [
  {
    id: 'notif-1',
    title: 'مرحباً بكم في منصة مدرسة الطاهر التعليمية',
    message: 'يسر إدارة المدرسة إطلاق المنصة الإلكترونية الشاملة لخدمة طلابنا وأولياء أمورهم ومعلمينا الأفاضل.',
    target_type: 'all',
    created_by_id: 'prof-admin',
    created_at: '2026-11-01T08:00:00Z',
    is_read: false,
  },
  {
    id: 'notif-2',
    title: 'تنبيه: تسليم واجب الرياضيات لطلاب الصف الرابع',
    message: 'يرجى مراجعة صفحة الواجبات وتسليم الحل قبل نهاية الموعد المحدد.',
    target_type: 'grade',
    target_id: 'grade-4',
    created_by_id: 'prof-t-math',
    created_at: '2026-11-02T10:00:00Z',
    is_read: false,
  },
];

const defaultAuditLogs: AuditLog[] = [
  {
    id: 'aud-1',
    user_id: 'prof-admin',
    user_name: 'أ. طاهر العفيفي',
    user_role: 'admin',
    action: 'تهيئة النظام وقواعد البيانات',
    entity_type: 'system',
    details: 'تم إنشاء الهيكل التعليمي للصفوف من الأول حتى التاسع بنجاح.',
    timestamp: '2026-09-01T08:00:00Z',
  },
  {
    id: 'aud-2',
    user_id: 'prof-t-math',
    user_name: 'أ. أحمد الحسين',
    user_role: 'teacher',
    action: 'اعتماد درجات اختبار الشهر الأول',
    entity_type: 'assessment',
    entity_id: 'asm-1',
    details: 'تم رصد واعتماد درجات اختبار الكسور لشعبة 4أ.',
    timestamp: '2026-10-16T10:05:00Z',
  },
];

const defaultComplaints: Complaint[] = [
  {
    id: 'cmp-1',
    submitter_name: 'ولي أمر الطالب عمر',
    submitter_phone: '0599222001',
    submitter_role: 'student',
    subject: 'اقتراح تفعيل نادي الروبوت والذكاء الاصطناعي',
    details: 'نقترح تخصيص حصة أسبوعية للأنشطة التكنولوجية لطلاب المرحلة الابتدائية العليا.',
    status: 'under_review',
    admin_reply: 'فكرة ممتازة ونعمل حالياً على تجهيز معمل التكنولوجيا بإشراف أستاذ العلوم.',
    created_at: '2026-11-02T11:00:00Z',
    updated_at: '2026-11-03T08:30:00Z',
  },
];

const defaultMessages: Message[] = [
  {
    id: 'msg-1',
    sender_id: 'prof-t-math',
    sender_name: 'أ. أحمد الحسين',
    sender_role: 'teacher',
    receiver_id: 'prof-s-omar',
    receiver_name: 'عمر طاهر العفيفي',
    subject: 'ملاحظة حول تدريب القسمة',
    content: 'أحسنت يا عمر في حل الواجب الأخير، استمر على هذا التألق!',
    is_read: false,
    created_at: '2026-11-02T17:00:00Z',
  },
];

// Helper to read / write local storage with type safety
function getLocalItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item) {
      return JSON.parse(item);
    }
  } catch (err) {
    console.error(`Error loading ${key} from localStorage`, err);
  }
  return defaultValue;
}

function setLocalItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving ${key} to localStorage`, err);
  }
}

// Storage Manager Singleton
class StorageManager {
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.ensureInitialized();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  private ensureInitialized() {
    if (!localStorage.getItem(STORAGE_KEYS.PROFILES)) {
      setLocalItem(STORAGE_KEYS.SETTINGS, defaultSettings);
      setLocalItem(STORAGE_KEYS.GRADES, defaultGrades);
      setLocalItem(STORAGE_KEYS.SECTIONS, defaultSections);
      setLocalItem(STORAGE_KEYS.SUBJECTS, defaultSubjects);
      setLocalItem(STORAGE_KEYS.PROFILES, defaultProfiles);
      setLocalItem(STORAGE_KEYS.PASSWORDS, defaultPasswords);
      setLocalItem(STORAGE_KEYS.TEACHERS, defaultTeachers);
      setLocalItem(STORAGE_KEYS.STUDENTS, defaultStudents);
      setLocalItem(STORAGE_KEYS.SCHEDULES, defaultSchedules);
      setLocalItem(STORAGE_KEYS.ASSESSMENTS, defaultAssessments);
      setLocalItem(STORAGE_KEYS.GRADE_RECORDS, defaultGradeRecords);
      setLocalItem(STORAGE_KEYS.CONTENT, defaultContent);
      setLocalItem(STORAGE_KEYS.APPROVALS, defaultApprovals);
      setLocalItem(STORAGE_KEYS.HOMEWORK, defaultHomework);
      setLocalItem(STORAGE_KEYS.SUBMISSIONS, defaultSubmissions);
      setLocalItem(STORAGE_KEYS.EXAMS, defaultExams);
      setLocalItem(STORAGE_KEYS.QUESTIONS, defaultQuestions);
      setLocalItem(STORAGE_KEYS.EXAM_ANSWERS, defaultExamAnswers);
      setLocalItem(STORAGE_KEYS.ATTENDANCE, defaultAttendance);
      setLocalItem(STORAGE_KEYS.NEWSPAPERS, defaultNewspapers);
      setLocalItem(STORAGE_KEYS.NEWSPAPER_ARTICLES, defaultNewspaperArticles);
      setLocalItem(STORAGE_KEYS.AWARDS, defaultAwards);
      setLocalItem(STORAGE_KEYS.STUDENT_AWARDS, defaultStudentAwards);
      setLocalItem(STORAGE_KEYS.LIBRARY, defaultLibrary);
      setLocalItem(STORAGE_KEYS.EVENTS, defaultEvents);
      setLocalItem(STORAGE_KEYS.NOTIFICATIONS, defaultNotifications);
      setLocalItem(STORAGE_KEYS.AUDIT_LOGS, defaultAuditLogs);
      setLocalItem(STORAGE_KEYS.COMPLAINTS, defaultComplaints);
      setLocalItem(STORAGE_KEYS.MESSAGES, defaultMessages);
      setLocalItem(STORAGE_KEYS.IMPORT_LOGS, []);
    }
  }

  // Settings
  public getSettings(): SchoolSettings {
    return getLocalItem<SchoolSettings>(STORAGE_KEYS.SETTINGS, defaultSettings);
  }

  public updateSettings(newSettings: Partial<SchoolSettings>): void {
    const current = this.getSettings();
    const updated = { ...current, ...newSettings };
    setLocalItem(STORAGE_KEYS.SETTINGS, updated);
    this.addAuditLog('تحديث إعدادات المدرسة', 'settings', undefined, 'قام المدير بتحديث بيانات المدرسة وهوية المنصة');
    this.notify();
  }

  // Auth
  public getAuthState(): AuthState {
    return getLocalItem<AuthState>(STORAGE_KEYS.AUTH, {
      user: null,
      role: 'visitor',
      isLoggedIn: false,
    });
  }

  public login(nationalId: string, password: string): { success: boolean; message: string; user?: Profile } {
    const cleanId = nationalId.trim();
    const cleanPass = password.trim();

    const profiles = this.getProfiles();
    const passwords = getLocalItem<Record<string, string>>(STORAGE_KEYS.PASSWORDS, defaultPasswords);

    const user = profiles.find(p => p.national_id === cleanId);
    if (!user) {
      return { success: false, message: 'رقم الهوية غير مسجل في النظام' };
    }

    if (!user.is_active) {
      return { success: false, message: 'هذا الحساب موقوف حالياً من قبل الإدارة' };
    }

    const expectedPassword = passwords[cleanId];
    if (expectedPassword !== cleanPass) {
      return { success: false, message: 'كلمة المرور غير صحيحة، يرجى المحاولة مجدداً' };
    }

    const authState: AuthState = {
      user,
      role: user.role,
      isLoggedIn: true,
      token: 'jwt_mock_' + Math.random().toString(36).substring(2),
    };
    setLocalItem(STORAGE_KEYS.AUTH, authState);

    this.addAuditLog('تسجيل دخول ناجح', 'auth', user.id, `قام ${user.full_name} (${user.role}) بتسجيل الدخول`);
    this.notify();

    return { success: true, message: 'تم تسجيل الدخول بنجاح', user };
  }

  public switchRoleDemo(role: UserRole): void {
    const profiles = this.getProfiles();
    let target = profiles.find(p => p.role === role);
    if (!target) {
      if (role === 'visitor') {
        this.logout();
        return;
      }
      target = profiles[0];
    }
    const authState: AuthState = {
      user: target,
      role: target.role,
      isLoggedIn: true,
      token: 'demo_token_' + role,
    };
    setLocalItem(STORAGE_KEYS.AUTH, authState);
    this.notify();
  }

  public logout(): void {
    const current = this.getAuthState();
    if (current.user) {
      this.addAuditLog('تسجيل خروج', 'auth', current.user.id, `سجل ${current.user.full_name} الخروج`);
    }
    setLocalItem(STORAGE_KEYS.AUTH, {
      user: null,
      role: 'visitor',
      isLoggedIn: false,
    });
    this.notify();
  }

  public changePassword(nationalId: string, newPassword: string): { success: boolean; message: string } {
    if (newPassword.length < 6) {
      return { success: false, message: 'كلمة المرور يجب ألا تقل عن 6 خانات' };
    }
    const passwords = getLocalItem<Record<string, string>>(STORAGE_KEYS.PASSWORDS, defaultPasswords);
    passwords[nationalId] = newPassword;
    setLocalItem(STORAGE_KEYS.PASSWORDS, passwords);

    // Update must_change_password flag
    const profiles = this.getProfiles();
    const studentList = this.getStudents();

    const profIndex = profiles.findIndex(p => p.national_id === nationalId);
    if (profIndex >= 0) {
      profiles[profIndex].must_change_password = false;
      setLocalItem(STORAGE_KEYS.PROFILES, profiles);
    }

    const studIndex = studentList.findIndex(s => s.national_id === nationalId);
    if (studIndex >= 0) {
      studentList[studIndex].must_change_password = false;
      setLocalItem(STORAGE_KEYS.STUDENTS, studentList);
    }

    // update active session if same user
    const curAuth = this.getAuthState();
    if (curAuth.user && curAuth.user.national_id === nationalId) {
      curAuth.user.must_change_password = false;
      setLocalItem(STORAGE_KEYS.AUTH, curAuth);
    }

    this.addAuditLog('تغيير كلمة المرور', 'profile', nationalId, `تم تغيير كلمة المرور للمستخدم صاحب الهوية ${nationalId}`);
    this.notify();
    return { success: true, message: 'تم تحديث كلمة المرور بنجاح' };
  }

  // Profiles
  public getProfiles(): Profile[] {
    return getLocalItem<Profile[]>(STORAGE_KEYS.PROFILES, defaultProfiles);
  }

  // Grades & Sections
  public getGrades(): Grade[] {
    return getLocalItem<Grade[]>(STORAGE_KEYS.GRADES, defaultGrades);
  }

  public addGrade(name_ar: string, level_order: number, cycle: Grade['cycle']): Grade {
    const grades = this.getGrades();
    const newGrade: Grade = {
      id: `grade-${Date.now()}`,
      name_ar,
      level_order,
      cycle,
    };
    grades.push(newGrade);
    grades.sort((a, b) => a.level_order - b.level_order);
    setLocalItem(STORAGE_KEYS.GRADES, grades);
    this.addAuditLog('إضافة صف دراسي جديد', 'grades', newGrade.id, `تم إضافة ${name_ar}`);
    this.notify();
    return newGrade;
  }

  public getSections(): Section[] {
    return getLocalItem<Section[]>(STORAGE_KEYS.SECTIONS, defaultSections);
  }

  public addSection(grade_id: string, name_ar: string, gender: 'boys' | 'girls'): Section {
    const sections = this.getSections();
    const settings = this.getSettings();
    const shift_days = gender === 'boys' ? settings.boysShiftDays : settings.girlsShiftDays;

    const newSection: Section = {
      id: `sec-${Date.now()}`,
      grade_id,
      name_ar,
      gender,
      shift_days,
      max_students: 35,
    };
    sections.push(newSection);
    setLocalItem(STORAGE_KEYS.SECTIONS, sections);
    this.addAuditLog('إضافة شعبة جديدة', 'sections', newSection.id, `تم إضافة شعبة ${name_ar} (${gender === 'boys' ? 'بنين' : 'بنات'})`);
    this.notify();
    return newSection;
  }

  // Subjects
  public getSubjects(): Subject[] {
    return getLocalItem<Subject[]>(STORAGE_KEYS.SUBJECTS, defaultSubjects);
  }

  public addSubject(name_ar: string, code: string, color: string, icon: string, applicable_grades: string[]): Subject {
    const subjects = this.getSubjects();
    const newSubject: Subject = {
      id: `sub-${Date.now()}`,
      name_ar,
      code,
      color,
      icon,
      applicable_grades,
      is_active: true,
    };
    subjects.push(newSubject);
    setLocalItem(STORAGE_KEYS.SUBJECTS, subjects);
    this.addAuditLog('إضافة مساق جديد', 'subjects', newSubject.id, `تم إضافة مادة ${name_ar}`);
    this.notify();
    return newSubject;
  }

  // Teachers
  public getTeachers(): Teacher[] {
    return getLocalItem<Teacher[]>(STORAGE_KEYS.TEACHERS, defaultTeachers);
  }

  public addTeacher(data: {
    national_id: string;
    full_name: string;
    phone: string;
    email?: string;
    specialization: string;
    assigned_grades: string[];
    assigned_sections: string[];
    assigned_subjects: string[];
    initialPassword?: string;
  }): { success: boolean; message: string; teacher?: Teacher } {
    const teachers = this.getTeachers();
    const profiles = this.getProfiles();
    const passwords = getLocalItem<Record<string, string>>(STORAGE_KEYS.PASSWORDS, defaultPasswords);

    if (teachers.some(t => t.national_id === data.national_id)) {
      return { success: false, message: 'رقم الهوية مسجل مسبقاً لمعلم آخر' };
    }

    const profileId = `prof-t-${Date.now()}`;
    const newProfile: Profile = {
      id: profileId,
      national_id: data.national_id,
      full_name: data.full_name,
      role: 'teacher',
      phone: data.phone,
      email: data.email,
      gender: 'male',
      is_active: true,
      must_change_password: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    profiles.push(newProfile);
    setLocalItem(STORAGE_KEYS.PROFILES, profiles);

    passwords[data.national_id] = data.initialPassword || 'teacher123';
    setLocalItem(STORAGE_KEYS.PASSWORDS, passwords);

    const newTeacher: Teacher = {
      id: `t-${Date.now()}`,
      profile_id: profileId,
      national_id: data.national_id,
      full_name: data.full_name,
      phone: data.phone,
      email: data.email,
      specialization: data.specialization,
      hire_date: new Date().toISOString().split('T')[0],
      is_active: true,
      assigned_grades: data.assigned_grades,
      assigned_sections: data.assigned_sections,
      assigned_subjects: data.assigned_subjects,
    };
    teachers.push(newTeacher);
    setLocalItem(STORAGE_KEYS.TEACHERS, teachers);

    this.addAuditLog('إضافة معلم جديد', 'teachers', newTeacher.id, `تم إنشاء حساب وملف شخصي للمعلم ${data.full_name}`);
    this.notify();
    return { success: true, message: 'تمت إضافة المعلم بنجاح', teacher: newTeacher };
  }

  // Students
  public getStudents(): Student[] {
    return getLocalItem<Student[]>(STORAGE_KEYS.STUDENTS, defaultStudents);
  }

  public addStudent(data: {
    national_id: string;
    full_name: string;
    parent_phone: string;
    grade_id: string;
    section_id: string;
    gender: 'male' | 'female';
  }): { success: boolean; message: string; student?: Student } {
    const students = this.getStudents();
    const profiles = this.getProfiles();
    const passwords = getLocalItem<Record<string, string>>(STORAGE_KEYS.PASSWORDS, defaultPasswords);

    if (students.some(s => s.national_id === data.national_id)) {
      return { success: false, message: 'رقم الهوية مسجل مسبقاً لطالب آخر' };
    }

    const profileId = `prof-s-${Date.now()}`;
    const newProfile: Profile = {
      id: profileId,
      national_id: data.national_id,
      full_name: data.full_name,
      role: 'student',
      phone: data.parent_phone,
      gender: data.gender,
      is_active: true,
      must_change_password: true, // Forces password change upon first login!
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    profiles.push(newProfile);
    setLocalItem(STORAGE_KEYS.PROFILES, profiles);

    // Initial unified password is 123456
    passwords[data.national_id] = '123456';
    setLocalItem(STORAGE_KEYS.PASSWORDS, passwords);

    const newStudent: Student = {
      id: `s-${Date.now()}`,
      profile_id: profileId,
      national_id: data.national_id,
      full_name: data.full_name,
      parent_phone: data.parent_phone,
      grade_id: data.grade_id,
      section_id: data.section_id,
      gender: data.gender,
      is_active: true,
      must_change_password: true,
      enrollment_date: new Date().toISOString().split('T')[0],
    };
    students.push(newStudent);
    setLocalItem(STORAGE_KEYS.STUDENTS, students);

    this.addAuditLog('تسجيل طالب جديد', 'students', newStudent.id, `تم تسجيل الطالب ${data.full_name} برقم هوية ${data.national_id}`);
    this.notify();
    return { success: true, message: 'تم تسجيل الطالب وإنشاء حسابه بكلمة المرور الافتراضية 123456', student: newStudent };
  }

  // Bulk Import Students from Excel
  public bulkImportStudents(
    records: { national_id: string; full_name: string; parent_phone: string }[],
    grade_id: string,
    section_id: string,
    gender: 'boys' | 'girls',
    fileName: string
  ): { success: boolean; total: number; successful: number; failed: number; errors: string[] } {
    let successful = 0;
    let failed = 0;
    const errors: string[] = [];

    const students = this.getStudents();
    const existingIds = new Set(students.map(s => s.national_id));

    records.forEach((row, index) => {
      const line = index + 1;
      const cleanId = String(row.national_id || '').trim();
      const cleanName = String(row.full_name || '').trim();
      const cleanPhone = String(row.parent_phone || '').trim();

      if (!cleanId || !cleanName || !cleanPhone) {
        errors.push(`السطر ${line}: حقول ناقصة (يجب ملء رقم الهوية واسم الطالب وهاتف ولي الأمر)`);
        failed++;
        return;
      }

      if (existingIds.has(cleanId)) {
        errors.push(`السطر ${line}: رقم الهوية (${cleanId}) مسجل مسبقاً في النظام`);
        failed++;
        return;
      }

      const res = this.addStudent({
        national_id: cleanId,
        full_name: cleanName,
        parent_phone: cleanPhone,
        grade_id,
        section_id,
        gender: gender === 'boys' ? 'male' : 'female',
      });

      if (res.success) {
        existingIds.add(cleanId);
        successful++;
      } else {
        errors.push(`السطر ${line}: ${res.message}`);
        failed++;
      }
    });

    const logs = this.getImportLogs();
    const newLog: ImportLog = {
      id: `implog-${Date.now()}`,
      file_name: fileName,
      imported_by_id: this.getAuthState().user?.id || 'prof-admin',
      grade_id,
      section_id,
      gender,
      total_records: records.length,
      successful_records: successful,
      failed_records: failed,
      errors,
      imported_at: new Date().toISOString(),
    };
    logs.unshift(newLog);
    setLocalItem(STORAGE_KEYS.IMPORT_LOGS, logs);

    this.addAuditLog('استيراد جماعي للطلاب من Excel', 'students', undefined, `تم استيراد ${successful} طالب بنجاح وفشل ${failed}`);
    this.notify();

    return {
      success: successful > 0,
      total: records.length,
      successful,
      failed,
      errors,
    };
  }

  public getImportLogs(): ImportLog[] {
    return getLocalItem<ImportLog[]>(STORAGE_KEYS.IMPORT_LOGS, []);
  }

  public toggleStudentStatus(studentId: string): void {
    const students = this.getStudents();
    const student = students.find(s => s.id === studentId);
    if (student) {
      student.is_active = !student.is_active;
      setLocalItem(STORAGE_KEYS.STUDENTS, students);

      const profiles = this.getProfiles();
      const prof = profiles.find(p => p.national_id === student.national_id);
      if (prof) {
        prof.is_active = student.is_active;
        setLocalItem(STORAGE_KEYS.PROFILES, profiles);
      }

      this.addAuditLog(
        student.is_active ? 'إعادة تفعيل حساب طالب' : 'إيقاف حساب طالب',
        'students',
        studentId,
        `تم ${student.is_active ? 'تفعيل' : 'إيقاف'} حساب الطالب ${student.full_name}`
      );
      this.notify();
    }
  }

  public transferStudent(studentId: string, newGradeId: string, newSectionId: string): void {
    const students = this.getStudents();
    const student = students.find(s => s.id === studentId);
    if (student) {
      student.grade_id = newGradeId;
      student.section_id = newSectionId;
      setLocalItem(STORAGE_KEYS.STUDENTS, students);
      this.addAuditLog('نقل طالب لشعبة/صف جديد', 'students', studentId, `تم نقل الطالب ${student.full_name}`);
      this.notify();
    }
  }

  // Schedules
  public getSchedules(): ScheduleItem[] {
    return getLocalItem<ScheduleItem[]>(STORAGE_KEYS.SCHEDULES, defaultSchedules);
  }

  public addScheduleItem(item: Omit<ScheduleItem, 'id'>): { success: boolean; message: string; schedule?: ScheduleItem } {
    const schedules = this.getSchedules();

    // Conflict Check 1: Teacher conflict at same day & period
    const teacherConflict = schedules.find(s => s.day_of_week === item.day_of_week && s.period_number === item.period_number && s.teacher_id === item.teacher_id);
    if (teacherConflict) {
      return { success: false, message: 'تعارض في الجدول: المعلم لديه حصة أخرى في نفس اليوم والحصة' };
    }

    // Conflict Check 2: Section conflict at same day & period
    const sectionConflict = schedules.find(s => s.day_of_week === item.day_of_week && s.period_number === item.period_number && s.section_id === item.section_id);
    if (sectionConflict) {
      return { success: false, message: 'تعارض في الجدول: الشعبة لديها مادة أخرى في نفس اليوم والحصة' };
    }

    const newItem: ScheduleItem = {
      ...item,
      id: `sch-${Date.now()}`,
    };
    schedules.push(newItem);
    setLocalItem(STORAGE_KEYS.SCHEDULES, schedules);
    this.addAuditLog('تحديث الجدول المدرسي', 'schedules', newItem.id, 'تمت إضافة حصة دراسية جديدة في الجدول');
    this.notify();
    return { success: true, message: 'تمت إضافة الحصة بنجاح دون أي تعارضات', schedule: newItem };
  }

  public deleteScheduleItem(id: string): void {
    let schedules = this.getSchedules();
    schedules = schedules.filter(s => s.id !== id);
    setLocalItem(STORAGE_KEYS.SCHEDULES, schedules);
    this.notify();
  }

  // Assessments & Grade Records
  public getAssessments(): Assessment[] {
    return getLocalItem<Assessment[]>(STORAGE_KEYS.ASSESSMENTS, defaultAssessments);
  }

  public getGradeRecords(): GradeRecord[] {
    return getLocalItem<GradeRecord[]>(STORAGE_KEYS.GRADE_RECORDS, defaultGradeRecords);
  }

  public createAssessment(data: Omit<Assessment, 'id' | 'created_at' | 'status'>, gradesMap: { student_id: string; score: number; teacher_feedback?: string }[]): Assessment {
    const assessments = this.getAssessments();
    const gradeRecords = this.getGradeRecords();
    const approvals = this.getApprovals();

    const assessmentId = `asm-${Date.now()}`;
    const newAssessment: Assessment = {
      ...data,
      id: assessmentId,
      status: 'pending', // Requires admin approval before appearing to students!
      created_at: new Date().toISOString(),
    };
    assessments.push(newAssessment);
    setLocalItem(STORAGE_KEYS.ASSESSMENTS, assessments);

    gradesMap.forEach(gm => {
      gradeRecords.push({
        id: `gr-${Date.now()}-${gm.student_id}`,
        assessment_id: assessmentId,
        student_id: gm.student_id,
        score: gm.score,
        max_score: data.max_score,
        teacher_feedback: gm.teacher_feedback,
        is_published: false, // Locked until admin approves!
      });
    });
    setLocalItem(STORAGE_KEYS.GRADE_RECORDS, gradeRecords);

    // Create Approval Request for Admin
    const curUser = this.getAuthState().user;
    const newApproval: ApprovalRequest = {
      id: `app-${Date.now()}`,
      target_entity_type: 'grade_book',
      target_entity_id: assessmentId,
      submitted_by_id: curUser?.id || data.teacher_id,
      submitted_by_name: curUser?.full_name || 'معلم المساق',
      title: `اعتماد دفتر علامات: ${data.title}`,
      description: `تم رصد درجات لـ ${gradesMap.length} طالب، النوع: ${data.type}، الدرجة العظمى: ${data.max_score}`,
      grade_id: data.grade_id,
      section_id: data.section_id,
      subject_id: data.subject_id,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    approvals.unshift(newApproval);
    setLocalItem(STORAGE_KEYS.APPROVALS, approvals);

    this.addAuditLog('إرسال تقييم وعلامات للاعتماد', 'assessments', assessmentId, `أرسل المعلم تقييم ${data.title} للاعتماد`);
    this.notify();
    return newAssessment;
  }

  // Approvals Center
  public getApprovals(): ApprovalRequest[] {
    return getLocalItem<ApprovalRequest[]>(STORAGE_KEYS.APPROVALS, defaultApprovals);
  }

  public resolveApproval(approvalId: string, action: 'approve' | 'reject' | 'return', returnReason?: string): void {
    const approvals = this.getApprovals();
    const app = approvals.find(a => a.id === approvalId);
    if (!app) return;

    const curUser = this.getAuthState().user;
    app.status = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'returned';
    app.reviewer_id = curUser?.id || 'prof-admin';
    app.reviewer_name = curUser?.full_name || 'المدير';
    app.reviewed_at = new Date().toISOString();
    app.return_reason = returnReason;

    // Apply change to target entity
    if (app.target_entity_type === 'grade_book') {
      const assessments = this.getAssessments();
      const asm = assessments.find(a => a.id === app.target_entity_id);
      if (asm) {
        asm.status = app.status;
        asm.rejection_reason = returnReason;
        setLocalItem(STORAGE_KEYS.ASSESSMENTS, assessments);
      }
      if (action === 'approve') {
        const records = this.getGradeRecords();
        records.forEach(r => {
          if (r.assessment_id === app.target_entity_id) {
            r.is_published = true;
          }
        });
        setLocalItem(STORAGE_KEYS.GRADE_RECORDS, records);

        // Send notification to students
        this.addNotification({
          title: 'نشر درجات معتمدة جديدة',
          message: `تم اعتماد ونشر درجات: ${app.title}`,
          target_type: 'grade',
          target_id: app.grade_id,
        });
      }
    } else if (app.target_entity_type === 'content') {
      const contents = this.getContent();
      const cnt = contents.find(c => c.id === app.target_entity_id);
      if (cnt) {
        cnt.status = app.status;
        cnt.rejection_reason = returnReason;
        setLocalItem(STORAGE_KEYS.CONTENT, contents);
      }
    } else if (app.target_entity_type === 'star_nomination') {
      const starAwards = this.getStudentAwards();
      const saw = starAwards.find(s => s.id === app.target_entity_id);
      if (saw) {
        saw.status = app.status;
        setLocalItem(STORAGE_KEYS.STUDENT_AWARDS, starAwards);
      }
    }

    setLocalItem(STORAGE_KEYS.APPROVALS, approvals);
    this.addAuditLog(
      `معالجة طلب اعتماد (${action === 'approve' ? 'موافقة' : action === 'reject' ? 'رفض' : 'إرجاع للتعديل'})`,
      'approvals',
      approvalId,
      `قام ${curUser?.full_name || 'المدير'} بالبت في الطلب: ${app.title}`
    );
    this.notify();
  }

  // Educational Content
  public getContent(): EducationalContent[] {
    return getLocalItem<EducationalContent[]>(STORAGE_KEYS.CONTENT, defaultContent);
  }

  public addContent(content: Omit<EducationalContent, 'id' | 'created_at' | 'status'>): EducationalContent {
    const list = this.getContent();
    const newContent: EducationalContent = {
      ...content,
      id: `cnt-${Date.now()}`,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    list.unshift(newContent);
    setLocalItem(STORAGE_KEYS.CONTENT, list);

    // Create approval
    const curUser = this.getAuthState().user;
    const approvals = this.getApprovals();
    approvals.unshift({
      id: `app-${Date.now()}`,
      target_entity_type: 'content',
      target_entity_id: newContent.id,
      submitted_by_id: curUser?.id || content.teacher_id,
      submitted_by_name: curUser?.full_name || 'معلم المساق',
      title: `اعتماد محتوى تعليمي: ${content.title}`,
      description: content.description,
      grade_id: content.grade_id,
      section_id: content.section_id,
      subject_id: content.subject_id,
      status: 'pending',
      created_at: new Date().toISOString(),
    });
    setLocalItem(STORAGE_KEYS.APPROVALS, approvals);

    this.notify();
    return newContent;
  }

  // Homework
  public getHomework(): Assignment[] {
    return getLocalItem<Assignment[]>(STORAGE_KEYS.HOMEWORK, defaultHomework);
  }

  public addHomework(hw: Omit<Assignment, 'id' | 'created_at' | 'status'>): Assignment {
    const list = this.getHomework();
    const newHw: Assignment = {
      ...hw,
      id: `hw-${Date.now()}`,
      status: 'approved',
      created_at: new Date().toISOString(),
    };
    list.unshift(newHw);
    setLocalItem(STORAGE_KEYS.HOMEWORK, list);

    this.addNotification({
      title: 'واجب مدرسي جديد',
      message: `تمت إضافة واجب جديد: ${hw.title}`,
      target_type: 'section',
      target_id: hw.section_id,
    });

    this.notify();
    return newHw;
  }

  public getSubmissions(): Submission[] {
    return getLocalItem<Submission[]>(STORAGE_KEYS.SUBMISSIONS, defaultSubmissions);
  }

  public submitHomework(assignment_id: string, student_id: string, text_answer?: string, attachment_url?: string): Submission {
    const list = this.getSubmissions();
    const existing = list.find(s => s.assignment_id === assignment_id && s.student_id === student_id);
    if (existing) {
      existing.text_answer = text_answer;
      existing.attachment_url = attachment_url;
      existing.submitted_at = new Date().toISOString();
      existing.status = 'submitted';
      setLocalItem(STORAGE_KEYS.SUBMISSIONS, list);
      this.notify();
      return existing;
    }

    const newSub: Submission = {
      id: `subm-${Date.now()}`,
      assignment_id,
      student_id,
      submitted_at: new Date().toISOString(),
      text_answer,
      attachment_url,
      status: 'submitted',
    };
    list.unshift(newSub);
    setLocalItem(STORAGE_KEYS.SUBMISSIONS, list);
    this.notify();
    return newSub;
  }

  public gradeSubmission(submissionId: string, score: number, teacher_feedback: string): void {
    const list = this.getSubmissions();
    const sub = list.find(s => s.id === submissionId);
    if (sub) {
      sub.score = score;
      sub.teacher_feedback = teacher_feedback;
      sub.status = 'graded';
      sub.graded_at = new Date().toISOString();
      setLocalItem(STORAGE_KEYS.SUBMISSIONS, list);
      this.notify();
    }
  }

  // Exams & Questions
  public getExams(): Exam[] {
    return getLocalItem<Exam[]>(STORAGE_KEYS.EXAMS, defaultExams);
  }

  public getQuestions(examId?: string): Question[] {
    const all = getLocalItem<Question[]>(STORAGE_KEYS.QUESTIONS, defaultQuestions);
    return examId ? all.filter(q => q.exam_id === examId) : all;
  }

  public getExamAnswers(): ExamAnswer[] {
    return getLocalItem<ExamAnswer[]>(STORAGE_KEYS.EXAM_ANSWERS, defaultExamAnswers);
  }

  public createExam(examData: Omit<Exam, 'id' | 'created_at' | 'status'>, questionsData: Omit<Question, 'id' | 'exam_id'>[]): Exam {
    const exams = this.getExams();
    const questions = this.getQuestions();

    const examId = `ex-${Date.now()}`;
    const newExam: Exam = {
      ...examData,
      id: examId,
      status: 'approved',
      created_at: new Date().toISOString(),
    };
    exams.push(newExam);
    setLocalItem(STORAGE_KEYS.EXAMS, exams);

    questionsData.forEach((q, idx) => {
      questions.push({
        ...q,
        id: `q-${Date.now()}-${idx}`,
        exam_id: examId,
      });
    });
    setLocalItem(STORAGE_KEYS.QUESTIONS, questions);

    this.addNotification({
      title: 'اختبار إلكتروني جديد',
      message: `تم إعداد اختبار جديد: ${newExam.title}`,
      target_type: 'section',
      target_id: newExam.section_id,
    });

    this.notify();
    return newExam;
  }

  public submitExamAnswers(examId: string, studentId: string, answers: Record<string, string>): ExamAnswer {
    const allQuestions = this.getQuestions(examId);
    let totalScore = 0;

    // Auto-grading for objective questions (mcq, true_false, fill_blank)
    allQuestions.forEach(q => {
      const studentAns = (answers[q.id] || '').trim().toLowerCase();
      const correctAns = q.correct_answer.trim().toLowerCase();
      if (studentAns === correctAns) {
        totalScore += q.points;
      }
    });

    const answersList = this.getExamAnswers();
    const newAnswerRecord: ExamAnswer = {
      id: `ea-${Date.now()}`,
      exam_id: examId,
      student_id: studentId,
      answers,
      score: totalScore,
      is_submitted: true,
      submitted_at: new Date().toISOString(),
      teacher_feedback: `تم التصحيح الآلي للأسئلة الموضوعية، الدرجة المحققة: ${totalScore} نقطة.`,
    };
    answersList.push(newAnswerRecord);
    setLocalItem(STORAGE_KEYS.EXAM_ANSWERS, answersList);
    this.notify();
    return newAnswerRecord;
  }

  // Attendance
  public getAttendance(): Attendance[] {
    return getLocalItem<Attendance[]>(STORAGE_KEYS.ATTENDANCE, defaultAttendance);
  }

  public recordAttendance(records: Omit<Attendance, 'id'>[]): void {
    const all = this.getAttendance();
    records.forEach(r => {
      // Remove any duplicate for same student and date
      const existingIdx = all.findIndex(a => a.student_id === r.student_id && a.date === r.date);
      if (existingIdx >= 0) {
        all[existingIdx] = { ...r, id: all[existingIdx].id };
      } else {
        all.push({ ...r, id: `att-${Date.now()}-${r.student_id}` });
      }
    });
    setLocalItem(STORAGE_KEYS.ATTENDANCE, all);
    this.addAuditLog('رصد الحضور والغياب', 'attendance', undefined, `تم رصد حضور وغياب لـ ${records.length} طالب`);
    this.notify();
  }

  // Weekly Newspaper
  public getNewspapers(): NewspaperIssue[] {
    return getLocalItem<NewspaperIssue[]>(STORAGE_KEYS.NEWSPAPERS, defaultNewspapers);
  }

  public getNewspaperArticles(issueId?: string): NewspaperArticle[] {
    const all = getLocalItem<NewspaperArticle[]>(STORAGE_KEYS.NEWSPAPER_ARTICLES, defaultNewspaperArticles);
    return issueId ? all.filter(a => a.issue_id === issueId) : all;
  }

  public createNewspaperIssue(issue_number: number, title: string, publication_date: string, summary: string, cover_image: string): NewspaperIssue {
    const issues = this.getNewspapers();
    const newIssue: NewspaperIssue = {
      id: `news-iss-${Date.now()}`,
      issue_number,
      title,
      publication_date,
      summary,
      cover_image,
      is_published: true,
      is_archived: false,
    };
    issues.unshift(newIssue);
    setLocalItem(STORAGE_KEYS.NEWSPAPERS, issues);

    this.addNotification({
      title: 'صدور عدد جديد من الجريدة المدرسية!',
      message: `تصفحوا الآن العدد ${issue_number}: ${title}`,
      target_type: 'all',
    });

    this.addAuditLog('إصدار جريدة مدرسية جديدة', 'newspaper', newIssue.id, `تم نشر العدد رقم ${issue_number}`);
    this.notify();
    return newIssue;
  }

  public addArticleToIssue(article: Omit<NewspaperArticle, 'id'>): NewspaperArticle {
    const articles = this.getNewspaperArticles();
    const newArticle: NewspaperArticle = {
      ...article,
      id: `art-${Date.now()}`,
    };
    articles.push(newArticle);
    setLocalItem(STORAGE_KEYS.NEWSPAPER_ARTICLES, articles);
    this.notify();
    return newArticle;
  }

  public voteOnPoll(articleId: string, optionIndex: number): void {
    const articles = this.getNewspaperArticles();
    const art = articles.find(a => a.id === articleId);
    if (art && art.poll_data && art.poll_data.options[optionIndex]) {
      art.poll_data.options[optionIndex].votes += 1;
      setLocalItem(STORAGE_KEYS.NEWSPAPER_ARTICLES, articles);
      this.notify();
    }
  }

  // Awards & Stars
  public getAwards(): AwardBadge[] {
    return getLocalItem<AwardBadge[]>(STORAGE_KEYS.AWARDS, defaultAwards);
  }

  public getStudentAwards(): StudentAward[] {
    return getLocalItem<StudentAward[]>(STORAGE_KEYS.STUDENT_AWARDS, defaultStudentAwards);
  }

  public nominateStarOfWeek(data: {
    student_id: string;
    student_name: string;
    grade_id: string;
    award_id: string;
    award_name: string;
    reason: string;
  }): StudentAward {
    const list = this.getStudentAwards();
    const curUser = this.getAuthState().user;
    const newAward: StudentAward = {
      ...data,
      id: `saw-${Date.now()}`,
      date_awarded: new Date().toISOString().split('T')[0],
      status: 'pending', // Pending Admin approval!
      nominated_by_id: curUser?.id || 'prof-teacher',
      nominated_by_name: curUser?.full_name || 'معلم الفصل',
    };
    list.unshift(newAward);
    setLocalItem(STORAGE_KEYS.STUDENT_AWARDS, list);

    // Create approval
    const approvals = this.getApprovals();
    approvals.unshift({
      id: `app-${Date.now()}`,
      target_entity_type: 'star_nomination',
      target_entity_id: newAward.id,
      submitted_by_id: newAward.nominated_by_id,
      submitted_by_name: newAward.nominated_by_name,
      title: `ترشيح نجم الأسبوع: ${data.student_name}`,
      description: `السبب: ${data.reason}`,
      grade_id: data.grade_id,
      status: 'pending',
      created_at: new Date().toISOString(),
    });
    setLocalItem(STORAGE_KEYS.APPROVALS, approvals);

    this.notify();
    return newAward;
  }

  // Digital Library
  public getLibraryResources(): LibraryResource[] {
    return getLocalItem<LibraryResource[]>(STORAGE_KEYS.LIBRARY, defaultLibrary);
  }

  public addLibraryResource(resource: Omit<LibraryResource, 'id' | 'download_count' | 'created_at'>): LibraryResource {
    const list = this.getLibraryResources();
    const newRes: LibraryResource = {
      ...resource,
      id: `lib-${Date.now()}`,
      download_count: 0,
      created_at: new Date().toISOString(),
    };
    list.unshift(newRes);
    setLocalItem(STORAGE_KEYS.LIBRARY, list);
    this.addAuditLog('إضافة مادة للمكتبة الإلكترونية', 'library', newRes.id, `تم إضافة ${resource.title}`);
    this.notify();
    return newRes;
  }

  // Calendar & Events
  public getEvents(): SchoolEvent[] {
    return getLocalItem<SchoolEvent[]>(STORAGE_KEYS.EVENTS, defaultEvents);
  }

  public addEvent(event: Omit<SchoolEvent, 'id'>): SchoolEvent {
    const list = this.getEvents();
    const newEv: SchoolEvent = {
      ...event,
      id: `ev-${Date.now()}`,
    };
    list.push(newEv);
    setLocalItem(STORAGE_KEYS.EVENTS, list);
    this.notify();
    return newEv;
  }

  // Notifications
  public getNotifications(): Notification[] {
    return getLocalItem<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, defaultNotifications);
  }

  public addNotification(notif: Omit<Notification, 'id' | 'created_by_id' | 'created_at' | 'is_read'>): Notification {
    const list = this.getNotifications();
    const curUser = this.getAuthState().user;
    const newNotif: Notification = {
      ...notif,
      id: `notif-${Date.now()}`,
      created_by_id: curUser?.id || 'prof-admin',
      created_at: new Date().toISOString(),
      is_read: false,
    };
    list.unshift(newNotif);
    setLocalItem(STORAGE_KEYS.NOTIFICATIONS, list);
    this.notify();
    return newNotif;
  }

  public markNotificationAsRead(id: string): void {
    const list = this.getNotifications();
    const notif = list.find(n => n.id === id);
    if (notif) {
      notif.is_read = true;
      setLocalItem(STORAGE_KEYS.NOTIFICATIONS, list);
      this.notify();
    }
  }

  // Messages
  public getMessages(userId?: string): Message[] {
    const all = getLocalItem<Message[]>(STORAGE_KEYS.MESSAGES, defaultMessages);
    if (!userId) return all;
    return all.filter(m => m.sender_id === userId || m.receiver_id === userId);
  }

  public sendMessage(receiver_id: string, receiver_name: string, content: string, subject?: string, attachment_url?: string): Message {
    const all = getLocalItem<Message[]>(STORAGE_KEYS.MESSAGES, defaultMessages);
    const curUser = this.getAuthState().user;
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      sender_id: curUser?.id || 'prof-guest',
      sender_name: curUser?.full_name || 'زائر',
      sender_role: curUser?.role || 'visitor',
      receiver_id,
      receiver_name,
      subject,
      content,
      attachment_url,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    all.push(newMsg);
    setLocalItem(STORAGE_KEYS.MESSAGES, all);
    this.notify();
    return newMsg;
  }

  // Complaints
  public getComplaints(): Complaint[] {
    return getLocalItem<Complaint[]>(STORAGE_KEYS.COMPLAINTS, defaultComplaints);
  }

  public addComplaint(subject: string, details: string, submitter_name: string, submitter_phone?: string): Complaint {
    const list = this.getComplaints();
    const curUser = this.getAuthState().user;
    const newCmp: Complaint = {
      id: `cmp-${Date.now()}`,
      submitter_name: submitter_name || curUser?.full_name || 'فاعل خير',
      submitter_phone,
      submitter_role: curUser?.role || 'visitor',
      subject,
      details,
      status: 'new',
      created_at: new Date().toISOString(),
    };
    list.unshift(newCmp);
    setLocalItem(STORAGE_KEYS.COMPLAINTS, list);
    this.notify();
    return newCmp;
  }

  public updateComplaintStatus(id: string, status: Complaint['status'], admin_reply?: string): void {
    const list = this.getComplaints();
    const cmp = list.find(c => c.id === id);
    if (cmp) {
      cmp.status = status;
      if (admin_reply) cmp.admin_reply = admin_reply;
      cmp.updated_at = new Date().toISOString();
      setLocalItem(STORAGE_KEYS.COMPLAINTS, list);
      this.notify();
    }
  }

  // Audit Logs
  public getAuditLogs(): AuditLog[] {
    return getLocalItem<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, defaultAuditLogs);
  }

  public addAuditLog(action: string, entity_type: string, entity_id?: string, details?: string): void {
    const list = this.getAuditLogs();
    const curUser = this.getAuthState().user;
    const newLog: AuditLog = {
      id: `aud-${Date.now()}`,
      user_id: curUser?.id || 'prof-admin',
      user_name: curUser?.full_name || 'النظام',
      user_role: curUser?.role || 'admin',
      action,
      entity_type,
      entity_id,
      details: details || `تم تنفيذ عملية ${action}`,
      timestamp: new Date().toISOString(),
    };
    list.unshift(newLog);
    // keep max 500 logs
    if (list.length > 500) list.pop();
    setLocalItem(STORAGE_KEYS.AUDIT_LOGS, list);
  }

  // Reset to factory seed
  public resetToFactoryDefaults(): void {
    localStorage.clear();
    this.ensureInitialized();
    this.notify();
  }
}

export const storage = new StorageManager();
