/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Data models matching the 31 Supabase / PostgreSQL database tables
 * for Al-Taher Educational School Platform (منصة مدرسة الطاهر التعليمية).
 */

export type UserRole = 'admin' | 'vice_principal' | 'teacher' | 'student' | 'visitor';

export type GenderType = 'boys' | 'girls' | 'mixed';

export type AssessmentType = 'oral' | 'written' | 'homework' | 'participation' | 'exam' | 'activity';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'returned';

export type ContentType = 'pdf' | 'worksheet' | 'image' | 'video' | 'presentation' | 'link' | 'text' | 'activity';

export type SubmissionStatus = 'new' | 'submitted' | 'under_review' | 'graded';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export type ComplaintStatus = 'new' | 'under_review' | 'resolved';

// 1. profiles
export interface Profile {
  id: string; // matches auth user ID or National ID
  national_id: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  email?: string;
  avatar_url?: string;
  gender: 'male' | 'female';
  is_active: boolean;
  must_change_password?: boolean;
  created_at: string;
  updated_at: string;
}

// 2. roles
export interface Role {
  id: string;
  name: string;
  display_name_ar: string;
  permissions: string[];
  description?: string;
}

// 3. teachers
export interface Teacher {
  id: string;
  profile_id: string;
  national_id: string;
  full_name: string;
  phone: string;
  email?: string;
  specialization: string;
  hire_date: string;
  is_active: boolean;
  assigned_grades: string[]; // Grade IDs
  assigned_sections: string[]; // Section IDs
  assigned_subjects: string[]; // Subject IDs
}

// 4. students
export interface Student {
  id: string;
  profile_id: string;
  national_id: string;
  full_name: string;
  parent_phone: string;
  grade_id: string;
  section_id: string;
  gender: 'male' | 'female';
  is_active: boolean;
  must_change_password: boolean;
  enrollment_date: string;
}

// 5. grades (الصفوف 1 - 9)
export interface Grade {
  id: string;
  name_ar: string;
  level_order: number; // 1 to 9
  cycle: 'primary_lower' | 'primary_upper' | 'middle'; // 1-2, 3-6, 7-9
  description?: string;
}

// 6. sections (الشعب)
export interface Section {
  id: string;
  grade_id: string;
  name_ar: string; // مثلا: شعبة (أ), شعبة (ب)
  gender: 'boys' | 'girls';
  shift_days: string[]; // Boys: Sat/Mon/Wed, Girls: Sun/Tue/Thu
  max_students: number;
}

// 7. subjects (المساقات)
export interface Subject {
  id: string;
  name_ar: string;
  code: string;
  applicable_grades: string[]; // Grade IDs
  color: string;
  icon: string;
  is_active: boolean;
}

// 8. teacher_assignments
export interface TeacherAssignment {
  id: string;
  teacher_id: string;
  subject_id: string;
  grade_id: string;
  section_id: string;
}

// 9. enrollments
export interface Enrollment {
  id: string;
  student_id: string;
  grade_id: string;
  section_id: string;
  academic_year: string;
  status: 'active' | 'transferred' | 'graduated';
}

// 10. schedules
export interface ScheduleItem {
  id: string;
  day_of_week: 'saturday' | 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday';
  period_number: number; // 1 to 6
  start_time: string;
  end_time: string;
  grade_id: string;
  section_id: string;
  subject_id: string;
  teacher_id: string;
  classroom?: string;
}

// 11. assessments
export interface Assessment {
  id: string;
  title: string;
  subject_id: string;
  grade_id: string;
  section_id: string;
  teacher_id: string;
  type: AssessmentType;
  max_score: number;
  date: string;
  notes?: string;
  status: ApprovalStatus;
  rejection_reason?: string;
  created_at: string;
}

// 12. grade_records
export interface GradeRecord {
  id: string;
  assessment_id: string;
  student_id: string;
  score: number;
  max_score: number;
  teacher_feedback?: string;
  is_published: boolean;
}

// 13. content
export interface EducationalContent {
  id: string;
  title: string;
  description: string;
  subject_id: string;
  grade_id: string;
  section_id?: string;
  teacher_id: string;
  content_type: ContentType;
  file_url?: string;
  file_name?: string;
  external_url?: string;
  unit_name?: string;
  lesson_title?: string;
  is_public: boolean; // Accessible to visitors
  status: ApprovalStatus;
  rejection_reason?: string;
  created_at: string;
}

// 14. approvals
export interface ApprovalRequest {
  id: string;
  target_entity_type: 'grade_book' | 'content' | 'newspaper_article' | 'star_nomination' | 'activity';
  target_entity_id: string;
  submitted_by_id: string;
  submitted_by_name: string;
  title: string;
  description: string;
  grade_id?: string;
  section_id?: string;
  subject_id?: string;
  status: ApprovalStatus;
  reviewer_id?: string;
  reviewer_name?: string;
  reviewed_at?: string;
  return_reason?: string;
  created_at: string;
}

// 15. assignments
export interface Assignment {
  id: string;
  title: string;
  description: string;
  subject_id: string;
  grade_id: string;
  section_id: string;
  teacher_id: string;
  due_date: string;
  max_score: number;
  attachment_url?: string;
  status: ApprovalStatus;
  created_at: string;
}

// 16. submissions
export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  submitted_at: string;
  text_answer?: string;
  attachment_url?: string;
  status: SubmissionStatus;
  score?: number;
  teacher_feedback?: string;
  graded_at?: string;
}

// 17. exams
export interface Exam {
  id: string;
  title: string;
  description?: string;
  subject_id: string;
  grade_id: string;
  section_id: string;
  teacher_id: string;
  duration_minutes: number;
  total_score: number;
  start_window: string;
  end_window: string;
  status: ApprovalStatus;
  created_at: string;
}

// 18. questions
export interface Question {
  id: string;
  exam_id: string;
  question_type: 'mcq' | 'true_false' | 'fill_blank' | 'short_answer' | 'essay';
  question_text: string;
  options?: string[]; // for MCQ
  correct_answer: string;
  points: number;
  explanation?: string;
}

// 19. exam_answers
export interface ExamAnswer {
  id: string;
  exam_id: string;
  student_id: string;
  answers: Record<string, string>; // questionId -> answer
  score?: number;
  is_submitted: boolean;
  submitted_at?: string;
  teacher_feedback?: string;
}

// 20. attendance
export interface Attendance {
  id: string;
  date: string;
  student_id: string;
  grade_id: string;
  section_id: string;
  status: AttendanceStatus;
  reason?: string;
  recorded_by_id: string;
}

// 21. newspapers
export interface NewspaperIssue {
  id: string;
  issue_number: number;
  title: string;
  publication_date: string;
  cover_image: string;
  is_published: boolean;
  is_archived: boolean;
  summary: string;
}

// 22. newspaper_sections
export interface NewspaperArticle {
  id: string;
  issue_id: string;
  category: 'cover' | 'school_news' | 'star_of_week' | 'arabic_corner' | 'math_corner' | 'english_corner' | 'science_corner' | 'personality' | 'did_you_know' | 'student_creations' | 'activities' | 'weekly_challenge' | 'puzzles';
  title: string;
  content: string;
  author_name: string;
  author_role: 'teacher' | 'student' | 'admin';
  image_url?: string;
  order_index: number;
  poll_data?: {
    question: string;
    options: { text: string; votes: number }[];
  };
  puzzle_answer?: string;
}

// 23. messages
export interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_role: UserRole;
  receiver_id: string;
  receiver_name: string;
  subject?: string;
  content: string;
  attachment_url?: string;
  is_read: boolean;
  created_at: string;
}

// 24. notifications
export interface Notification {
  id: string;
  title: string;
  message: string;
  target_type: 'all' | 'teachers' | 'students' | 'grade' | 'section' | 'individual';
  target_id?: string;
  created_by_id: string;
  created_at: string;
  is_read?: boolean;
}

// 25. events
export interface SchoolEvent {
  id: string;
  title: string;
  description: string;
  event_type: 'exam' | 'activity' | 'holiday' | 'meeting' | 'newspaper_release';
  start_date: string;
  end_date?: string;
  target_audience: 'all' | 'teachers' | 'students' | 'parents' | 'visitors';
  image_url?: string;
  is_public: boolean;
}

// 26. library_resources
export interface LibraryResource {
  id: string;
  title: string;
  description: string;
  subject_id: string;
  grade_id: string;
  unit?: string;
  lesson?: string;
  resource_type: ContentType;
  file_url?: string;
  file_size?: string;
  is_public: boolean;
  download_count: number;
  created_at: string;
}

// 27. awards
export interface AwardBadge {
  id: string;
  name_ar: string;
  category: 'star_of_week' | 'excellence' | 'participation' | 'reading' | 'science' | 'math' | 'commitment' | 'behavior' | 'creativity';
  icon: string;
  color: string;
  description: string;
}

// 28. student_awards
export interface StudentAward {
  id: string;
  student_id: string;
  student_name: string;
  grade_id: string;
  award_id: string;
  award_name: string;
  reason: string;
  date_awarded: string;
  status: ApprovalStatus;
  nominated_by_id: string;
  nominated_by_name: string;
}

// 29. complaints
export interface Complaint {
  id: string;
  submitter_name: string;
  submitter_phone?: string;
  submitter_role: UserRole;
  subject: string;
  details: string;
  status: ComplaintStatus;
  admin_reply?: string;
  created_at: string;
  updated_at?: string;
}

// 30. import_logs
export interface ImportLog {
  id: string;
  file_name: string;
  imported_by_id: string;
  grade_id: string;
  section_id: string;
  gender: 'boys' | 'girls';
  total_records: number;
  successful_records: number;
  failed_records: number;
  errors?: string[];
  imported_at: string;
}

// 31. audit_logs
export interface AuditLog {
  id: string;
  user_id: string;
  user_name: string;
  user_role: UserRole;
  action: string;
  entity_type: string;
  entity_id?: string;
  details: string;
  ip_address?: string;
  timestamp: string;
}
