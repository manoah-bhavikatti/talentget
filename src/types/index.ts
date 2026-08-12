// Global type definitions for Campus Connect India

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
}

export interface Student {
  id: string;
  userId: string;
  user: User;
  collegeId: string;
  college: College;
  rollNumber: string;
  department: string;
  year: number;
  cgpa: number;
  tenthPercent?: number;
  twelfthPercent?: number;
  backlogs: number;
  dateOfBirth?: Date;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  about?: string;
  skills: string[];
  resumeUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  leetcodeUsername?: string;
  githubUsername?: string;
  codeforcesUsername?: string;
  codechefUsername?: string;
  hackerrankUsername?: string;
  leetcodeSolved: number;
  leetcodeEasy: number;
  leetcodeMedium: number;
  leetcodeHard: number;
  githubRepos: number;
  codeforcesRating: number;
  codeforcesContests: number;
  codechefStars: number;
  hackerrankBadges: number;
  hackerrankCertificates: number;
  readinessScore: number;
  codingStatsUpdatedAt?: Date;
  isPlaced: boolean;
  placedCompany?: string;
  placedPackage?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface College {
  id: string;
  userId: string;
  user: User;
  collegeName: string;
  slug?: string;
  collegeCode?: string;
  university?: string;
  website?: string;
  logoUrl?: string;
  inviteCode?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  tpoName?: string;
  tpoDesignation?: string;
  tpoEmail?: string;
  tpoPhone?: string;
  totalStudents: number;
  subscriptionPlan: string;
  subscriptionEndDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Company {
  id: string;
  userId: string;
  user: User;
  companyName: string;
  industry?: string;
  website?: string;
  logoUrl?: string;
  description?: string;
  employeeCount?: string;
  hrName?: string;
  hrDesignation?: string;
  hrEmail?: string;
  hrPhone?: string;
  headquarters?: string;
  locations: string[];
  coverImageUrl?: string;
  primaryColor?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  notificationPreferences?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobDrive {
  id: string;
  companyId: string;
  company: Company;
  title: string;
  description?: string;
  minCGPA: number;
  allowedDepartments: string[];
  allowedYears: number[];
  maxBacklogs: number;
  requiredSkills: string[];
  driveDate: Date;
  lastDateToApply: Date;
  location?: string;
  driveMode: DriveMode;
  status: DriveStatus;
  attachmentUrl?: string;
  selectionProcess: string[];
  createdAt: Date;
  updatedAt: Date;
  roles?: JobRole[];
}

export interface JobRole {
  id: string;
  driveId: string;
  drive: JobDrive;
  title: string;
  description?: string;
  package: number;
  jobType: JobType;
  openings: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Application {
  id: string;
  studentId: string;
  student: Student;
  driveId: string;
  drive: JobDrive;
  roleId: string;
  role: JobRole;
  status: ApplicationStatus;
  interviewSlot?: Date;
  feedback?: string;
  resumeUrl?: string;
  appliedAt: Date;
  updatedAt: Date;
}

export interface ExternalApplication {
  id: string;
  studentId: string;
  student: Student;
  companyName: string;
  roleTitle: string;
  location?: string;
  jobUrl?: string;
  source?: string;
  status: ApplicationStatus;
  appliedAt: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApplicationDisplay {
  id: string;
  type: 'on-campus' | 'off-campus';
  companyName: string;
  roleTitle: string;
  location: string;
  status: ApplicationStatus;
  appliedAt: Date;
  updatedAt: Date;
  notes: string;
  source: string;
  package?: number;
  interviewSlot?: Date;
  raw?: Application | ExternalApplication;
}

export interface OfferLetter {
  id: string;
  applicationId: string;
  application: Application;
  companyId: string;
  company: Company;
  studentId: string;
  student: Student;
  roleTitle: string;
  packageLPA: number;
  joiningDate?: Date;
  location?: string;
  offerLetterUrl?: string;
  additionalTerms?: string;
  status: OfferLetterStatus;
  responseDeadline?: Date;
  acceptedAt?: Date;
  declinedAt?: Date;
  declineReason?: string;
  digitalSignature?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  user: User;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
  isRead: boolean;
  createdAt: Date;
}

export interface Broadcast {
  id: string;
  companyId: string;
  company: Company;
  driveId?: string;
  drive?: JobDrive;
  title: string;
  content: string;
  targetStatus?: ApplicationStatus;
  createdAt: Date;
}

// Enums
export enum UserRole {
  STUDENT = 'STUDENT',
  COLLEGE = 'COLLEGE',
  COMPANY = 'COMPANY',
  ALUMNI = 'ALUMNI',
  ADMIN = 'ADMIN'
}

export enum ApplicationStatus {
  APPLIED = 'APPLIED',
  SHORTLISTED = 'SHORTLISTED',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  INTERVIEWED = 'INTERVIEWED',
  SELECTED = 'SELECTED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN'
}

export enum DriveStatus {
  DRAFT = 'DRAFT',
  UPCOMING = 'UPCOMING',
  ONGOING = 'ONGOING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum DriveMode {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  HYBRID = 'HYBRID'
}

export enum JobType {
  FULL_TIME = 'FULL_TIME',
  INTERNSHIP = 'INTERNSHIP',
  CONTRACT = 'CONTRACT'
}

export enum NotificationType {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ERROR = 'ERROR'
}

export enum OfferLetterStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  EXPIRED = 'EXPIRED',
  REVOKED = 'REVOKED'
}

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Dashboard specific types
export interface DashboardStats {
  totalApplications: number;
  activeApplications: number;
  interviewsScheduled: number;
  offersReceived: number;
  companiesApplied: number;
  profileCompletion: number;
}

export interface ApplicationFilters {
  status?: ApplicationStatus;
  company?: string;
  role?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  phone?: string;
}

export interface StudentProfileForm {
  rollNumber: string;
  department: string;
  year: number;
  cgpa: number;
  tenthPercent?: number;
  twelfthPercent?: number;
  backlogs?: number;
  dateOfBirth?: Date;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  about?: string;
  skills: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  leetcodeUsername?: string;
  githubUsername?: string;
}

// Component Props Types
export interface StatusBadgeProps {
  status: ApplicationStatus | DriveStatus | OfferLetterStatus;
  className?: string;
}

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Chart Data Types
export interface ChartData {
  name: string;
  value: number;
  color?: string;
}

export interface TimeSeriesData {
  date: string;
  applications: number;
  interviews: number;
  offers: number;
}
