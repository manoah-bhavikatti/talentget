import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
    Search,
    Filter,
    Building2,
    MapPin,
    Calendar,
    IndianRupee,
    Users,
    ChevronRight,
    Briefcase,
    Loader2,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { PageHeader, StatusBadge } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { formatCgpa } from "@/lib/utils";

interface DriveRole {
    id: string;
    title: string;
    package: number;
    jobType?: string;
    openings?: number;
}

interface DriveEligibility {
    minCGPA?: number;
    allowedDepartments?: string[];
    allowedYears?: number[];
    backlogs?: number;
    skills?: string[];
}

interface Drive {
    id: string;
    companyName: string;
    companyLogo?: string;
    title: string;
    description?: string;
    status: string;
    driveMode?: string;
    isOnCampus?: boolean;
    location?: string;
    driveDate: string;
    lastDateToApply: string;
    roles: DriveRole[];
    eligibility?: DriveEligibility;
}

interface Application {
    id: string;
    driveId: string;
    status: string;
}

const StudentCompanies = () => {
    const { toast } = useToast();
    const [drives, setDrives] = useState<Drive[]>([]);
    const [applications, setApplications] = useState<Application[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");
    const [selectedDrive, setSelectedDrive] = useState<Drive | null>(null);
    const [showApplyDialog, setShowApplyDialog] = useState(false);
    const [selectedRole, setSelectedRole] = useState<string>("");
    const [isApplying, setIsApplying] = useState(false);

    const [searchParams] = useSearchParams();
    const selectedDriveRef = useRef(selectedDrive);

    useEffect(() => {
        selectedDriveRef.current = selectedDrive;
    }, [selectedDrive]);

    useEffect(() => {
        fetchDrives();
        fetchApplications();
    }, []);

    // Auto-open drive from URL
    useEffect(() => {
        const driveId = searchParams.get('driveId');
        if (driveId && drives.length > 0 && !selectedDriveRef.current) {
            const drive = drives.find(d => d.id === driveId);
            if (drive) {
                setSelectedDrive(drive);
                setShowApplyDialog(true);
            }
        }
    }, [searchParams, drives]);

    const fetchDrives = async () => {
        try {
            setIsLoading(true);
            const res = await api.get('/drives');
            if (res.data.success) {
                setDrives(res.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch drives", error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchApplications = async () => {
        try {
            const res = await api.get('/applications/my-applications');
            if (res.data.success) {
                setApplications(res.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch applications", error);
        }
    };

    const filteredDrives = drives.filter((drive) => {
        const matchesSearch =
            (drive.companyName?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
            (drive.title?.toLowerCase() || "").includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === "all" || drive.status === statusFilter;
        const matchesType = typeFilter === "all" || (typeFilter === "on-campus" && drive.isOnCampus) || (typeFilter === "off-campus" && !drive.isOnCampus);
        return matchesSearch && matchesStatus && matchesType;
    });

    const handleApply = async () => {
        if (!selectedRole || !selectedDrive) return;

        try {
            setIsApplying(true);
            await api.post('/applications/apply', {
                driveId: selectedDrive.id,
                roleId: selectedRole
            });

            toast({
                title: "Application Submitted! 🎉",
                description: `Your application for ${selectedDrive.companyName} has been submitted successfully.`,
            });

            // Refresh applications to update button status
            await fetchApplications();

            setShowApplyDialog(false);
            setSelectedDrive(null);
            setSelectedRole("");
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } };
            toast({
                variant: "destructive",
                title: "Application Failed",
                description: err.response?.data?.message || "Something went wrong.",
            });
        } finally {
            setIsApplying(false);
        }
    };

    return (
        <>
            <PageHeader
                title="Companies & Drives"
                description="Explore all available placement opportunities"
            />

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                        placeholder="Search companies, roles..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-full sm:w-40">
                            <Briefcase className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="on-campus">On-Campus</SelectItem>
                            <SelectItem value="off-campus">Off-Campus</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full sm:w-40">
                            <Filter className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Filter" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="UPCOMING">Upcoming</SelectItem>
                            <SelectItem value="ONGOING">Ongoing</SelectItem>
                            <SelectItem value="COMPLETED">Completed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Drives Grid */}
            {isLoading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                    {filteredDrives.map((drive) => (
                        <div
                            key={drive.id}
                            className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-glow transition-shadow group"
                        >
                            {/* Header */}
                            <div className="p-4 lg:p-6 border-b border-border">
                                <div className="flex items-start gap-3 lg:gap-4">
                                    <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                                        {drive.companyLogo ? (
                                            <img
                                                src={drive.companyLogo}
                                                alt={drive.companyName}
                                                className="w-10 h-10 object-contain"
                                            />
                                        ) : (
                                            <Building2 className="w-7 h-7 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold font-display text-lg truncate">
                                            {drive.companyName}
                                        </h3>
                                        <p className="text-sm text-muted-foreground truncate">
                                            {drive.title}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 mt-3">
                                    <StatusBadge status={drive.status} />
                                    {drive.isOnCampus ? (
                                        <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">
                                            On-Campus
                                        </span>
                                    ) : (
                                        <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700 font-medium">
                                            Off-Campus
                                        </span>
                                    )}
                                    <span className="text-xs text-muted-foreground">
                                        {drive.driveMode}
                                    </span>
                                </div>
                            </div>

                            {/* Details */}
                            <div className="p-4 lg:p-6 space-y-4">
                                {/* Roles */}
                                <div className="flex flex-wrap gap-2">
                                    {drive.roles.map((role) => (
                                        <span
                                            key={role.id}
                                            className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary"
                                        >
                                            {role.title}
                                        </span>
                                    ))}
                                </div>

                                {/* Package */}
                                <div className="flex items-center gap-2 text-secondary font-semibold">
                                    <IndianRupee className="w-4 h-4" />
                                    <span>
                                        {drive.roles.length > 0 && (drive.roles.length > 1
                                            ? `${Math.min(...drive.roles.map(r => r.package))} - ${Math.max(
                                                ...drive.roles.map(r => r.package)
                                            )} LPA`
                                            : `${drive.roles[0].package} LPA`)}
                                    </span>
                                </div>

                                {/* Info Grid */}
                                <div className="grid grid-cols-2 gap-2 lg:gap-3 text-sm">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <MapPin className="w-4 h-4" />
                                        <span className="truncate">{drive.location || 'Remote'}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Users className="w-4 h-4" />
                                        <span>{drive.roles.reduce((acc: number, r) => acc + (r.openings || 1), 0)} openings</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Calendar className="w-4 h-4" />
                                        <span>
                                            {new Date(drive.lastDateToApply).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                            })}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Briefcase className="w-4 h-4" />
                                        <span>CGPA ≥ {formatCgpa(drive.eligibility?.minCGPA, "0.00")}</span>
                                    </div>
                                </div>

                                {/* Eligibility */}
                                <div className="text-xs text-muted-foreground">
                                    <span className="font-medium">Eligible:</span>{" "}
                                    {drive.eligibility?.allowedDepartments?.join(", ") || "All"}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="p-3 lg:p-4 border-t border-border bg-muted/30 flex flex-col sm:flex-row gap-2 lg:gap-3">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() => setSelectedDrive(drive)}
                                >
                                    View Details
                                </Button>
                                {(() => {
                                    const hasApplied = applications.some(app => app.driveId === drive.id);
                                    const isDisabled = drive.status === 'DRAFT' || drive.status === 'COMPLETED' || drive.status === 'CANCELLED' || hasApplied;

                                    return (
                                        <Button
                                            className="flex-1"
                                            disabled={isDisabled}
                                            onClick={() => {
                                                setSelectedDrive(drive);
                                                setShowApplyDialog(true);
                                            }}
                                        >
                                            {hasApplied ? (
                                                <>✓ Applied</>
                                            ) : drive.status === 'DRAFT' ? (
                                                'Not Published'
                                            ) : (
                                                <>Apply <ChevronRight className="w-4 h-4 ml-1" /></>
                                            )}
                                        </Button>
                                    );
                                })()}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!isLoading && filteredDrives.length === 0 && (
                <div className="text-center py-12">
                    <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold font-display mb-2">No drives found</h3>
                    <p className="text-muted-foreground">
                        Try adjusting your search or filter criteria
                    </p>
                </div>
            )}

            {/* Drive Details Dialog */}
            <Dialog open={!!selectedDrive && !showApplyDialog} onOpenChange={() => setSelectedDrive(null)}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    {selectedDrive && (
                        <>
                            <DialogHeader>
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-muted flex items-center justify-center shrink-0">
                                        {selectedDrive.companyLogo ? (
                                            <img
                                                src={selectedDrive.companyLogo}
                                                alt={selectedDrive.companyName}
                                                className="w-12 h-12 object-contain"
                                            />
                                        ) : (
                                            <Building2 className="w-8 h-8 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div>
                                        <DialogTitle className="text-xl sm:text-2xl font-display">
                                            {selectedDrive?.companyName}
                                        </DialogTitle>
                                        <DialogDescription>{selectedDrive.title}</DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <div className="space-y-6 py-4">
                                <div>
                                    <h4 className="font-semibold mb-2">About the Drive</h4>
                                    <p className="text-muted-foreground">{selectedDrive.description}</p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-3">Available Roles</h4>
                                    <div className="space-y-3">
                                        {selectedDrive.roles.map((role) => (
                                            <div
                                                key={role.id}
                                                className="p-4 rounded-xl border border-border bg-muted/30"
                                            >
                                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                                                    <div className="min-w-0">
                                                        <h5 className="font-medium">{role.title}</h5>
                                                        <p className="text-sm text-muted-foreground uppercase">
                                                            {role.jobType?.replace('_', ' ') || "FULL TIME"}
                                                        </p>
                                                    </div>
                                                    <div className="sm:text-right shrink-0">
                                                        <p className="font-bold text-secondary">₹{role.package} LPA</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {role.openings} openings
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Eligibility Criteria</h4>
                                    <ul className="text-sm text-muted-foreground space-y-1">
                                        <li>• Minimum CGPA: {formatCgpa(selectedDrive.eligibility?.minCGPA)}</li>
                                        <li>
                                            • Departments: {selectedDrive.eligibility?.allowedDepartments?.join(", ")}
                                        </li>
                                        <li>• Year: {selectedDrive.eligibility?.allowedYears?.join(", ")}</li>
                                        <li>• Max Backlogs: {selectedDrive.eligibility?.backlogs}</li>
                                        {selectedDrive.eligibility?.skills?.length > 0 && (
                                            <li>• Skills: {selectedDrive.eligibility.skills.join(", ")}</li>
                                        )}
                                    </ul>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4 text-sm">
                                    <div className="p-3 rounded-lg bg-muted/50">
                                        <p className="text-muted-foreground">Drive Date</p>
                                        <p className="font-medium">
                                            {new Date(selectedDrive.driveDate).toLocaleDateString("en-IN", {
                                                weekday: "long",
                                                day: "numeric",
                                                month: "long",
                                                year: "numeric",
                                            })}
                                        </p>
                                    </div>
                                    <div className="p-3 rounded-lg bg-muted/50">
                                        <p className="text-muted-foreground">Last Date to Apply</p>
                                        <p className="font-medium">
                                            {new Date(selectedDrive.lastDateToApply).toLocaleDateString("en-IN", {
                                                weekday: "long",
                                                day: "numeric",
                                                month: "long",
                                                year: "numeric",
                                            })}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <DialogFooter>
                                <Button variant="outline" onClick={() => setSelectedDrive(null)}>
                                    Close
                                </Button>
                                {['UPCOMING', 'ONGOING'].includes(selectedDrive.status) && (
                                    <Button onClick={() => setShowApplyDialog(true)}>Apply Now</Button>
                                )}
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Apply Dialog */}
            <Dialog open={showApplyDialog} onOpenChange={setShowApplyDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Apply for {selectedDrive?.companyName}</DialogTitle>
                        <DialogDescription>
                            Select the role you want to apply for
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Select Role</label>
                            <Select value={selectedRole} onValueChange={setSelectedRole}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    {selectedDrive?.roles.map((role) => (
                                        <SelectItem key={role.id} value={role.id}>
                                            <div className="flex justify-between items-center w-full">
                                                <span>{role.title}</span>
                                                <span className="text-muted-foreground ml-4">
                                                    ₹{role.package} LPA
                                                </span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="p-4 rounded-lg bg-muted/50 text-sm">
                            <p className="font-medium mb-2">Before you apply:</p>
                            <ul className="text-muted-foreground space-y-1">
                                <li>✓ Make sure your profile is complete</li>
                                <li>✓ Upload your latest resume</li>
                                <li>✓ Check eligibility criteria</li>
                            </ul>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowApplyDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleApply} disabled={!selectedRole || isApplying}>
                            {isApplying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Confirm Application
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default StudentCompanies;
