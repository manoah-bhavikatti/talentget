// User Types
export type UserRole = 'student' | 'college' | 'company' | 'alumni' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
  profile?: any;
}

export interface Student extends User {
  role: 'student';
  collegeId: string;
  department: string;
  year: number;
  cgpa: number;
  skills: string[];
  resume?: string;
  phone?: string;
  linkedIn?: string;
  github?: string;
}

export interface College extends User {
  role: 'college';
  collegeName: string;
  location: string;
  website?: string;
  accreditation?: string;
  totalStudents: number;
  placementOfficer: string;
  phone: string;
}

export interface Company extends User {
  role: 'company';
  companyName: string;
  industry: string;
  website?: string;
  description?: string;
  logo?: string;
  hrContact: string;
  hrEmail: string;
  hrPhone: string;
}

// Job/Drive Types
export interface JobDrive {
  id: string;
  companyId: string;
  companyName: string;
  companyLogo?: string;
  title: string;
  description: string;
  roles: JobRole[];
  eligibility: Eligibility;
  driveDate: Date;
  lastDateToApply: Date;
  location: string;
  driveMode: 'online' | 'offline' | 'hybrid';
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: Date;
}

export interface JobRole {
  id: string;
  title: string;
  package: number; // LPA
  type: 'full-time' | 'internship' | 'ppo';
  openings: number;
  description?: string;
}

export interface Eligibility {
  minCGPA: number;
  allowedDepartments: string[];
  allowedYears: number[];
  backlogs: number;
  skills?: string[];
}

// Application Types
export type ApplicationStatus =
  | 'applied'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'interviewed'
  | 'selected'
  | 'rejected'
  | 'withdrawn'
  | 'on_hold';

export interface Application {
  id: string;
  studentId: string;
  studentName: string;
  driveId: string;
  roleId: string;
  status: ApplicationStatus;
  appliedAt: Date;
  updatedAt: Date;
  interviewSlot?: Date;
  feedback?: string;
}

// Analytics Types
export interface PlacementStats {
  totalStudents: number;
  placedStudents: number;
  placementPercentage: number;
  averagePackage: number;
  highestPackage: number;
  totalOffers: number;
  totalCompanies: number;
  departmentWise: DepartmentStats[];
}

export interface DepartmentStats {
  department: string;
  totalStudents: number;
  placedStudents: number;
  averagePackage: number;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  link?: string;
  createdAt: Date;
}
