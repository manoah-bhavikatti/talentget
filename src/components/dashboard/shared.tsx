import { cn } from "@/lib/utils";

interface StatsCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    description?: string;
    icon: React.ReactNode;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    className?: string;
}

export const StatsCard = ({ title, value, subtitle, description, icon, trend, className }: StatsCardProps) => {
    return (
        <div
            className={cn(
                "bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-glow hover:shadow-accent-glow transition-shadow",
                className
            )}
        >
            <div className="flex items-start justify-between">
                <div className="min-w-0">
                    <p className="text-xs sm:text-sm text-muted-foreground mb-1">{title}</p>
                    <p className="text-2xl sm:text-3xl font-bold font-display">{value}</p>
                    {subtitle && (
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1 truncate">{subtitle}</p>
                    )}
                    {description && (
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1 truncate">{description}</p>
                    )}
                    {trend && (
                        <p className={cn(
                            "text-xs sm:text-sm mt-2 flex items-center gap-1",
                            trend.isPositive ? "text-accent" : "text-destructive"
                        )}>
                            <span>{trend.isPositive ? "↑" : "↓"}</span>
                            <span>{Math.abs(trend.value)}% from last month</span>
                        </p>
                    )}
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    {icon}
                </div>
            </div>
        </div>
    );
};

interface StatusBadgeProps {
    status: string;
    className?: string;
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
    const normalizedStatus = status.toLowerCase();
    const statusStyles: Record<string, string> = {
        applied: "bg-blue-500/10 text-blue-600 border-blue-500/20",
        shortlisted: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
        interview_scheduled: "bg-purple-500/10 text-purple-600 border-purple-500/20",
        interviewed: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
        selected: "bg-green-500/10 text-green-600 border-green-500/20",
        rejected: "bg-red-500/10 text-red-600 border-red-500/20",
        withdrawn: "bg-gray-500/10 text-gray-600 border-gray-500/20",
        on_hold: "bg-orange-500/10 text-orange-600 border-orange-500/20",
        upcoming: "bg-blue-500/10 text-blue-600 border-blue-500/20",
        ongoing: "bg-green-500/10 text-green-600 border-green-500/20",
        completed: "bg-gray-500/10 text-gray-600 border-gray-500/20",
        cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
    };

    const statusLabels: Record<string, string> = {
        applied: "Applied",
        shortlisted: "Shortlisted",
        interview_scheduled: "Interview Scheduled",
        interviewed: "Interviewed",
        selected: "Selected",
        rejected: "Rejected",
        withdrawn: "Withdrawn",
        on_hold: "On Hold",
        upcoming: "Upcoming",
        ongoing: "Ongoing",
        completed: "Completed",
        cancelled: "Cancelled",
    };

    return (
        <span
            className={cn(
                "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border",
                statusStyles[normalizedStatus] || "bg-gray-500/10 text-gray-600 border-gray-500/20",
                className
            )}
        >
            {statusLabels[normalizedStatus] || status}
        </span>
    );
};

interface PageHeaderProps {
    title: string | React.ReactNode;
    description?: string;
    action?: React.ReactNode;
}

export const PageHeader = ({ title, description, action }: PageHeaderProps) => {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
            <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold font-display">{title}</h1>
                {description && (
                    <p className="text-sm sm:text-base text-muted-foreground mt-1">{description}</p>
                )}
            </div>
            {action && <div className="shrink-0 w-full sm:w-auto">{action}</div>}
        </div>
    );
};

interface EmptyStateProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    action?: React.ReactNode;
}

export const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                {icon}
            </div>
            <h3 className="text-lg font-semibold font-display mb-2">{title}</h3>
            <p className="text-muted-foreground max-w-sm mb-4">{description}</p>
            {action}
        </div>
    );
};

interface DataTableSkeletonProps {
    rows?: number;
    columns?: number;
}

export const DataTableSkeleton = ({ rows = 5, columns = 5 }: DataTableSkeletonProps) => {
    return (
        <div className="space-y-3">
            {/* Header */}
            <div className="flex gap-4 pb-3 border-b border-border">
                {Array.from({ length: columns }).map((_, i) => (
                    <div key={i} className="h-4 bg-muted rounded animate-pulse flex-1" />
                ))}
            </div>
            {/* Rows */}
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <div key={rowIndex} className="flex gap-4 py-3">
                    {Array.from({ length: columns }).map((_, colIndex) => (
                        <div
                            key={colIndex}
                            className="h-4 bg-muted rounded animate-pulse flex-1"
                            style={{ animationDelay: `${(rowIndex * columns + colIndex) * 50}ms` }}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
};

interface CompanyCardProps {
    company: {
        id: string;
        name: string;
        logo?: string;
        package: string;
        roles: string[];
        deadline: string;
        status: string;
    };
    onApply?: () => void;
    onView?: () => void;
}

export const CompanyCard = ({ company, onApply, onView }: CompanyCardProps) => {
    return (
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 hover:shadow-glow transition-shadow">
            <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-muted flex items-center justify-center overflow-hidden shrink-0">
                    {company.logo ? (
                        <img src={company.logo} alt={company.name} className="w-full h-full object-contain p-2" />
                    ) : (
                        <span className="text-lg sm:text-xl font-bold text-muted-foreground">
                            {company.name.charAt(0)}
                        </span>
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold font-display text-base sm:text-lg truncate">{company.name}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                        {company.roles.join(" • ")}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                        <span className="text-sm font-medium text-secondary">
                            {company.package}
                        </span>
                        <span className="text-xs sm:text-sm text-muted-foreground">
                            Deadline: {company.deadline}
                        </span>
                    </div>
                </div>
                <StatusBadge status={company.status} />
            </div>

            <div className="flex gap-2 mt-4">
                {onView && (
                    <button
                        onClick={onView}
                        className="flex-1 py-2 px-4 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors"
                    >
                        View Details
                    </button>
                )}
                {onApply && company.status === "upcoming" && (
                    <button
                        onClick={onApply}
                        className="flex-1 py-2 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                        Apply Now
                    </button>
                )}
            </div>
        </div>
    );
};
