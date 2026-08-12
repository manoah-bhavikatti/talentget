import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Search,
    Filter,
    FileText,
    Calendar,
    Building2,
    MoreVertical,
    XCircle,
    Eye,
    Plus,
    Edit2,
    Trash2,
    Briefcase,
    MapPin,
    Globe,
    ExternalLink,
    CheckCircle2,
    Clock,
    ArrowRight,
    SearchCheck,
    AlertCircle,
    Trophy
} from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/dashboard/shared";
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { Application, ApplicationStatus, ExternalApplication, ApplicationDisplay } from "@/types";

interface RawInternalApplication {
    id: string;
    status: string;
    appliedAt: string;
    updatedAt: string;
    companyName?: string;
    roleTitle?: string;
    location?: string;
    feedback?: string;
    notes?: string;
    source?: string;
    interviewSlot?: string;
    drive?: { company?: { companyName?: string }; location?: string };
    role?: { title?: string; package?: number };
    package?: number;
}

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const StudentApplications = () => {
    const { toast } = useToast();
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all"); // 'all', 'on-campus', 'off-campus'

    const [internalApps, setInternalApps] = useState<ApplicationDisplay[]>([]);
    const [externalApps, setExternalApps] = useState<ApplicationDisplay[]>([]);
    const [loading, setLoading] = useState(true);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [selectedApp, setSelectedApp] = useState<ApplicationDisplay | null>(null);
    const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);

    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [formData, setFormData] = useState({
        companyName: "",
        roleTitle: "",
        location: "",
        jobUrl: "",
        source: "LinkedIn",
        status: "APPLIED",
        notes: "",
        appliedAt: new Date().toISOString().split('T')[0]
    });

    const fetchApplications = async () => {
        try {
            const [internalRes, externalRes] = await Promise.all([
                api.get('/applications/my-applications'),
                api.get('/external-applications')
            ]);

            if (internalRes.data?.success) {
                const processed = (internalRes.data.data || []).map((app: RawInternalApplication) => ({
                    id: app.id,
                    type: 'on-campus' as const,
                    companyName: app.companyName || app.drive?.company?.companyName || 'Unknown Company',
                    roleTitle: app.roleTitle || app.role?.title || 'Unknown Role',
                    location: app.location || app.drive?.location || 'Campus',
                    status: app.status,
                    appliedAt: new Date(app.appliedAt),
                    updatedAt: new Date(app.updatedAt),
                    notes: app.feedback || app.notes || 'No feedback yet',
                    source: app.source || 'Campus Drive',
                    package: app.package || app.role?.package,
                    interviewSlot: app.interviewSlot ? new Date(app.interviewSlot) : undefined,
                    raw: app as unknown as Application
                } as ApplicationDisplay));
                setInternalApps(processed);
            }

            if (externalRes.data?.success) {
                const processed = externalRes.data.data.map((app: ExternalApplication) => ({
                    ...app,
                    type: 'off-campus' as const,
                    location: app.location || 'Online/Off-Campus',
                    notes: app.notes || 'No notes',
                    source: app.source || 'LinkedIn',
                    appliedAt: new Date(app.appliedAt),
                    updatedAt: new Date(app.updatedAt)
                } as ApplicationDisplay));
                setExternalApps(processed);
            }
        } catch (error) {
            console.error("Failed to fetch applications", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleEditExternal = (app: ApplicationDisplay) => {
        setEditingId(app.id);
        setFormData({
            companyName: app.companyName,
            roleTitle: app.roleTitle,
            location: app.location || "",
            jobUrl: (app.raw as ExternalApplication)?.jobUrl || "",
            source: app.source || "LinkedIn",
            status: app.status,
            notes: app.notes || "",
            appliedAt: app.appliedAt ? new Date(app.appliedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
        });
        setIsAddDialogOpen(true);
    };

    const handleSubmit = async () => {
        try {
            if (editingId) {
                await api.patch(`/external-applications/${editingId}`, formData);
                toast({ title: "Updated", description: "Application details updated." });
            } else {
                await api.post('/external-applications', formData);
                toast({ title: "Tracked", description: "New application added." });
            }

            setIsAddDialogOpen(false);
            setEditingId(null);
            fetchApplications();
            setFormData({
                companyName: "",
                roleTitle: "",
                location: "",
                jobUrl: "",
                source: "LinkedIn",
                status: "APPLIED",
                notes: "",
                appliedAt: new Date().toISOString().split('T')[0]
            });
        } catch (error) {
            toast({ title: "Error", description: "Failed to save application", variant: "destructive" });
        }
    };

    const handleDeleteExternal = async (id: string) => {
        try {
            await api.delete(`/external-applications/${id}`);
            toast({ title: "Deleted", description: "Application removed from tracker." });
            fetchApplications();
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
        }
    };

    const allApplications = [...internalApps, ...externalApps].sort((a, b) =>
        new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime()
    );

    const filteredApplications = allApplications.filter((app) => {
        const matchesSearch = app.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.roleTitle.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === "all" || app.status === statusFilter;
        const matchesType = typeFilter === "all" || app.type === typeFilter;
        return matchesSearch && matchesStatus && matchesType;
    });

    const statusOptions = [
        { value: "all", label: "All Status" },
        { value: "APPLIED", label: "Applied" },
        { value: "SHORTLISTED", label: "Shortlisted" },
        { value: "INTERVIEW_SCHEDULED", label: "Interview" },
        { value: "SELECTED", label: "Offer" },
        { value: "REJECTED", label: "Rejected" },
    ];

    return (
        <>
            <PageHeader
                title="Application Tracker"
                description="Manage all your on-campus and off-campus job applications in one place."
                action={
                    <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2 text-sm w-full sm:w-auto">
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Track Off-Campus Job</span><span className="sm:hidden">Track Job</span>
                    </Button>
                }
            />

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 lg:gap-4 mb-6 lg:mb-8 bg-card p-3 lg:p-4 rounded-xl border border-border shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search company or role..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full sm:w-40">
                        <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-muted-foreground" />
                            <SelectValue placeholder="Type" />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="on-campus">On-Campus</SelectItem>
                        <SelectItem value="off-campus">Off-Campus</SelectItem>
                    </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-40">
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-muted-foreground" />
                            <SelectValue placeholder="Status" />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        {statusOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Applications List */}
            {filteredApplications.length > 0 ? (
                <div className="space-y-4">
                    {filteredApplications.map((app) => (
                        <div
                            key={app.id}
                            className={cn(
                                "group bg-card border rounded-2xl p-4 lg:p-5 hover:shadow-md transition-all relative overflow-hidden",
                                app.type === 'on-campus' ? "border-primary/20 bg-primary/5" : "border-border"
                            )}
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                                {app.type === 'on-campus' ? <Building2 className="w-32 h-32" /> : <Globe className="w-32 h-32" />}
                            </div>

                            <div className="relative z-10 flex flex-col md:flex-row gap-6">
                                {/* Left: Info */}
                                <div className="flex-1 space-y-3">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start sm:items-center gap-3">
                                            <div className="p-3 bg-background rounded-xl shadow-sm border border-border shrink-0">
                                                {app.type === 'on-campus' ? <Building2 className="w-6 h-6 text-primary" /> : <Globe className="w-6 h-6 text-orange-500" />}
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="font-bold text-lg leading-tight truncate">{app.companyName}</h3>
                                                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mt-1">
                                                    <Badge variant={app.type === 'on-campus' ? 'default' : 'secondary'} className="h-5 px-1.5 text-[10px] uppercase tracking-wider shrink-0">
                                                        {app.type}
                                                    </Badge>
                                                    <span className="hidden sm:inline">•</span>
                                                    <span className="truncate">{app.roleTitle}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="md:hidden shrink-0 ml-2">
                                            <StatusBadge status={app.status} />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-2 gap-x-6 text-sm text-muted-foreground pt-2">
                                        <div className="flex items-center gap-2">
                                            <MapPin className="w-4 h-4 shrink-0" />
                                            <span className="truncate">{app.location || 'Remote'}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 shrink-0" />
                                            <span className="truncate">Applied: {format(new Date(app.appliedAt), 'MMM d, yyyy')}</span>
                                        </div>
                                        {app.package && (
                                            <div className="flex items-center gap-2 text-foreground font-medium">
                                                <Briefcase className="w-4 h-4 shrink-0 text-primary" />
                                                <span className="truncate">₹{app.package} LPA</span>
                                            </div>
                                        )}
                                        {app.source && (
                                            <div className="flex items-center gap-2">
                                                <ExternalLink className="w-4 h-4 shrink-0" />
                                                <span className="truncate">Via {app.source}</span>
                                            </div>
                                        )}
                                    </div>

                                    {app.interviewSlot && (
                                        <div className="bg-purple-500/5 p-3 rounded-lg border border-purple-500/20 text-sm mt-2 flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-purple-600 shrink-0" />
                                            <div className="truncate">
                                                <span className="font-medium text-purple-700">Interview: </span>
                                                <span className="text-purple-600">{format(new Date(app.interviewSlot), 'PPP p')}</span>
                                            </div>
                                        </div>
                                    )}

                                    {app.notes && app.notes !== 'No feedback yet' && (
                                        <div className="bg-background/50 p-3 rounded-lg border border-border/50 text-sm mt-2">
                                            <span className="font-medium text-foreground">Note: </span>
                                            <span className="break-words">{app.notes}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Right: Status & Actions */}
                                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-4 border-t md:border-t-0 md:border-l border-border/50 pt-4 md:pt-0 md:pl-6 mt-4 md:mt-0">
                                    <div className="hidden md:block">
                                        <StatusBadge status={app.status} />
                                    </div>

                                    <div className="flex items-center gap-2 w-full md:w-auto md:mt-auto justify-end">
                                        {app.type === 'off-campus' ? (
                                            <>
                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEditExternal(app)}>
                                                    <Edit2 className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                                                </Button>
                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleDeleteExternal(app.id)}>
                                                    <Trash2 className="w-4 h-4 text-destructive/70 hover:text-destructive" />
                                                </Button>
                                            </>
                                        ) : (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="gap-2 w-full md:w-auto"
                                                onClick={() => {
                                                    setSelectedApp(app);
                                                    setIsStatusDialogOpen(true);
                                                }}
                                            >
                                                <Eye className="w-4 h-4" /> View Status
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <EmptyState
                    icon={<FileText className="w-10 h-10 text-muted-foreground" />}
                    title="No applications tracked"
                    description="Start tracking your job search journey by adding applications."
                    action={
                        <Button onClick={() => setIsAddDialogOpen(true)}>Track First Job</Button>
                    }
                />
            )}

            {/* View Status Dialog */}
            <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
                <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden border-none shadow-2xl">
                    <div className="bg-primary p-6 text-primary-foreground">
                        <DialogHeader>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-white/20 rounded-lg">
                                    <Building2 className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <DialogTitle className="text-xl font-bold text-white">Application Status</DialogTitle>
                                    <DialogDescription className="text-primary-foreground/80">
                                        Track your progress with {selectedApp?.companyName}
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>
                    </div>

                    <div className="p-6 space-y-8">
                        {/* Timeline */}
                        <div className="relative space-y-6 before:absolute before:inset-0 before:ml-[11px] before:-z-10 before:h-full before:w-0.5 before:bg-muted-foreground/20">
                            {/* Step 1: Applied */}
                            <div className="relative flex items-start gap-4">
                                <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-white ring-4 ring-background">
                                    <CheckCircle2 className="h-4 w-4" />
                                </div>
                                <div className="space-y-1">
                                    <p className="font-bold text-sm">Application Submitted</p>
                                    <p className="text-xs text-muted-foreground">
                                        {selectedApp?.appliedAt ? format(new Date(selectedApp.appliedAt), 'PPP p') : 'TBD'}
                                    </p>
                                </div>
                            </div>

                            {/* Step 2: Shortlisted (Conditional) */}
                            {['SHORTLISTED', 'INTERVIEW_SCHEDULED', 'SELECTED', 'REJECTED'].includes(selectedApp?.status) && (
                                <div className="relative flex items-start gap-4">
                                    <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-white ring-4 ring-background">
                                        <CheckCircle2 className="h-4 w-4" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="font-bold text-sm">Resume Shortlisted</p>
                                        <p className="text-xs text-muted-foreground">Congratulations! Your profile has been shortlisted.</p>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Interview (Conditional) */}
                            {['INTERVIEW_SCHEDULED', 'SELECTED', 'REJECTED'].includes(selectedApp?.status) && (
                                <div className="relative flex items-start gap-4">
                                    <div className={cn(
                                        "mt-1 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-background",
                                        selectedApp?.status === 'INTERVIEW_SCHEDULED' ? "bg-purple-500 text-white" : "bg-green-500 text-white"
                                    )}>
                                        <Clock className="h-4 w-4" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="font-bold text-sm text-purple-600">Interview Scheduled</p>
                                        {selectedApp?.interviewSlot ? (
                                            <div className="bg-purple-50 p-2 rounded-lg border border-purple-100 mt-1">
                                                <p className="text-xs font-semibold text-purple-700">
                                                    {format(new Date(selectedApp.interviewSlot), 'PPP')}
                                                </p>
                                                <p className="text-[10px] text-purple-600">
                                                    {format(new Date(selectedApp.interviewSlot), 'p')}
                                                </p>
                                            </div>
                                        ) : (
                                            <p className="text-xs text-muted-foreground">Details pending from recruiter.</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Final Decision */}
                            {['SELECTED', 'REJECTED'].includes(selectedApp?.status) ? (
                                <div className="relative flex items-start gap-4">
                                    <div className={cn(
                                        "mt-1 flex h-6 w-6 items-center justify-center rounded-full text-white ring-4 ring-background",
                                        selectedApp.status === 'SELECTED' ? "bg-green-600" : "bg-red-500"
                                    )}>
                                        {selectedApp.status === 'SELECTED' ? <Trophy className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                                    </div>
                                    <div className="space-y-1">
                                        <p className={cn("font-bold text-sm", selectedApp.status === 'SELECTED' ? "text-green-600" : "text-red-500")}>
                                            {selectedApp.status === 'SELECTED' ? "Offer Received! 🎉" : "Application Decision"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {selectedApp.status === 'SELECTED'
                                                ? "You have been selected for this role. Details sent to your email."
                                                : "Thank you for participating. We've decided to move ahead with other candidates."}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                !['WITHDRAWN'].includes(selectedApp?.status) && (
                                    <div className="relative flex items-start gap-4 opacity-50">
                                        <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-muted text-muted-foreground ring-4 ring-background">
                                            <AlertCircle className="h-4 w-4" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="font-bold text-sm text-muted-foreground">Final Results</p>
                                            <p className="text-xs text-muted-foreground">Pending decision from recruitment team.</p>
                                        </div>
                                    </div>
                                )
                            )}
                        </div>

                        {selectedApp?.notes && selectedApp.notes !== 'No feedback yet' && (
                            <div className="mt-6 p-4 bg-muted/30 rounded-xl border border-border">
                                <div className="flex items-center gap-2 mb-2">
                                    <SearchCheck className="w-4 h-4 text-primary" />
                                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Recruiter Feedback</span>
                                </div>
                                <p className="text-sm italic">{selectedApp.notes}</p>
                            </div>
                        )}
                    </div>

                    <div className="p-4 bg-muted/20 border-t flex justify-end">
                        <Button onClick={() => setIsStatusDialogOpen(false)}>Close</Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Add External App Dialog */}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>{editingId ? "Update Application" : "Track Off-Campus Application"}</DialogTitle>
                        <DialogDescription>
                            {editingId ? "Update status or details of your application." : "Keep track of jobs you applied for via LinkedIn, Referrals, etc."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Company Name</Label>
                                <Input
                                    placeholder="e.g. Google"
                                    value={formData.companyName}
                                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Role Title</Label>
                                <Input
                                    placeholder="e.g. SDE 1"
                                    value={formData.roleTitle}
                                    onChange={(e) => setFormData({ ...formData, roleTitle: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Source</Label>
                                <Select
                                    value={formData.source}
                                    onValueChange={(val) => setFormData({ ...formData, source: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                                        <SelectItem value="Referral">Referral</SelectItem>
                                        <SelectItem value="Company Site">Company Site</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Current Status</Label>
                                <Select
                                    value={formData.status}
                                    onValueChange={(val) => setFormData({ ...formData, status: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="APPLIED">Applied</SelectItem>
                                        <SelectItem value="SHORTLISTED">Shortlisted</SelectItem>
                                        <SelectItem value="INTERVIEW_SCHEDULED">Interview</SelectItem>
                                        <SelectItem value="SELECTED">Offer</SelectItem>
                                        <SelectItem value="REJECTED">Rejected</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Notes (Optional)</Label>
                            <Textarea
                                placeholder="Any important details..."
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); setEditingId(null); }}>Cancel</Button>
                        <Button onClick={handleSubmit} disabled={!formData.companyName || !formData.roleTitle}>
                            {editingId ? "Update Changes" : "Add to Tracker"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default StudentApplications;
