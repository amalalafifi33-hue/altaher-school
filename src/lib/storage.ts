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

const defaultSections: Section[] = [];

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
];

// In a real database passwords are hash-checked; here we store securely keyed by national_id
const defaultPasswords: Record<string, string> = {
  '100000001': 'admin123',
};

const defaultTeachers: Teacher[] = [];

const defaultStudents: Student[] = [];

const defaultSchedules: ScheduleItem[] = [];

const defaultAssessments: Assessment[] = [];

const defaultGradeRecords: GradeRecord[] = [];

const defaultContent: EducationalContent[] = [];

const defaultApprovals: ApprovalRequest[] = [];

const defaultHomework: Assignment[] = [];

const defaultSubmissions: Submission[] = [];

const defaultExams: Exam[] = [];

const defaultQuestions: Question[] = [];

const defaultExamAnswers: ExamAnswer[] = [];

const defaultAttendance: Attendance[] = [];

const defaultNewspapers: NewspaperIssue[] = [];

const defaultNewspaperArticles: NewspaperArticle[] = [];

const defaultAwards: AwardBadge[] = [
  { id: 'aw-star', name_ar: 'نجم الأسبوع الماسي', category: 'star_of_week', icon: 'Star', color: '#eab308', description: 'يُمنح للطالب الأكثر تميزاً في السلوك والتحصيل والمبادرة' },
  { id: 'aw-excellence', name_ar: 'وسام التفوق الدراسي', category: 'excellence', icon: 'Trophy', color: '#059669', description: 'لإحراز الدرجات العالية والاجتهاد الدائم' },
  { id: 'aw-reading', name_ar: 'فارس القراءة والمطالعة', category: 'reading', icon: 'BookOpen', color: '#2563eb', description: 'لتلخيص واستعارة أكبر عدد من الكتب المفيدة' },
  { id: 'aw-behavior', name_ar: 'وسام الأخلاق الرفيعة', category: 'behavior', icon: 'Heart', color: '#ec4899', description: 'للتعاون والاحترام ومساعدة الزملاء' },
];

const defaultStudentAwards: StudentAward[] = [];

const defaultLibrary: LibraryResource[] = [];

const defaultEvents: SchoolEvent[] = [];

const defaultNotifications: Notification[] = [];

const defaultAuditLogs: AuditLog[] = [];

const defaultComplaints: Complaint[] = [];

const defaultMessages: Message[] = [];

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
    const cleanupKey = 'altaher_demo_cleanup_v1';
    if (!localStorage.getItem(cleanupKey)) {
      const existing = getLocalItem<Profile[]>(STORAGE_KEYS.PROFILES, []);
      const admin = existing.find(p => p.id === 'prof-admin' && p.role === 'admin') || defaultProfiles[0];
      const passwords = getLocalItem<Record<string, string>>(STORAGE_KEYS.PASSWORDS, defaultPasswords);
      const adminPassword = passwords[admin.national_id] ?? defaultPasswords[defaultProfiles[0].national_id];
      for (const [name, key] of Object.entries(STORAGE_KEYS)) {
        if (['SETTINGS', 'GRADES', 'SUBJECTS', 'AWARDS', 'PROFILES', 'PASSWORDS'].includes(name)) continue;
        localStorage.removeItem(key);
      }
      setLocalItem(STORAGE_KEYS.PROFILES, [admin]);
      setLocalItem(STORAGE_KEYS.PASSWORDS, { [admin.national_id]: adminPassword });
      localStorage.setItem(cleanupKey, '1');
    }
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
