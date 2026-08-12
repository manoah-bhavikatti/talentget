import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { UserRole } from "@/lib/types";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
    allowedRoles: string[];
    children?: React.ReactNode;
}

const PageLoader = () => (
    <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
    </div>
);

/**
 * Route guard that enforces authentication and role-based access.
 */
export const ProtectedRoute = ({ allowedRoles, children }: ProtectedRouteProps) => {
    const { user, isLoading, isAuthenticated } = useAuth();

    if (isLoading) return <PageLoader />;

    if (!isAuthenticated || !user) return <Navigate to="/login" replace />;

    const userRole = user.role?.toLowerCase();

    if (!allowedRoles.includes(userRole) && !allowedRoles.includes(user.role)) {
        return <Navigate to={`/${userRole}/dashboard`} replace />;
    }

    return <>{children}</>;
};

/**
 * Outlet wrapper for protecting nested routes in React Router v6.
 */
export const ProtectedRouteLayout = ({ allowedRoles }: Omit<ProtectedRouteProps, 'children'>) => {
    return (
        <ProtectedRoute allowedRoles={allowedRoles}>
            <Outlet />
        </ProtectedRoute>
    );
};

export default ProtectedRoute;
