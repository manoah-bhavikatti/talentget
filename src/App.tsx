import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/lib/auth-context";
import { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";

// Loading component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <Loader2 className="h-8 w-8 animate-spin" />
  </div>
);

import ScrollToTop from "./components/ScrollToTop";

// Landing & Static Pages
import Index from "./pages/Index";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import HelpSupport from "./pages/HelpSupport";

const Notifications = lazy(() => import("./pages/Notifications"));
const Messages = lazy(() => import("./pages/Messages"));
import AboutUs from "./pages/AboutUs";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";

// Auth Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Lazy loaded Student Pages
const StudentDashboard = lazy(() => import("./pages/student/Dashboard"));
const StudentCompanies = lazy(() => import("./pages/student/Companies"));
const StudentApplications = lazy(() => import("./pages/student/Applications"));
const StudentProfile = lazy(() => import("./pages/student/Profile"));
const StudentPortfolio = lazy(() => import("./pages/student/Portfolio"));
const StudentOffers = lazy(() => import("./pages/student/Offers"));
const StudentInterviews = lazy(() => import("./pages/student/Interviews"));
const AlumniReferrals = lazy(() => import("./pages/student/AlumniReferrals"));
const MockInterviews = lazy(() => import("./pages/student/MockInterviews"));

// Lazy loaded College Admin Pages
const CollegeDashboard = lazy(() => import("./pages/college/Dashboard"));
const CollegeStudents = lazy(() => import("./pages/college/Students"));
const CollegeAnalytics = lazy(() => import("./pages/college/Analytics"));
const CollegePlacementPolicy = lazy(() => import("./pages/college/PlacementPolicy"));
const CollegeCompanies = lazy(() => import("./pages/college/Companies"));
const CollegeApplications = lazy(() => import("./pages/college/Applications"));
const CollegeSettings = lazy(() => import("./pages/college/Settings"));
const CollegeDrives = lazy(() => import("./pages/college/Drives"));
const CollegeMockPrep = lazy(() => import("./pages/college/MockPrep"));
const CollegeBulkNotifications = lazy(() => import("./pages/college/BulkNotifications"));
const CollegeOfferLetters = lazy(() => import("./pages/college/OfferLetters"));
const CollegeAlumni = lazy(() => import("./pages/college/Alumni"));
const StudentProgress = lazy(() => import("./pages/college/StudentProgress"));

// Alumni Pages
const AlumniDashboard = lazy(() => import("./pages/alumni/Dashboard"));
const AlumniProfile = lazy(() => import("./pages/alumni/Profile"));
const AlumniOpportunities = lazy(() => import("./pages/alumni/Opportunities"));
const AlumniNetwork = lazy(() => import("./pages/alumni/Network"));
const AlumniShare = lazy(() => import("@/pages/alumni/Share"));
const ManageAlumniResources = lazy(() => import("@/pages/college/ManageAlumniResources"));

// Lazy loaded Company Pages
const CompanyDashboard = lazy(() => import("./pages/company/Dashboard"));
const CompanyCandidates = lazy(() => import("./pages/company/Candidates"));
const CompanyDrives = lazy(() => import("./pages/company/Drives"));
const CompanyInterviews = lazy(() => import("./pages/company/Interviews"));
const CompanyAnalytics = lazy(() => import("./pages/company/Analytics"));
const CompanySettings = lazy(() => import("./pages/company/Settings"));
const CompanyInvites = lazy(() => import("./pages/company/Invites"));

// Lazy loaded Admin Pages
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminColleges = lazy(() => import("./pages/admin/Colleges"));
const AdminCompanies = lazy(() => import("./pages/admin/Companies"));
const AdminStudents = lazy(() => import("./pages/admin/Students"));
const AdminContactSubmissions = lazy(() => import("./pages/admin/ContactSubmissions"));
const SystemIssues = lazy(() => import("./pages/admin/SystemIssues"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));

// Lazy loaded Demo Pages
const Demo = lazy(() => import("./pages/Demo"));
const StudentDemoDashboard = lazy(() => import("./pages/demo/StudentDemoDashboard"));
const CollegeDemoDashboard = lazy(() => import("./pages/demo/CollegeDemoDashboard"));
const CompanyDemoDashboard = lazy(() => import("./pages/demo/CompanyDemoDashboard"));
const AdminDemoDashboard = lazy(() => import("./pages/demo/AdminDemoDashboard"));

import PWAInstallPrompt from "./components/PWAInstallPrompt";
import DashboardLayout from "./components/DashboardLayout";
import { ProtectedRouteLayout } from "./components/ProtectedRoute";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <PWAInstallPrompt />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Pages */}
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />

            {/* Demo Routes */}
            <Route path="/demo" element={<Suspense fallback={<PageLoader />}><Demo /></Suspense>} />
            <Route path="/demo/student" element={<Suspense fallback={<PageLoader />}><StudentDemoDashboard /></Suspense>} />
            <Route path="/demo/student/*" element={<Suspense fallback={<PageLoader />}><StudentDemoDashboard /></Suspense>} />
            <Route path="/demo/college" element={<Suspense fallback={<PageLoader />}><CollegeDemoDashboard /></Suspense>} />
            <Route path="/demo/college/*" element={<Suspense fallback={<PageLoader />}><CollegeDemoDashboard /></Suspense>} />
            <Route path="/demo/company" element={<Suspense fallback={<PageLoader />}><CompanyDemoDashboard /></Suspense>} />
            <Route path="/demo/company/*" element={<Suspense fallback={<PageLoader />}><CompanyDemoDashboard /></Suspense>} />
            <Route path="/demo/admin" element={<Suspense fallback={<PageLoader />}><AdminDemoDashboard /></Suspense>} />
            <Route path="/demo/admin/*" element={<Suspense fallback={<PageLoader />}><AdminDemoDashboard /></Suspense>} />

            {/* Notifications Page - Accessible by all authenticated users */}
            <Route path="/notifications" element={<Suspense fallback={<PageLoader />}><Notifications /></Suspense>} />

            {/* Auth Pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* Authenticated Dashboard Routes */}
            <Route element={<DashboardLayout />}>
              {/* Student Routes */}
              <Route element={<ProtectedRouteLayout allowedRoles={['student']} />}>
                <Route path="/student/dashboard" element={<Suspense fallback={<PageLoader />}><StudentDashboard /></Suspense>} />
                <Route path="/student/companies" element={<Suspense fallback={<PageLoader />}><StudentCompanies /></Suspense>} />
                <Route path="/student/applications" element={<Suspense fallback={<PageLoader />}><StudentApplications /></Suspense>} />
                <Route path="/student/profile" element={<Suspense fallback={<PageLoader />}><StudentProfile /></Suspense>} />
                <Route path="/student/portfolio" element={<Suspense fallback={<PageLoader />}><StudentPortfolio /></Suspense>} />
                <Route path="/student/offers" element={<Suspense fallback={<PageLoader />}><StudentOffers /></Suspense>} />
                <Route path="/student/interviews" element={<Suspense fallback={<PageLoader />}><StudentInterviews /></Suspense>} />
                <Route path="/student/alumni" element={<Suspense fallback={<PageLoader />}><AlumniReferrals /></Suspense>} />
                <Route path="/student/mock-prep" element={<Suspense fallback={<PageLoader />}><MockInterviews /></Suspense>} />
                <Route path="/student/messages" element={<Suspense fallback={<PageLoader />}><Messages /></Suspense>} />
                <Route path="/student/notifications" element={<Suspense fallback={<PageLoader />}><Notifications /></Suspense>} />
                <Route path="/student/help" element={<HelpSupport />} />
              </Route>

              {/* College Admin Routes */}
              <Route element={<ProtectedRouteLayout allowedRoles={['college']} />}>
                <Route path="/college/dashboard" element={<Suspense fallback={<PageLoader />}><CollegeDashboard /></Suspense>} />
                <Route path="/college/companies" element={<Suspense fallback={<PageLoader />}><CollegeCompanies /></Suspense>} />
                <Route path="/college/students" element={<Suspense fallback={<PageLoader />}><CollegeStudents /></Suspense>} />
                <Route path="/college/applications" element={<Suspense fallback={<PageLoader />}><CollegeApplications /></Suspense>} />
                <Route path="/college/policy" element={<Suspense fallback={<PageLoader />}><CollegePlacementPolicy /></Suspense>} />
                <Route path="/college/analytics" element={<Suspense fallback={<PageLoader />}><CollegeAnalytics /></Suspense>} />
                <Route path="/college/drives" element={<Suspense fallback={<PageLoader />}><CollegeDrives /></Suspense>} />
                <Route path="/college/mock-prep" element={<Suspense fallback={<PageLoader />}><CollegeMockPrep /></Suspense>} />
                <Route path="/college/alumni-resources" element={<Suspense fallback={<PageLoader />}><ManageAlumniResources /></Suspense>} />
                <Route path="/college/bulk-notifications" element={<Suspense fallback={<PageLoader />}><CollegeBulkNotifications /></Suspense>} />
                <Route path="/college/offer-letters" element={<Suspense fallback={<PageLoader />}><CollegeOfferLetters /></Suspense>} />
                <Route path="/college/alumni" element={<Suspense fallback={<PageLoader />}><CollegeAlumni /></Suspense>} />
                <Route path="/college/student-progress" element={<Suspense fallback={<PageLoader />}><StudentProgress /></Suspense>} />
                <Route path="/college/profile" element={<Suspense fallback={<PageLoader />}><CollegeSettings /></Suspense>} />
                <Route path="/college/settings" element={<Suspense fallback={<PageLoader />}><CollegeSettings /></Suspense>} />
                <Route path="/college/messages" element={<Suspense fallback={<PageLoader />}><Messages /></Suspense>} />
                <Route path="/college/notifications" element={<Suspense fallback={<PageLoader />}><Notifications /></Suspense>} />
                <Route path="/college/help" element={<HelpSupport />} />
              </Route>

              {/* Company Routes */}
              <Route element={<ProtectedRouteLayout allowedRoles={['company']} />}>
                <Route path="/company/dashboard" element={<Suspense fallback={<PageLoader />}><CompanyDashboard /></Suspense>} />
                <Route path="/company/drives" element={<Suspense fallback={<PageLoader />}><CompanyDrives /></Suspense>} />
                <Route path="/company/candidates" element={<Suspense fallback={<PageLoader />}><CompanyCandidates /></Suspense>} />
                <Route path="/company/interviews" element={<Suspense fallback={<PageLoader />}><CompanyInterviews /></Suspense>} />
                <Route path="/company/analytics" element={<Suspense fallback={<PageLoader />}><CompanyAnalytics /></Suspense>} />
                <Route path="/company/profile" element={<Suspense fallback={<PageLoader />}><CompanySettings /></Suspense>} />
                <Route path="/company/settings" element={<Suspense fallback={<PageLoader />}><CompanySettings /></Suspense>} />
                <Route path="/company/invites" element={<Suspense fallback={<PageLoader />}><CompanyInvites /></Suspense>} />
                <Route path="/company/messages" element={<Suspense fallback={<PageLoader />}><Messages /></Suspense>} />
                <Route path="/company/notifications" element={<Suspense fallback={<PageLoader />}><Notifications /></Suspense>} />
                <Route path="/company/help" element={<HelpSupport />} />
              </Route>

              {/* Alumni Routes */}
              <Route element={<ProtectedRouteLayout allowedRoles={['alumni']} />}>
                <Route path="/alumni/dashboard" element={<Suspense fallback={<PageLoader />}><AlumniDashboard /></Suspense>} />
                <Route path="/alumni/network" element={<Suspense fallback={<PageLoader />}><AlumniNetwork /></Suspense>} />
                <Route path="/alumni/opportunities" element={<Suspense fallback={<PageLoader />}><AlumniOpportunities /></Suspense>} />
                <Route path="/alumni/share" element={<Suspense fallback={<PageLoader />}><AlumniShare /></Suspense>} />
                <Route path="/alumni/profile" element={<Suspense fallback={<PageLoader />}><AlumniProfile /></Suspense>} />
                <Route path="/alumni/messages" element={<Suspense fallback={<PageLoader />}><Messages /></Suspense>} />
                <Route path="/alumni/notifications" element={<Suspense fallback={<PageLoader />}><Notifications /></Suspense>} />
                <Route path="/alumni/help" element={<HelpSupport />} />
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRouteLayout allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<Suspense fallback={<PageLoader />}><AdminDashboard /></Suspense>} />
                <Route path="/admin/colleges" element={<Suspense fallback={<PageLoader />}><AdminColleges /></Suspense>} />
                <Route path="/admin/companies" element={<Suspense fallback={<PageLoader />}><AdminCompanies /></Suspense>} />
                <Route path="/admin/students" element={<Suspense fallback={<PageLoader />}><AdminStudents /></Suspense>} />
                <Route path="/admin/users" element={<Suspense fallback={<PageLoader />}><AdminUsers /></Suspense>} />
                <Route path="/admin/contact-submissions" element={<Suspense fallback={<PageLoader />}><AdminContactSubmissions /></Suspense>} />
                <Route path="/admin/issues" element={<Suspense fallback={<PageLoader />}><SystemIssues /></Suspense>} />
                <Route path="/admin/notifications" element={<Suspense fallback={<PageLoader />}><Notifications /></Suspense>} />
                {/* Redirect missing admin pages to dashboard */}
                <Route path="/admin/profile" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/settings" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/help" element={<HelpSupport />} />
              </Route>
            </Route>

            {/* Catch-all 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

