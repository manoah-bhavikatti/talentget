-- Performance optimization indexes for 10,000+ concurrent users
-- These indexes target the most common query patterns

-- JobDrive performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_job_drives_status_date" 
ON "job_drives" (status, "driveDate", "lastDateToApply");

CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_job_drives_company_status" 
ON "job_drives" ("companyId", status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_job_drives_eligibility" 
ON "job_drives" ("minCGPA", "maxBacklogs");

-- Application performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_applications_student_status" 
ON "applications" ("studentId", status, "appliedAt");

CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_applications_drive_status" 
ON "applications" ("driveId", status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_applications_status_date" 
ON "applications" (status, "appliedAt");

-- Student performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_students_college_placed" 
ON "students" ("collegeId", "isPlaced");

CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_students_college_dept_year" 
ON "students" ("collegeId", "department", "year");

CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_students_cgpa" 
ON "students" ("cgpa" DESC) WHERE "cgpa" IS NOT NULL;

-- Notification performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_notifications_user_read" 
ON "notifications" ("userId", "isRead", "createdAt");

-- User performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_users_role_active" 
ON "users" (role, "isActive");

CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_users_email_verified" 
ON "users" (email, "isVerified");

-- Company performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_companies_name" 
ON "companies" ("companyName");

-- Message performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_messages_conversation" 
ON "messages" ("conversationId", "createdAt");

-- Payment performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_payments_user_status" 
ON "payments" ("userId", status, "createdAt");

-- Document performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_documents_student_type" 
ON "documents" ("studentId", "documentType");

-- CollegeDrive junction table indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_college_drives_college_drive" 
ON "college_drives" ("collegeId", "driveId");

-- Analytics and logging tables (if they exist)
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_analytics_timestamp" 
ON "analytics_logs" (timestamp DESC) WHERE timestamp IS NOT NULL;

-- Partial indexes for common queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_applications_active" 
ON "applications" ("studentId", "appliedAt") 
WHERE status IN ('APPLIED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED');

CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_drives_upcoming" 
ON "job_drives" ("driveDate", "lastDateToApply") 
WHERE status IN ('UPCOMING', 'ONGOING');

-- Composite indexes for dashboard queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_student_dashboard" 
ON "students" ("collegeId", "isPlaced", "cgpa", "createdAt");

-- Job search optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_job_search" 
ON "job_drives" (status, "driveDate", "minCGPA", "maxBacklogs");

-- Application tracking for companies
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_company_applications" 
ON "applications" ("driveId", status, "appliedAt");

-- Notification delivery optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_notifications_delivery" 
ON "notifications" ("isRead", "createdAt", "type");

-- Comment on indexes
COMMENT ON INDEX "idx_job_drives_status_date" IS 'Optimizes drive listing and filtering queries';
COMMENT ON INDEX "idx_applications_student_status" IS 'Optimizes student application dashboard queries';
COMMENT ON INDEX "idx_students_college_placed" IS 'Optimizes college analytics and placement tracking';
COMMENT ON INDEX "idx_notifications_user_read" IS 'Optimizes notification delivery and read status tracking';
