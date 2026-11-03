-- ==============================================================================
-- مدرسة الطاهر التعليمية - Al-Taher Educational School Platform
-- Full Database Schema for Supabase / PostgreSQL (31 Tables)
-- With Row Level Security (RLS), Indexes, and Foreign Keys
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (الحسابات الشخصية)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    national_id VARCHAR(30) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('admin', 'vice_principal', 'teacher', 'student', 'visitor')),
    phone VARCHAR(30),
    email VARCHAR(100),
    avatar_url TEXT,
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('male', 'female')),
    is_active BOOLEAN DEFAULT TRUE,
    must_change_password BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ROLES (الأدوار والصلاحيات)
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name_ar VARCHAR(100) NOT NULL,
    permissions JSONB DEFAULT '[]'::jsonb,
    description TEXT
);

-- 3. GRADES (الصفوف الدراسية 1-9)
CREATE TABLE IF NOT EXISTS public.grades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_ar VARCHAR(50) NOT NULL,
    level_order INT UNIQUE NOT NULL CHECK (level_order BETWEEN 1 AND 9),
    cycle VARCHAR(30) NOT NULL CHECK (cycle IN ('primary_lower', 'primary_upper', 'middle')),
    description TEXT
);

-- 4. SECTIONS (الشعب الصفية)
CREATE TABLE IF NOT EXISTS public.sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    name_ar VARCHAR(50) NOT NULL,
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('boys', 'girls')),
    shift_days JSONB DEFAULT '["saturday", "monday", "wednesday"]'::jsonb,
    max_students INT DEFAULT 35
);

-- 5. SUBJECTS (المساقات والمواد الدراسية)
CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_ar VARCHAR(100) NOT NULL,
    code VARCHAR(30) UNIQUE NOT NULL,
    applicable_grades JSONB DEFAULT '[]'::jsonb,
    color VARCHAR(30) DEFAULT '#059669',
    icon VARCHAR(50) DEFAULT 'BookOpen',
    is_active BOOLEAN DEFAULT TRUE
);

-- 6. TEACHERS (بيانات المعلمين)
CREATE TABLE IF NOT EXISTS public.teachers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    national_id VARCHAR(30) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(100),
    specialization VARCHAR(100) NOT NULL,
    hire_date DATE DEFAULT CURRENT_DATE,
    is_active BOOLEAN DEFAULT TRUE,
    assigned_grades JSONB DEFAULT '[]'::jsonb,
    assigned_sections JSONB DEFAULT '[]'::jsonb,
    assigned_subjects JSONB DEFAULT '[]'::jsonb
);

-- 7. STUDENTS (بيانات الطلاب)
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    national_id VARCHAR(30) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    parent_phone VARCHAR(30) NOT NULL,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE RESTRICT,
    section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE RESTRICT,
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('male', 'female')),
    is_active BOOLEAN DEFAULT TRUE,
    must_change_password BOOLEAN DEFAULT TRUE,
    enrollment_date DATE DEFAULT CURRENT_DATE
);

-- 8. TEACHER_ASSIGNMENTS (إسناد المعلمين للشعب)
CREATE TABLE IF NOT EXISTS public.teacher_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE
);

-- 9. ENROLLMENTS (تسجيلات الطلاب التاريخية)
CREATE TABLE IF NOT EXISTS public.enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE RESTRICT,
    section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE RESTRICT,
    academic_year VARCHAR(30) NOT NULL,
    status VARCHAR(30) DEFAULT 'active' CHECK (status IN ('active', 'transferred', 'graduated'))
);

-- 10. SCHEDULES (الجدول الدراسي الأسبوعي)
CREATE TABLE IF NOT EXISTS public.schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    day_of_week VARCHAR(20) NOT NULL CHECK (day_of_week IN ('saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday')),
    period_number INT NOT NULL CHECK (period_number BETWEEN 1 AND 8),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    classroom VARCHAR(50)
);

-- 11. ASSESSMENTS (التقييمات ودفتر العلامات)
CREATE TABLE IF NOT EXISTS public.assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(150) NOT NULL,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL CHECK (type IN ('oral', 'written', 'homework', 'participation', 'exam', 'activity')),
    max_score NUMERIC(5,2) NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    notes TEXT,
    status VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'returned')),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. GRADE_RECORDS (درجات الطلاب الفردية)
CREATE TABLE IF NOT EXISTS public.grade_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    score NUMERIC(5,2) NOT NULL,
    max_score NUMERIC(5,2) NOT NULL,
    teacher_feedback TEXT,
    is_published BOOLEAN DEFAULT FALSE
);

-- 13. CONTENT (المحتوى التعليمي)
CREATE TABLE IF NOT EXISTS public.content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    section_id UUID REFERENCES public.sections(id) ON DELETE SET NULL,
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    content_type VARCHAR(30) NOT NULL CHECK (content_type IN ('pdf', 'worksheet', 'image', 'video', 'presentation', 'link', 'text', 'activity')),
    file_url TEXT,
    file_name VARCHAR(255),
    external_url TEXT,
    unit_name VARCHAR(100),
    lesson_title VARCHAR(100),
    is_public BOOLEAN DEFAULT FALSE,
    status VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'returned')),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. APPROVALS (مركز الاعتمادات الإداري الموحد)
CREATE TABLE IF NOT EXISTS public.approvals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_entity_type VARCHAR(50) NOT NULL,
    target_entity_id UUID NOT NULL,
    submitted_by_id UUID NOT NULL REFERENCES public.profiles(id),
    submitted_by_name VARCHAR(150) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    grade_id UUID REFERENCES public.grades(id) ON DELETE SET NULL,
    section_id UUID REFERENCES public.sections(id) ON DELETE SET NULL,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    status VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'returned')),
    reviewer_id UUID REFERENCES public.profiles(id),
    reviewer_name VARCHAR(150),
    reviewed_at TIMESTAMPTZ,
    return_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. ASSIGNMENTS (الواجبات المدرسية)
CREATE TABLE IF NOT EXISTS public.assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    due_date TIMESTAMPTZ NOT NULL,
    max_score NUMERIC(5,2) DEFAULT 10,
    attachment_url TEXT,
    status VARCHAR(30) DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected', 'returned')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. SUBMISSIONS (تسليمات الطلاب للواجبات)
CREATE TABLE IF NOT EXISTS public.submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    text_answer TEXT,
    attachment_url TEXT,
    status VARCHAR(30) DEFAULT 'submitted' CHECK (status IN ('new', 'submitted', 'under_review', 'graded')),
    score NUMERIC(5,2),
    teacher_feedback TEXT,
    graded_at TIMESTAMPTZ
);

-- 17. EXAMS (الاختبارات الإلكترونية)
CREATE TABLE IF NOT EXISTS public.exams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    duration_minutes INT NOT NULL DEFAULT 45,
    total_score NUMERIC(5,2) NOT NULL,
    start_window TIMESTAMPTZ NOT NULL,
    end_window TIMESTAMPTZ NOT NULL,
    status VARCHAR(30) DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected', 'returned')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. QUESTIONS (أسئلة الاختبارات)
CREATE TABLE IF NOT EXISTS public.questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
    question_type VARCHAR(30) NOT NULL CHECK (question_type IN ('mcq', 'true_false', 'fill_blank', 'short_answer', 'essay')),
    question_text TEXT NOT NULL,
    options JSONB DEFAULT '[]'::jsonb,
    correct_answer TEXT NOT NULL,
    points NUMERIC(4,2) DEFAULT 1,
    explanation TEXT
);

-- 19. EXAM_ANSWERS (إجابات الطلاب على الاختبارات)
CREATE TABLE IF NOT EXISTS public.exam_answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    answers JSONB DEFAULT '{}'::jsonb,
    score NUMERIC(5,2),
    is_submitted BOOLEAN DEFAULT TRUE,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    teacher_feedback TEXT
);

-- 20. ATTENDANCE (سجل الحضور والغياب)
CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    reason TEXT,
    recorded_by_id UUID NOT NULL REFERENCES public.profiles(id)
);

-- 21. NEWSPAPERS (أعداد الجريدة المدرسية الأسبوعية)
CREATE TABLE IF NOT EXISTS public.newspapers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    issue_number INT UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    publication_date DATE NOT NULL,
    cover_image TEXT,
    is_published BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    summary TEXT
);

-- 22. NEWSPAPER_SECTIONS (أقسام ومقالات الجريدة)
CREATE TABLE IF NOT EXISTS public.newspaper_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    issue_id UUID NOT NULL REFERENCES public.newspapers(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    author_name VARCHAR(150) NOT NULL,
    author_role VARCHAR(30) NOT NULL,
    image_url TEXT,
    order_index INT DEFAULT 0,
    poll_data JSONB,
    puzzle_answer TEXT
);

-- 23. MESSAGES (المحادثات الخاصة والمشرفة)
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID NOT NULL REFERENCES public.profiles(id),
    sender_name VARCHAR(150) NOT NULL,
    sender_role VARCHAR(30) NOT NULL,
    receiver_id UUID NOT NULL REFERENCES public.profiles(id),
    receiver_name VARCHAR(150) NOT NULL,
    subject VARCHAR(200),
    content TEXT NOT NULL,
    attachment_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 24. NOTIFICATIONS (الإشعارات الموجهة)
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    target_type VARCHAR(30) NOT NULL CHECK (target_type IN ('all', 'teachers', 'students', 'grade', 'section', 'individual')),
    target_id UUID,
    created_by_id UUID NOT NULL REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 25. EVENTS (الفعاليات والتقويم المدرسي)
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_type VARCHAR(30) NOT NULL CHECK (event_type IN ('exam', 'activity', 'holiday', 'meeting', 'newspaper_release')),
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ,
    target_audience VARCHAR(30) DEFAULT 'all',
    image_url TEXT,
    is_public BOOLEAN DEFAULT TRUE
);

-- 26. LIBRARY_RESOURCES (المكتبة الإلكترونية)
CREATE TABLE IF NOT EXISTS public.library_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    unit VARCHAR(100),
    lesson VARCHAR(100),
    resource_type VARCHAR(30) NOT NULL CHECK (resource_type IN ('pdf', 'worksheet', 'image', 'video', 'presentation', 'link', 'text', 'activity')),
    file_url TEXT,
    file_size VARCHAR(30),
    is_public BOOLEAN DEFAULT TRUE,
    download_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 27. AWARDS (الأوسمة والجوائز)
CREATE TABLE IF NOT EXISTS public.awards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_ar VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    icon VARCHAR(50) NOT NULL,
    color VARCHAR(30) NOT NULL,
    description TEXT
);

-- 28. STUDENT_AWARDS (أوسمة الطلاب ونجوم الأسبوع)
CREATE TABLE IF NOT EXISTS public.student_awards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    student_name VARCHAR(150) NOT NULL,
    grade_id UUID NOT NULL REFERENCES public.grades(id),
    award_id UUID NOT NULL REFERENCES public.awards(id) ON DELETE CASCADE,
    award_name VARCHAR(100) NOT NULL,
    reason TEXT NOT NULL,
    date_awarded DATE DEFAULT CURRENT_DATE,
    status VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'returned')),
    nominated_by_id UUID NOT NULL REFERENCES public.profiles(id),
    nominated_by_name VARCHAR(150) NOT NULL
);

-- 29. COMPLAINTS (صندوق الاقتراحات والشكاوى)
CREATE TABLE IF NOT EXISTS public.complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submitter_name VARCHAR(150) NOT NULL,
    submitter_phone VARCHAR(30),
    submitter_role VARCHAR(30) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    details TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'resolved')),
    admin_reply TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 30. IMPORT_LOGS (سجل عمليات استيراد الطلاب من Excel)
CREATE TABLE IF NOT EXISTS public.import_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_name VARCHAR(255) NOT NULL,
    imported_by_id UUID NOT NULL REFERENCES public.profiles(id),
    grade_id UUID NOT NULL REFERENCES public.grades(id),
    section_id UUID NOT NULL REFERENCES public.sections(id),
    gender VARCHAR(10) NOT NULL,
    total_records INT NOT NULL,
    successful_records INT NOT NULL,
    failed_records INT NOT NULL,
    errors JSONB DEFAULT '[]'::jsonb,
    imported_at TIMESTAMPTZ DEFAULT NOW()
);

-- 31. AUDIT_LOGS (سجل التدقيق الإداري والعمليات)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id),
    user_name VARCHAR(150) NOT NULL,
    user_role VARCHAR(30) NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    details TEXT NOT NULL,
    ip_address VARCHAR(45),
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR HIGH-PERFORMANCE QUERYING
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_students_national_id ON public.students(national_id);
CREATE INDEX IF NOT EXISTS idx_teachers_national_id ON public.teachers(national_id);
CREATE INDEX IF NOT EXISTS idx_students_grade_section ON public.students(grade_id, section_id);
CREATE INDEX IF NOT EXISTS idx_grade_records_student ON public.grade_records(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON public.attendance(student_id, date);
CREATE INDEX IF NOT EXISTS idx_schedules_grade_section ON public.schedules(grade_id, section_id);
CREATE INDEX IF NOT EXISTS idx_schedules_teacher ON public.schedules(teacher_id);
CREATE INDEX IF NOT EXISTS idx_approvals_status ON public.approvals(status);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grade_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can view own profile; Admins can view and edit all
CREATE POLICY "Profiles viewable by user and admin" ON public.profiles
    FOR SELECT USING (auth.uid() = id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'vice_principal'));

-- Students: Only student, their parents via student login, their assigned teacher, or admin can read
CREATE POLICY "Students readable by authorized roles" ON public.students
    FOR SELECT USING (
        profile_id = auth.uid() OR 
        (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'vice_principal') OR
        section_id IN (SELECT unnest(assigned_sections) FROM public.teachers WHERE profile_id = auth.uid())
    );

-- Grade Records: Only approved/published records viewable by students
CREATE POLICY "Grade records viewable when published" ON public.grade_records
    FOR SELECT USING (
        is_published = TRUE AND student_id IN (SELECT id FROM public.students WHERE profile_id = auth.uid())
        OR (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'vice_principal', 'teacher')
    );

-- Messages: Only sender or receiver
CREATE POLICY "Messages private between parties" ON public.messages
    FOR ALL USING (
        sender_id = auth.uid() OR receiver_id = auth.uid() OR
        (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
    );
