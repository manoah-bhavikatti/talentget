import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
    Search,
    Filter,
    Users,
    Mail,
    MoreVertical,
    Eye,
    Download,
    CheckCircle,
    XCircle,
    Calendar,
    FileText,
    Star,
    Loader2,
    Megaphone,
    Send,
    FileCheck,
    IndianRupee,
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
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/api";
import { format } from "date-fns";

const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "APPLIED", label: "Applied" },
    { value: "SHORTLISTED", label: "Shortlisted" },
    { value: "INTERVIEW_SCHEDULED", label: "Interview Scheduled" },
    { value: "SELECTED", label: "Selected" },
    { value: "REJECTED", label: "Rejected" },
];

const CompanyCandidates = () => {
    const { toast } = useToast();
    const [searchParams] = useSearchParams();
    const initialDriveId = searchParams.get("driveId");

    const [drives, setDrives] = useState<any[]>([]);
    const [applications, setApplications] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [collegeFilter, setCollegeFilter] = useState("all");
    const [selectedDriveId, setSelectedDriveId] = useState<string>(initialDriveId || "");

    const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
    const [viewCandidate, setViewCandidate] = useState<any | null>(null);
    const [actionDialog, setActionDialog] = useState<{ type: 'SHORTLISTED' | 'REJECTED' | 'SELECTED' | 'INTERVIEW_SCHEDULED'; ids: string[] } | null>(null);
    const [interviewDate, setInterviewDate] = useState("");

    const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
    const [broadcastTitle, setBroadcastTitle] = useState("");
    const [broadcastContent, setBroadcastContent] = useState("");
    const [broadcastTarget, setBroadcastTarget] = useState("all");
    const [isBroadcasting, setIsBroadcasting] = useState(false);

    // Offer letter dialog state
    const [offerDialog, setOfferDialog] = useState<{ open: boolean; candidate: any | null }>({ open: false, candidate: null });
    const [offerForm, setOfferForm] = useState({
        roleTitle: '',
        packageLPA: '',
        joiningDate: '',
        location: '',
        offerLetterUrl: '',
        additionalTerms: '',
        responseDeadline: ''
    });
    const [sendingOffer, setSendingOffer] = useState(false);

    // Fetch Drives
    useEffect(() => {
        const fetchDrives = async () => {
            try {
                const res: any = await api.get('/drives/company/my-drives');
                if (res.data.success && res.data.data.length > 0) {
                    setDrives(res.data.data);
                    // If no drive selected initially, select the first one
                    if (!selectedDriveId) {
                        setSelectedDriveId(res.data.data[0].id);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch drives:", error);
                setIsLoading(false);
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: "Failed to load drives.",
                });
            } finally {
                // If we have no drives or no selected drive, we must stop loading now
                // because the apps useEffect won't trigger or will return early.
                if (drives.length === 0 && !initialDriveId) {
                    setIsLoading(false);
                }
            }
        };
        fetchDrives();
    }, []);

    // Fetch Applications when drive changes
    useEffect(() => {
        const fetchApplications = async () => {
            if (!selectedDriveId) return;

            setIsLoading(true);
            try {
                const res: any = await api.get(`/applications/drive/${selectedDriveId}`);
                if (res.data.success) {
                    setApplications(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch applications:", error);
                setApplications([]);
            } finally {
                setIsLoading(false);
            }
        };

        if (selectedDriveId) {
            fetchApplications();
        } else {
            setIsLoading(false);
        }
    }, [selectedDriveId]);

    const uniqueColleges = useMemo(
        () => Array.from(new Set(applications.map(app => JSON.stringify({ id: app.collegeId, name: app.collegeName }))))
            .map(str => JSON.parse(str)),
        [applications]
    );

    const filteredCandidates = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return applications.filter((c) => {
            const matchesSearch =
                c.studentName.toLowerCase().includes(query) ||
                c.studentEmail.toLowerCase().includes(query);
            const matchesStatus = statusFilter === "all" || c.status === statusFilter;
            const matchesCollege = collegeFilter === "all" || c.collegeId === collegeFilter;
            return matchesSearch && matchesStatus && matchesCollege;
        });
    }, [applications, searchQuery, statusFilter, collegeFilter]);

    const toggleSelectAll = useCallback(() => {
        if (selectedCandidates.length === filteredCandidates.length) {
            setSelectedCandidates([]);
        } else {
            setSelectedCandidates(filteredCandidates.map((c) => c.id));
        }
    }, [selectedCandidates.length, filteredCandidates]);

    const toggleSelectCandidate = useCallback((id: string) => {
        setSelectedCandidates(prev =>
            prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
        );
    }, []);

    const handleBulkAction = (action: 'SHORTLISTED' | 'REJECTED' | 'SELECTED' | 'INTERVIEW_SCHEDULED') => {
        if (selectedCandidates.length === 0) return;
        setActionDialog({ type: action, ids: selectedCandidates });
    };

    const handleSendBroadcast = async () => {
        if (!selectedDriveId || !broadcastTitle || !broadcastContent) return;

        setIsBroadcasting(true);
        try {
            await api.post('/broadcasts', {
                driveId: selectedDriveId,
                title: broadcastTitle,
                content: broadcastContent,
                targetStatus: broadcastTarget,
            });

            toast({
                title: "Broadcast Sent",
                description: `Announcement sent to all applicants of this drive.`,
            });
            setIsBroadcastOpen(false);
            setBroadcastTitle("");
            setBroadcastContent("");
            setBroadcastTarget("all");
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to send broadcast.",
            });
        } finally {
            setIsBroadcasting(false);
        }
    };

    const confirmAction = async () => {
        if (!actionDialog) return;

        try {
            const promises = actionDialog.ids.map(id =>
                api.patch(`/applications/${id}/status`, {
                    status: actionDialog.type,
                    interviewSlot: actionDialog.type === 'INTERVIEW_SCHEDULED' ? interviewDate : undefined
                })
            );

            await Promise.all(promises);

            toast({
                title: "Success",
                description: `Status updated for ${actionDialog.ids.length} candidate(s).`,
            });

            // Refresh applications
            const res: any = await api.get(`/applications/drive/${selectedDriveId}`);
            if (res.data.success) setApplications(res.data.data);

        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to update status.",
            });
        } finally {
            setActionDialog(null);
            setSelectedCandidates([]);
            setInterviewDate("");
        }
    };

    const openOfferDialog = (candidate: any) => {
        setOfferForm({
            roleTitle: candidate.roleTitle || '',
            packageLPA: candidate.package ? String(candidate.package) : '',
            joiningDate: '',
            location: '',
            offerLetterUrl: '',
            additionalTerms: '',
            responseDeadline: ''
        });
        setOfferDialog({ open: true, candidate });
    };

    const handleSendOfferLetter = async () => {
        if (!offerDialog.candidate || !offerForm.roleTitle || !offerForm.packageLPA) return;

        setSendingOffer(true);
        try {
            const res = await api.post('/offer-letters/send', {
                applicationId: offerDialog.candidate.id,
                roleTitle: offerForm.roleTitle,
                packageLPA: offerForm.packageLPA,
                joiningDate: offerForm.joiningDate || undefined,
                location: offerForm.location || undefined,
                offerLetterUrl: offerForm.offerLetterUrl || undefined,
                additionalTerms: offerForm.additionalTerms || undefined,
                responseDeadline: offerForm.responseDeadline || undefined,
            });

            if (res.data.success) {
                toast({
                    title: '🎉 Offer Letter Sent!',
                    description: `Offer letter sent to ${offerDialog.candidate.studentName}`,
                });
                setOfferDialog({ open: false, candidate: null });
            }
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: error.response?.data?.message || 'Failed to send offer letter',
            });
        } finally {
            setSendingOffer(false);
        }
    };

    if (isLoading) {
        return (
            <>
                <div className="flex justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                </div>
            </>
        );
    }

    return (
        <>
            <PageHeader
                title="Candidates"
                description="Review and manage all job applications"
                action={
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                        <Button
                            variant="secondary"
                            disabled={!selectedDriveId}
                            onClick={() => setIsBroadcastOpen(true)}
                            className="w-full sm:w-auto"
                        >
                            <Megaphone className="w-4 h-4 mr-2" />
                            Broadcast Announcement
                        </Button>
                        <Button variant="outline" className="w-full sm:w-auto">
                            <Download className="w-4 h-4 mr-2" />
                            Export All
                        </Button>
                    </div>
                }
            />

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                        placeholder="Search candidates..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Select value={selectedDriveId} onValueChange={setSelectedDriveId}>
                    <SelectTrigger className="w-64">
                        <SelectValue placeholder="Select Drive" />
                    </SelectTrigger>
                    <SelectContent>
                        {drives.map((drive) => (
                            <SelectItem key={drive.id} value={drive.id}>
                                {drive.title}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {uniqueColleges.length > 0 && (
                    <Select value={collegeFilter} onValueChange={setCollegeFilter}>
                        <SelectTrigger className="w-56">
                            <SelectValue placeholder="All Colleges" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Colleges</SelectItem>
                            {uniqueColleges.map((college) => (
                                <SelectItem key={college.id} value={college.id}>
                                    {college.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="Status" />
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

            {/* Selected Actions */}
            {
                selectedCandidates.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-4 p-4 mb-4 rounded-xl bg-primary/10 border border-primary/20"
                    >
                        <span className="text-sm font-medium">
                            {selectedCandidates.length} candidate(s) selected
                        </span>
                        <div className="flex gap-2 ml-auto">
                            <Button variant="outline" size="sm" onClick={() => handleBulkAction('SHORTLISTED')}>
                                <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                                Shortlist
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleBulkAction('INTERVIEW_SCHEDULED')}>
                                <Calendar className="w-4 h-4 mr-2 text-purple-600" />
                                Interview
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleBulkAction('REJECTED')}>
                                <XCircle className="w-4 h-4 mr-2 text-red-600" />
                                Reject
                            </Button>
                        </div>
                    </motion.div>
                )
            }

            {/* Candidates List */}
            {
                isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                    </div>
                ) : filteredCandidates.length > 0 ? (
                    <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-center gap-4 px-4 py-2 text-sm font-medium text-muted-foreground">
                            <Checkbox
                                checked={selectedCandidates.length === filteredCandidates.length && filteredCandidates.length > 0}
                                onCheckedChange={toggleSelectAll}
                            />
                            <span className="flex-1">Candidate</span>
                            <span className="w-32 hidden md:block">Role</span>
                            <span className="w-24 hidden lg:block">CGPA</span>
                            <span className="w-28">Status</span>
                            <span className="w-24 hidden sm:block">Applied</span>
                            <span className="w-10"></span>
                        </div>

                        {filteredCandidates.map((candidate) => (
                            <div
                                key={candidate.id}
                                className="flex items-center gap-4 p-4 bg-card border border-border rounded-xl hover:shadow-glow transition-shadow group"
                            >
                                <Checkbox
                                    checked={selectedCandidates.includes(candidate.id)}
                                    onCheckedChange={() => toggleSelectCandidate(candidate.id)}
                                />

                                {/* Candidate Info */}
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <Avatar className="w-10 h-10">
                                        <AvatarFallback className="bg-primary/10 text-primary">
                                            {candidate.studentName.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0">
                                        <p className="font-medium truncate">{candidate.studentName}</p>
                                        <p className="text-sm text-muted-foreground truncate">
                                            {candidate.department} • {candidate.studentEmail}
                                        </p>
                                    </div>
                                </div>

                                {/* Position */}
                                <div className="w-32 hidden md:block">
                                    <p className="text-sm truncate">{candidate.roleTitle}</p>
                                </div>

                                {/* CGPA */}
                                <div className="w-24 hidden lg:block">
                                    <span className={`font-medium ${candidate.cgpa >= 8 ? 'text-green-600' : 'text-muted-foreground'}`}>
                                        {candidate.cgpa}
                                    </span>
                                </div>

                                {/* Status */}
                                <div className="w-28">
                                    <StatusBadge status={candidate.status} />
                                </div>

                                {/* Applied Date */}
                                <div className="w-24 hidden sm:block text-sm text-muted-foreground">
                                    {format(new Date(candidate.appliedAt), 'MMM d')}
                                </div>

                                {/* Actions */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                                            <MoreVertical className="w-5 h-5" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => setViewCandidate(candidate)}>
                                            <Eye className="w-4 h-4 mr-2" />
                                            View Profile
                                        </DropdownMenuItem>
                                        {candidate.resumeUrl && (
                                            <DropdownMenuItem onClick={() => window.open(candidate.resumeUrl, "_blank")}>
                                                <FileText className="w-4 h-4 mr-2" />
                                                Download Resume
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuSeparator />
                                        {candidate.status === 'APPLIED' && (
                                            <>
                                                <DropdownMenuItem onClick={() => setActionDialog({ type: 'SHORTLISTED', ids: [candidate.id] })} className="text-green-600">
                                                    <CheckCircle className="w-4 h-4 mr-2" />
                                                    Shortlist
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => setActionDialog({ type: 'REJECTED', ids: [candidate.id] })} className="text-red-600">
                                                    <XCircle className="w-4 h-4 mr-2" />
                                                    Reject
                                                </DropdownMenuItem>
                                            </>
                                        )}
                                        {candidate.status === 'SHORTLISTED' && (
                                            <DropdownMenuItem onClick={() => setActionDialog({ type: 'INTERVIEW_SCHEDULED', ids: [candidate.id] })} className="text-purple-600">
                                                <Calendar className="w-4 h-4 mr-2" />
                                                Schedule Interview
                                            </DropdownMenuItem>
                                        )}
                                        {candidate.status === 'INTERVIEW_SCHEDULED' && (
                                            <DropdownMenuItem onClick={() => setActionDialog({ type: 'SELECTED', ids: [candidate.id] })} className="text-green-600">
                                                <Star className="w-4 h-4 mr-2" />
                                                Select Candidate
                                            </DropdownMenuItem>
                                        )}
                                        {candidate.status === 'SELECTED' && (
                                            <DropdownMenuItem onClick={() => openOfferDialog(candidate)} className="text-blue-600">
                                                <FileCheck className="w-4 h-4 mr-2" />
                                                Send Offer Letter
                                            </DropdownMenuItem>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={<Users className="w-8 h-8 text-muted-foreground" />}
                        title={selectedDriveId ? "No candidates found" : "Select a drive"}
                        description={selectedDriveId ? "No applications yet for this drive." : "Please select a drive to view candidates."}
                    />
                )
            }

            {/* View Candidate Dialog */}
            <Dialog open={!!viewCandidate} onOpenChange={() => setViewCandidate(null)}>
                <DialogContent className="max-w-2xl">
                    {viewCandidate && (
                        <>
                            <DialogHeader>
                                <div className="flex items-center gap-4">
                                    <Avatar className="w-16 h-16">
                                        <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                                            {viewCandidate.studentName.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <DialogTitle className="text-2xl font-display">
                                            {viewCandidate.studentName}
                                        </DialogTitle>
                                        <DialogDescription>
                                            {viewCandidate.department} • {viewCandidate.studentEmail}
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <Tabs defaultValue="profile" className="mt-4">
                                <TabsList>
                                    <TabsTrigger value="profile">Profile</TabsTrigger>
                                    <TabsTrigger value="application">Application</TabsTrigger>
                                </TabsList>

                                <TabsContent value="profile" className="space-y-4 mt-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="p-3 rounded-lg bg-muted/50">
                                            <p className="text-sm text-muted-foreground">CGPA</p>
                                            <p className="font-semibold text-lg">{viewCandidate.cgpa}/10</p>
                                        </div>
                                        <div className="p-3 rounded-lg bg-muted/50">
                                            <p className="text-sm text-muted-foreground">Phone</p>
                                            <p className="font-semibold">{viewCandidate.studentPhone || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="font-medium mb-2">Skills</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {viewCandidate.skills?.map((skill: string) => (
                                                <span key={skill} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="application" className="space-y-4 mt-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="p-3 rounded-lg bg-muted/50">
                                            <p className="text-sm text-muted-foreground">Applied For</p>
                                            <p className="font-semibold">{viewCandidate.roleTitle}</p>
                                        </div>
                                        <div className="p-3 rounded-lg bg-muted/50">
                                            <p className="text-sm text-muted-foreground">Status</p>
                                            <StatusBadge status={viewCandidate.status} />
                                        </div>
                                        <div className="p-3 rounded-lg bg-muted/50">
                                            <p className="text-sm text-muted-foreground">Applied On</p>
                                            <p className="font-semibold">
                                                {format(new Date(viewCandidate.appliedAt), 'PPP')}
                                            </p>
                                        </div>
                                        {viewCandidate.interviewSlot && (
                                            <div className="p-3 rounded-lg bg-muted/50">
                                                <p className="text-sm text-muted-foreground">Interview</p>
                                                <p className="font-semibold">
                                                    {format(new Date(viewCandidate.interviewSlot), 'PPP p')}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </TabsContent>
                            </Tabs>

                            <DialogFooter className="mt-6">
                                <Button variant="outline" onClick={() => setViewCandidate(null)}>
                                    Close
                                </Button>
                                {viewCandidate.resumeUrl && (
                                    <Button onClick={() => window.open(viewCandidate.resumeUrl, '_blank')}>
                                        <FileText className="w-4 h-4 mr-2" />
                                        Download Resume
                                    </Button>
                                )}
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Action Confirmation Dialog */}
            <Dialog open={!!actionDialog} onOpenChange={() => setActionDialog(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {actionDialog?.type === 'SHORTLISTED' && 'Shortlist Candidates'}
                            {actionDialog?.type === 'REJECTED' && 'Reject Candidates'}
                            {actionDialog?.type === 'INTERVIEW_SCHEDULED' && 'Schedule Interviews'}
                            {actionDialog?.type === 'SELECTED' && 'Select Candidates'}
                        </DialogTitle>
                        <DialogDescription>
                            Confirm action for {actionDialog?.ids.length} candidate(s)?
                        </DialogDescription>
                    </DialogHeader>

                    {/* Date picker for Interview Schedule */}
                    {actionDialog?.type === 'INTERVIEW_SCHEDULED' && (
                        <div className="py-2">
                            <label className="text-sm font-medium mb-1 block">Interview Date & Time</label>
                            <Input
                                type="datetime-local"
                                value={interviewDate}
                                onChange={(e) => setInterviewDate(e.target.value)}
                            />
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setActionDialog(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant={actionDialog?.type === 'REJECTED' ? 'destructive' : 'default'}
                            onClick={confirmAction}
                            disabled={actionDialog?.type === 'INTERVIEW_SCHEDULED' && !interviewDate}
                        >
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            {/* Broadcast Dialog */}
            <Dialog open={isBroadcastOpen} onOpenChange={setIsBroadcastOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Megaphone className="w-5 h-5 text-primary" />
                            Send Announcement
                        </DialogTitle>
                        <DialogDescription>
                            This message will be sent to candidates based on their application status.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Message Title</label>
                            <Input
                                placeholder="e.g. Interview Round 1 Update"
                                value={broadcastTitle}
                                onChange={(e) => setBroadcastTitle(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Target Audience</label>
                            <Select value={broadcastTarget} onValueChange={setBroadcastTarget}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Audience" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Applicants</SelectItem>
                                    <SelectItem value="APPLIED">Applied Only</SelectItem>
                                    <SelectItem value="SHORTLISTED">Shortlisted Only</SelectItem>
                                    <SelectItem value="INTERVIEW_SCHEDULED">Interview Scheduled Only</SelectItem>
                                    <SelectItem value="SELECTED">Selected Only</SelectItem>
                                    <SelectItem value="REJECTED">Rejected Only</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Content</label>
                            <textarea
                                className="w-full min-h-[120px] p-3 rounded-lg border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                                placeholder="Write your message here..."
                                value={broadcastContent}
                                onChange={(e) => setBroadcastContent(e.target.value)}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsBroadcastOpen(false)}>Cancel</Button>
                        <Button
                            onClick={handleSendBroadcast}
                            disabled={!broadcastTitle || !broadcastContent || isBroadcasting}
                        >
                            {isBroadcasting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                            Send to {broadcastTarget === 'all' ? 'All Applicants' : broadcastTarget.toLowerCase()}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Send Offer Letter Dialog */}
            <Dialog open={offerDialog.open} onOpenChange={(open) => setOfferDialog({ open, candidate: open ? offerDialog.candidate : null })}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <FileCheck className="w-5 h-5 text-primary" />
                            Send Offer Letter
                        </DialogTitle>
                        <DialogDescription>
                            Send official offer to <strong>{offerDialog.candidate?.studentName}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="ol-role">Role Title *</Label>
                                <Input
                                    id="ol-role"
                                    value={offerForm.roleTitle}
                                    onChange={(e) => setOfferForm(f => ({ ...f, roleTitle: e.target.value }))}
                                    placeholder="Software Engineer"
                                />
                            </div>
                            <div>
                                <Label htmlFor="ol-pkg">Package (LPA) *</Label>
                                <Input
                                    id="ol-pkg"
                                    type="number"
                                    step="0.5"
                                    value={offerForm.packageLPA}
                                    onChange={(e) => setOfferForm(f => ({ ...f, packageLPA: e.target.value }))}
                                    placeholder="12"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="ol-join">Joining Date</Label>
                                <Input
                                    id="ol-join"
                                    type="date"
                                    value={offerForm.joiningDate}
                                    onChange={(e) => setOfferForm(f => ({ ...f, joiningDate: e.target.value }))}
                                />
                            </div>
                            <div>
                                <Label htmlFor="ol-location">Location</Label>
                                <Input
                                    id="ol-location"
                                    value={offerForm.location}
                                    onChange={(e) => setOfferForm(f => ({ ...f, location: e.target.value }))}
                                    placeholder="Bangalore"
                                />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="ol-url">Offer Letter PDF URL</Label>
                            <Input
                                id="ol-url"
                                value={offerForm.offerLetterUrl}
                                onChange={(e) => setOfferForm(f => ({ ...f, offerLetterUrl: e.target.value }))}
                                placeholder="https://drive.google.com/..."
                            />
                        </div>
                        <div>
                            <Label htmlFor="ol-deadline">Response Deadline</Label>
                            <Input
                                id="ol-deadline"
                                type="date"
                                value={offerForm.responseDeadline}
                                onChange={(e) => setOfferForm(f => ({ ...f, responseDeadline: e.target.value }))}
                            />
                        </div>
                        <div>
                            <Label htmlFor="ol-terms">Additional Terms</Label>
                            <Textarea
                                id="ol-terms"
                                value={offerForm.additionalTerms}
                                onChange={(e) => setOfferForm(f => ({ ...f, additionalTerms: e.target.value }))}
                                placeholder="Any additional terms, conditions, or notes..."
                                className="min-h-[80px]"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setOfferDialog({ open: false, candidate: null })}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSendOfferLetter}
                            disabled={sendingOffer || !offerForm.roleTitle || !offerForm.packageLPA}
                        >
                            {sendingOffer ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                            Send Offer Letter
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default CompanyCandidates;
