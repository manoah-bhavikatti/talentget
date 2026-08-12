import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Calendar,
    MoreVertical,
    Download,
    Users,
    Briefcase,
    Clock,
    Building2,
    MapPin,
    FileText,
    CheckCircle,
    Star,
    Search,
    Eye,
    Loader2
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { DriveDetailsDialog } from '../company/components/DriveDetailsDialog';
import api from '@/lib/api';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { formatCgpa } from '@/lib/utils';

const statusConfig = {
    DRAFT: { color: 'bg-gray-100 text-gray-700', label: 'Draft' },
    UPCOMING: { color: 'bg-blue-100 text-blue-700', label: 'Upcoming' },
    ONGOING: { color: 'bg-green-100 text-green-700', label: 'Ongoing' },
    COMPLETED: { color: 'bg-purple-100 text-purple-700', label: 'Completed' },
    CANCELLED: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
};

const CollegeDrives: React.FC = () => {
    const navigate = useNavigate();
    const [drives, setDrives] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedDrive, setSelectedDrive] = useState<any | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [manualStudentId, setManualStudentId] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const [isShortlistOpen, setIsShortlistOpen] = useState(false);
    const [shortlistedStudents, setShortlistedStudents] = useState<any[]>([]);
    const [isCalculated, setIsCalculated] = useState(false);
    const [isAttendanceListOpen, setIsAttendanceListOpen] = useState(false);
    const [attendanceList, setAttendanceList] = useState<any[]>([]);
    const [isLoadingAttendance, setIsLoadingAttendance] = useState(false);
    const { toast } = useToast();

    const fetchDrives = async () => {
        try {
            setIsLoading(true);
            const res: any = await api.get('/college/drives');
            if (res.data.success) {
                setDrives(res.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch drives:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDrives();
    }, []);

    const filteredDrives = drives.filter(drive => {
        const matchesSearch = drive.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            drive.companyName?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || drive.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleAutoShortlist = (drive: any) => {
        setSelectedDrive(drive);
        setIsShortlistOpen(true);
        // Simulate background calculation for premium feel
        setIsCalculated(false);
        setTimeout(async () => {
            try {
                const res = await api.get('/college/students');
                if (res.data.success) {
                    const minReq = drive.minCGPA || drive.minCgpa || 0;
                    const eligible = res.data.data.filter((s: any) => (s.cgpa || 0) >= minReq);
                    setShortlistedStudents(eligible);
                    setIsCalculated(true);

                    if (eligible.length === 0) {
                        toast({
                            title: "No Eligible Students",
                            description: `No students found with CGPA >= ${minReq}`,
                            variant: "default"
                        });
                    }
                } else {
                    toast({
                        variant: "destructive",
                        title: "Failed to fetch students",
                        description: res.data.message || "Unable to load student data"
                    });
                    setIsCalculated(true);
                }
            } catch (err: any) {
                console.error(err);
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: err.response?.data?.message || "Failed to load eligible students"
                });
                setIsCalculated(true);
            }
        }, 1000);
    };

    const handleViewAttendance = async (drive: any) => {
        setSelectedDrive(drive);
        setIsAttendanceListOpen(true);
        setIsLoadingAttendance(true);
        try {
            const res = await api.get(`/college/drives/${drive.id}/attendance`);
            if (res.data.success) {
                setAttendanceList(res.data.data);
            }
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Failed to load attendance",
                description: "There was an error loading the attendance list."
            });
        } finally {
            setIsLoadingAttendance(false);
        }
    };

    const handleMarkAttendance = async () => {
        if (!manualStudentId || !selectedDrive) return;
        try {
            setIsScanning(true);
            const res = await api.post('/college/mark-attendance', {
                studentUserId: manualStudentId,
                driveId: selectedDrive.id,
                type: 'PPT'
            });
            if (res.data.success) {
                toast({ title: "Attendance Marked", description: res.data.message });
                setManualStudentId('');
            }
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Failed",
                description: err.response?.data?.message || "Invalid Student ID"
            });
        } finally {
            setIsScanning(false);
        }
    };

    return (
        <>
            <div className="space-y-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            Campus Drives
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Monitor and manage ongoing placement drives
                        </p>
                    </div>
                </motion.div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                    <Briefcase className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Total Drives</p>
                                    <p className="text-2xl font-bold">{drives.length}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                                    <Building2 className="w-5 h-5 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Companies</p>
                                    <p className="text-2xl font-bold">{new Set(drives.map(d => d.companyId)).size}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                                    <Users className="w-5 h-5 text-orange-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Total Applications</p>
                                    <p className="text-2xl font-bold">{drives.reduce((sum, d) => sum + (d.applicationsCount || 0), 0)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                                    <Calendar className="w-5 h-5 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Active Now</p>
                                    <p className="text-2xl font-bold">{drives.filter(d => ['UPCOMING', 'ONGOING'].includes(d.status)).length}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Search by drive title or company..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full md:w-48">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="UPCOMING">Upcoming</SelectItem>
                            <SelectItem value="ONGOING">Ongoing</SelectItem>
                            <SelectItem value="COMPLETED">Completed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Drives List */}
                {isLoading ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : filteredDrives.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                        No drives found.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredDrives.map((drive) => {
                            const status = statusConfig[drive.status as keyof typeof statusConfig] || statusConfig.DRAFT;

                            return (
                                <div key={drive.id}>
                                    <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                                        <CardContent className="p-6">
                                            <div className="flex flex-col md:flex-row gap-6">
                                                {/* Company Logo if available */}
                                                <div className="hidden md:flex items-start">
                                                    <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                                                        {drive.companyLogo ? (
                                                            <img src={drive.companyLogo} alt={drive.companyName} className="w-full h-full object-contain" />
                                                        ) : (
                                                            <Building2 className="w-8 h-8 text-gray-400" />
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex-1">
                                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                                        <div>
                                                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                                                {drive.title}
                                                            </h3>
                                                            <p className="text-sm font-medium text-blue-600">{drive.companyName}</p>

                                                            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                                                                <span className="flex items-center gap-1">
                                                                    <MapPin className="w-4 h-4" /> {drive.location || 'Remote'}
                                                                </span>
                                                                <Badge variant="secondary">{drive.driveMode}</Badge>
                                                                <span className="flex items-center gap-1">
                                                                    <Calendar className="w-4 h-4" /> {format(new Date(drive.driveDate), 'PPP')}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <Badge className={status.color}>{status.label}</Badge>
                                                    </div>

                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                                        <div>
                                                            <p className="text-xs text-gray-500">Roles</p>
                                                            <div className="flex flex-col">
                                                                {drive.roles?.slice(0, 2).map((role: any) => (
                                                                    <span key={role.id} className="font-medium text-sm truncate">
                                                                        {role.title}
                                                                    </span>
                                                                ))}
                                                                {drive.roles?.length > 2 && <span className="text-xs text-gray-400">+{drive.roles.length - 2} more</span>}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-gray-500">Deadline</p>
                                                            <p className="font-medium">
                                                                {drive.lastDateToApply ? format(new Date(drive.lastDateToApply), 'PP') : 'N/A'}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-gray-500">Eligibility</p>
                                                            <p className="font-medium text-sm">
                                                                {formatCgpa(drive.minCGPA || drive.minCgpa)}+ CGPA
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-gray-500">Candidates</p>
                                                            <p className="font-medium">{drive.applicationsCount || 0}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap gap-1 mt-3">
                                                        {drive.allowedDepartments?.map((dept: string) => (
                                                            <Badge key={dept} variant="outline" className="text-xs">{dept}</Badge>
                                                        ))}
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-gray-100">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="gap-1 flex-1 md:flex-none"
                                                            onClick={() => {
                                                                setSelectedDrive(drive);
                                                                setIsDetailsOpen(true);
                                                            }}
                                                        >
                                                            <Eye className="w-4 h-4" /> Details
                                                        </Button>

                                                        <Button
                                                            size="sm"
                                                            variant="default"
                                                            className="gap-2 flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 text-white shadow-md active:scale-95 transition-transform"
                                                            onClick={() => {
                                                                setSelectedDrive(drive);
                                                                setIsScannerOpen(true);
                                                            }}
                                                        >
                                                            <Users className="w-4 h-4" /> Attendance Scanner
                                                        </Button>

                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="gap-2 flex-1 md:flex-none border-blue-500/50 hover:border-blue-500 text-blue-600 hover:bg-blue-50 border-2 font-bold shadow-sm"
                                                            onClick={() => handleViewAttendance(drive)}
                                                        >
                                                            <FileText className="w-4 h-4" /> View Attendance
                                                        </Button>

                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="gap-2 flex-1 md:flex-none border-amber-500/50 hover:border-amber-500 text-amber-600 hover:bg-amber-50 border-2 font-bold shadow-sm"
                                                            onClick={() => handleAutoShortlist(drive)}
                                                        >
                                                            <Star className="w-4 h-4 fill-amber-500" /> Smart Shortlist
                                                        </Button>


                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="gap-1 text-gray-500 hover:text-gray-700"
                                                            onClick={() => navigate(`/college/applications?driveId=${drive.id}`)}
                                                        >
                                                            <Briefcase className="w-4 h-4" /> List
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            );
                        })}
                    </div>
                )}

                <DriveDetailsDialog
                    drive={selectedDrive}
                    open={isDetailsOpen}
                    onOpenChange={setIsDetailsOpen}
                />

                {/* Attendance Scanner Dialog */}
                <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Attendance Scanner</DialogTitle>
                            <DialogDescription>
                                Scan student QR code or enter Student User ID manually for <strong>{selectedDrive?.title}</strong>.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col items-center justify-center p-6 space-y-4">
                            {/* Camera Area Simulation */}
                            <div className="w-full aspect-square bg-white rounded-2xl border-4 border-primary flex flex-col items-center justify-center relative overflow-hidden p-6 shadow-glow">
                                {/* Using real QR Code Generator API */}
                                <div className="relative p-2 bg-white rounded-xl border-2 border-slate-100 shadow-md">
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${selectedDrive?.id}`}
                                        alt="Drive Attendance QR"
                                        className="w-64 h-64 rounded-lg"
                                    />
                                </div>
                                <p className="text-sm font-bold text-slate-800 mt-6 text-center uppercase tracking-widest">
                                    Scan to Mark Attendance
                                </p>
                                <p className="text-[10px] text-primary font-bold mt-1">
                                    DRIVE-ID: {selectedDrive?.id?.substring(0, 8) || 'N/A'}
                                </p>
                            </div>

                            <div className="w-full space-y-4">
                                <div className="flex gap-2">
                                    <Button className="flex-1 bg-primary hover:bg-primary/90" onClick={() => window.print()}>
                                        <Download className="w-4 h-4 mr-2" /> Print QR for Gate
                                    </Button>
                                </div>
                                <Separator />
                                <div className="space-y-2">
                                    <Label htmlFor="studentId">Or Manual Entry (Last Resort)</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="studentId"
                                            placeholder="Enter Student ID..."
                                            value={manualStudentId}
                                            onChange={(e) => setManualStudentId(e.target.value)}
                                        />
                                        <Button onClick={handleMarkAttendance}>Mark</Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <DialogFooter className="sm:justify-start">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setIsScannerOpen(false)}
                            >
                                Close Scanner
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* View Attendance Dialog */}
                <Dialog open={isAttendanceListOpen} onOpenChange={setIsAttendanceListOpen}>
                    <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <FileText className="w-5 h-5 text-indigo-500" />
                                Attendance Report - {selectedDrive?.title}
                            </DialogTitle>
                            <DialogDescription>
                                Track students who attended the drive session and those who were absent.
                            </DialogDescription>
                        </DialogHeader>

                        {isLoadingAttendance ? (
                            <div className="flex flex-col items-center justify-center p-12 space-y-4">
                                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                                <p className="text-sm font-medium animate-pulse text-indigo-600">Loading attendance data...</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border">
                                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Evaluated</p>
                                        <p className="text-3xl font-bold text-slate-700 dark:text-slate-300">{attendanceList.length}</p>
                                    </div>
                                    <div className="p-4 bg-green-50 dark:bg-green-900/10 rounded-xl border border-green-200 dark:border-green-900/30">
                                        <p className="text-xs text-green-600 font-bold uppercase tracking-wider">Present</p>
                                        <p className="text-3xl font-bold text-green-700">{attendanceList.filter(a => a.status === 'PRESENT').length}</p>
                                    </div>
                                    <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-200 dark:border-red-900/30">
                                        <p className="text-xs text-red-600 font-bold uppercase tracking-wider">Absent</p>
                                        <p className="text-3xl font-bold text-red-700">{attendanceList.filter(a => a.status === 'ABSENT').length}</p>
                                    </div>
                                </div>

                                <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-950">
                                    <div className="overflow-x-auto">
                                        <Table>
                                        <TableHeader className="bg-slate-50 dark:bg-slate-900/50">
                                            <TableRow>
                                                <TableHead>Student</TableHead>
                                                <TableHead>Roll Number</TableHead>
                                                <TableHead>Department</TableHead>
                                                <TableHead>Check-In Time</TableHead>
                                                <TableHead>Status</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {attendanceList.map((record) => (
                                                <TableRow key={record.studentId}>
                                                    <TableCell>
                                                        <div>
                                                            <p className="font-semibold">{record.name}</p>
                                                            <p className="text-xs text-muted-foreground">{record.email}</p>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{record.rollNumber}</TableCell>
                                                    <TableCell>{record.department}</TableCell>
                                                    <TableCell>
                                                        {record.checkInTime ? format(new Date(record.checkInTime), 'PPp') : '-'}
                                                    </TableCell>
                                                    <TableCell>
                                                        {record.status === 'PRESENT' ? (
                                                            <Badge className="bg-green-100 text-green-700 border-green-200"><CheckCircle className="w-3 h-3 mr-1" /> Present</Badge>
                                                        ) : (
                                                            <Badge className="bg-red-100 text-red-700 border-red-200">Absent</Badge>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                            {attendanceList.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                                        No attendance records found.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            </div>
                        )}

                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsAttendanceListOpen(false)}>Close</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={isShortlistOpen} onOpenChange={setIsShortlistOpen}>
                    <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                Smart Eligibility Engine
                            </DialogTitle>
                            <DialogDescription>
                                Automatically identifying students eligible for <strong>{selectedDrive?.title}</strong> based on CGPA criteria ({selectedDrive?.minCgpa || 'N/A'}+).
                            </DialogDescription>
                        </DialogHeader>

                        {!isCalculated ? (
                            <div className="flex flex-col items-center justify-center p-12 space-y-4">
                                <div className="relative w-20 h-20">
                                    <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                                    <Star className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
                                </div>
                                <p className="text-sm font-medium animate-pulse">Analyzing student database...</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="p-4 bg-green-50 dark:bg-green-900/10 rounded-xl border border-green-200 dark:border-green-900/30">
                                        <p className="text-xs text-green-600 font-bold uppercase tracking-wider">Eligible Students</p>
                                        <p className="text-3xl font-bold text-green-700">{shortlistedStudents.length}</p>
                                    </div>
                                    <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-200 dark:border-blue-900/30">
                                        <p className="text-xs text-blue-600 font-bold uppercase tracking-wider">Potential Hires</p>
                                        <p className="text-3xl font-bold text-blue-700">{Math.round(shortlistedStudents.length * 0.4)}</p>
                                    </div>
                                </div>

                                <div className="border rounded-xl divide-y bg-slate-50 dark:bg-slate-900/50">
                                    {shortlistedStudents.slice(0, 5).map((student) => (
                                        <div key={student.id} className="p-3 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                                                    {(student.name || student.user?.name || '?').charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold">{student.name || student.user?.name || 'Unknown Student'}</p>
                                                    <p className="text-[10px] text-muted-foreground">{student.department || 'N/A'}</p>
                                                </div>
                                            </div>
                                            <Badge variant="secondary" className="text-[10px]">CGPA: {student.cgpa ?? 'N/A'}</Badge>
                                        </div>
                                    ))}
                                    {shortlistedStudents.length > 5 && (
                                        <div className="p-2 text-center">
                                            <Button variant="link" size="sm" className="text-xs">View all {shortlistedStudents.length} candidates</Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsShortlistOpen(false)}>Close</Button>
                            <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
                                <Download className="w-4 h-4 mr-2" /> Download Eligible List
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
};

export default CollegeDrives;
