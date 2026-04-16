-- Way2Vidyalaya Database Schema
-- PostgreSQL

-- Students Table
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
    nationality VARCHAR(100),
    country VARCHAR(100),
    city VARCHAR(100),
    address TEXT,
    passport_number VARCHAR(50),
    profile_image VARCHAR(500),
    academic_level VARCHAR(20) CHECK (academic_level IN ('high_school', 'bachelors', 'masters', 'phd')),
    gpa DECIMAL(4,2),
    test_scores JSONB DEFAULT '{}',
    google_id VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'manager', 'counselor')),
    phone VARCHAR(20),
    avatar VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    permissions JSONB DEFAULT '{}',
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Universities Table
CREATE TABLE IF NOT EXISTS universities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(300) NOT NULL,
    slug VARCHAR(350) NOT NULL UNIQUE,
    country VARCHAR(100) NOT NULL,
    city VARCHAR(100),
    description TEXT,
    overview TEXT,
    logo VARCHAR(500),
    banner_image VARCHAR(500),
    website VARCHAR(500),
    application_url VARCHAR(500),
    ranking INTEGER,
    ranking_source VARCHAR(100),
    type VARCHAR(10) DEFAULT 'public' CHECK (type IN ('public', 'private', 'deemed')),
    accreditation VARCHAR(200),
    established_year INTEGER,
    application_fee DECIMAL(10,2) DEFAULT 0,
    application_fee_currency VARCHAR(10) DEFAULT 'USD',
    tuition_fee_min DECIMAL(12,2),
    tuition_fee_max DECIMAL(12,2),
    tuition_fee_currency VARCHAR(10) DEFAULT 'USD',
    scholarships_available BOOLEAN DEFAULT FALSE,
    scholarship_details TEXT,
    required_documents JSONB DEFAULT '["passport","transcripts","certificates","sop","recommendation_letters"]',
    admission_requirements JSONB DEFAULT '{}',
    intake_months JSONB DEFAULT '[]',
    accommodation_available BOOLEAN DEFAULT FALSE,
    campus_facilities JSONB DEFAULT '[]',
    contact_email VARCHAR(255),
    contact_phone VARCHAR(30),
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    total_students INTEGER,
    acceptance_rate DECIMAL(5,2),
    meta_title VARCHAR(200),
    meta_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses Table
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    name VARCHAR(300) NOT NULL,
    slug VARCHAR(350) NOT NULL,
    level VARCHAR(20) NOT NULL CHECK (level IN ('diploma', 'bachelors', 'masters', 'phd', 'certificate')),
    department VARCHAR(200),
    duration VARCHAR(50),
    duration_years DECIMAL(3,1),
    description TEXT,
    curriculum JSONB DEFAULT '[]',
    tuition_fee DECIMAL(12,2),
    tuition_fee_currency VARCHAR(10) DEFAULT 'USD',
    fee_per VARCHAR(10) DEFAULT 'year' CHECK (fee_per IN ('year', 'semester', 'total')),
    intake_months JSONB DEFAULT '[]',
    eligibility TEXT,
    language VARCHAR(50) DEFAULT 'English',
    mode VARCHAR(15) DEFAULT 'full_time' CHECK (mode IN ('full_time', 'part_time', 'online', 'hybrid')),
    seats_available INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Applications Table
CREATE TABLE IF NOT EXISTS applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id),
    application_number VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(20) DEFAULT 'draft',
    personal_details JSONB DEFAULT '{}',
    academic_history JSONB DEFAULT '[]',
    test_scores JSONB DEFAULT '{}',
    statement_of_purpose TEXT,
    additional_info JSONB DEFAULT '{}',
    total_fee DECIMAL(12,2) DEFAULT 0,
    fee_currency VARCHAR(10) DEFAULT 'USD',
    payment_status VARCHAR(15) DEFAULT 'pending',
    submitted_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Application Universities (Junction Table)
CREATE TABLE IF NOT EXISTS application_universities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    university_id UUID NOT NULL REFERENCES universities(id),
    course_id UUID REFERENCES courses(id),
    status VARCHAR(20) DEFAULT 'pending',
    application_fee DECIMAL(10,2) DEFAULT 0,
    fee_paid BOOLEAN DEFAULT FALSE,
    bot_submission_status VARCHAR(20) DEFAULT 'pending',
    bot_submission_log JSONB DEFAULT '[]',
    confirmation_number VARCHAR(100),
    university_response JSONB DEFAULT '{}',
    submitted_at TIMESTAMP,
    response_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Documents Table
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id),
    application_id UUID REFERENCES applications(id),
    type VARCHAR(30) NOT NULL,
    name VARCHAR(300) NOT NULL,
    original_name VARCHAR(500) NOT NULL,
    file_path VARCHAR(1000) NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    is_verified BOOLEAN DEFAULT FALSE,
    verified_by UUID,
    verified_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id),
    application_id UUID REFERENCES applications(id),
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    gateway VARCHAR(10) NOT NULL CHECK (gateway IN ('razorpay', 'stripe')),
    gateway_order_id VARCHAR(200),
    gateway_payment_id VARCHAR(200),
    gateway_signature VARCHAR(500),
    status VARCHAR(15) DEFAULT 'created',
    payment_method VARCHAR(50),
    description TEXT,
    metadata JSONB DEFAULT '{}',
    paid_at TIMESTAMP,
    refunded_at TIMESTAMP,
    receipt_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cart Items Table
CREATE TABLE IF NOT EXISTS cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id),
    university_id UUID NOT NULL REFERENCES universities(id),
    course_id UUID REFERENCES courses(id),
    application_fee DECIMAL(10,2) DEFAULT 0,
    fee_currency VARCHAR(10) DEFAULT 'USD',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, university_id, course_id)
);

-- Loan Requests Table
CREATE TABLE IF NOT EXISTS loan_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id),
    university_id UUID REFERENCES universities(id),
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    purpose TEXT,
    status VARCHAR(15) DEFAULT 'pending',
    documents JSONB DEFAULT '[]',
    notes TEXT,
    reviewed_by UUID,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CRM Leads Table
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(30),
    country VARCHAR(100),
    source VARCHAR(20) DEFAULT 'website',
    stage VARCHAR(30) DEFAULT 'new_lead',
    assigned_to UUID REFERENCES admins(id),
    interested_in JSONB DEFAULT '{}',
    notes TEXT,
    activities JSONB DEFAULT '[]',
    tags JSONB DEFAULT '[]',
    last_contacted TIMESTAMP,
    converted_student_id UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages Table
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_type VARCHAR(10) NOT NULL,
    sender_id UUID NOT NULL,
    receiver_type VARCHAR(10) NOT NULL,
    receiver_id UUID NOT NULL,
    subject VARCHAR(300),
    content TEXT NOT NULL,
    attachments JSONB DEFAULT '[]',
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_type VARCHAR(10) NOT NULL,
    user_id UUID NOT NULL,
    title VARCHAR(300) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(15) DEFAULT 'info',
    data JSONB DEFAULT '{}',
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_admins_email ON admins(email);
CREATE INDEX idx_universities_country ON universities(country);
CREATE INDEX idx_universities_slug ON universities(slug);
CREATE INDEX idx_universities_featured ON universities(is_featured) WHERE is_featured = TRUE;
CREATE INDEX idx_courses_university ON courses(university_id);
CREATE INDEX idx_applications_student ON applications(student_id);
CREATE INDEX idx_app_unis_application ON application_universities(application_id);
CREATE INDEX idx_app_unis_university ON application_universities(university_id);
CREATE INDEX idx_documents_student ON documents(student_id);
CREATE INDEX idx_payments_student ON payments(student_id);
CREATE INDEX idx_cart_student ON cart_items(student_id);
CREATE INDEX idx_leads_stage ON leads(stage);
CREATE INDEX idx_leads_source ON leads(source);
CREATE INDEX idx_notifications_user ON notifications(user_type, user_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_type, receiver_id);
