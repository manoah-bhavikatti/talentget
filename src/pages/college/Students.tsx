import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
    Search,
    Filter,
    Users,
    GraduationCap,
    Mail,
    MoreVertical,
    Eye,
    Download,
    CheckCircle,
    XCircle,
    Briefcase,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { toast } from "@/hooks/use-toast";
import { PageHeader, EmptyState } from "@/components/dashboard/shared";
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";

const CollegeStudents = () => {
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("all");
    const [placedFilter, setPlacedFilter] = useState("all");
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
    const [viewingStudent, setViewingStudent] = useState<any | null>(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalStudents, setTotalStudents] = useState(0);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newStudent, setNewStudent] = useState({
        name: "",
        email: "",
        rollNumber: "",
        department: "CMPN",
        year: "4",
        cgpa: "",
        phone: ""
    });
    const { user } = useAuth();

    const fetchStudents = useCallback(async (pageNum: number, search: string, dept: string, placed: string) => {
        try {
            setLoading(true);
            const params: any = { page: pageNum, limit: 25 };
            if (search) params.search = search;
            if (dept !== 'all') params.department = dept;
            if (placed === 'placed') params.placed = 'true';
            else if (placed === 'unplaced') params.placed = 'false';

            const res = await api.get('/college/students', { params });
            if (res.data.success) {
                setStudents(res.data.data);
                setTotalPages(res.data.pagination?.totalPages || 1);
                setTotalStudents(res.data.pagination?.total || res.data.data.length);
            }
        } catch (error) {
            console.error("Failed to fetch students", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStudents(page, searchQuery, departmentFilter, placedFilter);
    }, [page, departmentFilter, placedFilter, fetchStudents]);

    // Debounced search — wait 400ms after typing stops
    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1);
            fetchStudents(1, searchQuery, departmentFilter, placedFilter);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const filteredStudents = students; // Already filtered by server

    const toggleSelectAll = () => {
        if (selectedStudents.length === filteredStudents.length) {
            setSelectedStudents([]);
        } else {
            setSelectedStudents(filteredStudents.map(s => s.id));
        }
    };

    const toggleSelectStudent = (id: string) => {
        if (selectedStudents.includes(id)) {
            setSelectedStudents(selectedStudents.filter(s => s !== id));
        } else {
            setSelectedStudents([...selectedStudents, id]);
        }
    };

    const handleViewProfile = (student: any) => {
        setViewingStudent(student);
    };

    const handleSendEmail = (email: string) => {
        window.location.href = `mailto:${email}`;
    };

    const handleDownloadResume = (resumeUrl: string) => {
        if (!resumeUrl) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Resume not uploaded by student"
            });
            return;
        }
        const fullUrl = resumeUrl.startsWith('http')
            ? resumeUrl
            : `${api.defaults.baseURL?.replace('/api', '') || ''}${resumeUrl.startsWith('/') ? '' : '/'}${resumeUrl}`;
        window.open(fullUrl, '_blank');
    };

    const handleAddStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsSubmitting(true);
            const res = await api.post('/college/add-student', newStudent);
            if (res.data.success) {
                toast({
                    title: "Student Added",
                    description: `${newStudent.name} has been successfully registered.`
                });
                setIsAddModalOpen(false);
                setNewStudent({
                    name: "",
                    email: "",
                    rollNumber: "",
                    department: "CMPN",
                    year: "4",
                    cgpa: "",
                    phone: ""
                });
                fetchStudents(page, searchQuery, departmentFilter, placedFilter);
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.response?.data?.message || "Failed to add student"
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleExportStudents = () => {
        if (students.length === 0) {
            toast({ variant: "destructive", title: "No data", description: "No students to export" });
            return;
        }

        const headers = ["Name", "Email", "Roll Number", "Department", "Year", "CGPA", "Phone", "Placed Status"];
        const csvRows = [
            headers.join(','),
            ...students.map(s => [
                `"${s.name}"`,
                `"${s.email}"`,
                `"${s.rollNumber}"`,
                `"${s.department}"`,
                s.year,
                s.cgpa,
                `"${s.phone || ''}"`,
                s.isPlaced ? 'Placed' : 'Unplaced'
            ].join(','))
        ];

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', `students_export_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const departments = [
        { label: "CMPN", value: "CMPN" },
        { label: "IT", value: "IT" },
        { label: "EXTC", value: "EXTC" },
        { label: "ELEC", value: "ELEC" },
        { label: "MECH", value: "MECH" },
        { label: "AIML", value: "AIML" }
    ];

    const getDeptLabel = (val: string) => {
        return departments.find(d => d.value === val)?.label || val;
    };

    return (
        <>
            <PageHeader
                title="Students"
                description="Manage and view all registered students"
                action={
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                        <Button variant="outline" className="w-full sm:w-auto" onClick={() => document.getElementById('csv-upload')?.click()}>
                            <Download className="w-4 h-4 mr-2" />
                            Bulk Import
                            <input
                                id="csv-upload"
                                type="file"
                                accept=".csv"
                                className="hidden"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;

                                    const reader = new FileReader();
                                    reader.onload = async (event) => {
                                        try {
                                            const text = event.target?.result as string;
                                            const lines = text.split('\n');
                                            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

                                            const data = lines.slice(1).filter(line => line.trim()).map(line => {
                                                const values = line.split(',').map(v => v.trim());
                                                const obj: any = {};
                                                headers.forEach((header, i) => {
                                                    // Map common alternative header names
                                                    let key = header;
                                                    if (header.includes('name')) key = 'name';
                                                    if (header.includes('email')) key = 'email';
                                                    if (header.includes('roll') || header.includes('id')) key = 'rollNumber';
                                                    if (header.includes('dept')) key = 'department';
                                                    if (header.includes('cgpa') || header.includes('grade')) key = 'cgpa';
                                                    if (header.includes('phone') || header.includes('mobile')) key = 'phone';
                                                    if (header.includes('year')) key = 'year';

                                                    obj[key] = values[i];
                                                });
                                                return obj;
                                            });

                                            setLoading(true);
                                            const res = await api.post('/college/import-students', { csvData: data });
                                            if (res.data.success) {
                                                toast({
                                                    title: "Import Successful",
                                                    description: `${res.data.data.success} students added. ${res.data.data.failed} failed.`
                                                });
                                                // Refresh list
                                                const refreshRes = await api.get('/college/students');
                                                if (refreshRes.data.success) {
                                                    setStudents(refreshRes.data.data);
                                                    setTotalStudents(refreshRes.data.pagination?.total || refreshRes.data.data.length);
                                                }
                                            }
                                        } catch (err) {
                                            toast({ variant: "destructive", title: "Import failed", description: "Please check your CSV format." });
                                        } finally {
                                            setLoading(false);
                                        }
                                    };
                                    reader.readAsText(file);
                                }}
                            />
                        </Button>
                        <Button variant="outline" className="w-full sm:w-auto" onClick={handleExportStudents}>
                            <Download className="w-4 h-4 mr-2" />
                            Export
                        </Button>
                        <Button className="w-full sm:w-auto" onClick={() => setIsAddModalOpen(true)}>Add Student</Button>
                    </div>
                }
            />


            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                        placeholder="Search students..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Departments</SelectItem>
                        {departments.map((dept) => (
                            <SelectItem key={dept.value} value={dept.value}>{dept.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={placedFilter} onValueChange={setPlacedFilter}>
                    <SelectTrigger className="w-36">
                        <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Students</SelectItem>
                        <SelectItem value="placed">Placed</SelectItem>
                        <SelectItem value="unplaced">Unplaced</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Selected Actions */}
            {selectedStudents.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-4 p-4 mb-4 rounded-xl bg-primary/10 border border-primary/20"
                >
                    <span className="text-sm font-medium">
                        {selectedStudents.length} student(s) selected
                    </span>
                    <div className="flex gap-2 ml-auto">
                        <Button variant="outline" size="sm">
                            <Mail className="w-4 h-4 mr-2" />
                            Send Email
                        </Button>
                        <Button variant="outline" size="sm">
                            <Download className="w-4 h-4 mr-2" />
                            Export Selected
                        </Button>
                    </div>
                </motion.div>
            )}

            {/* Students Table */}
            {filteredStudents.length > 0 ? (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card border border-border rounded-2xl overflow-hidden shadow-glow"
                >
                    <div className="overflow-x-auto">
                        <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">
                                    <Checkbox
                                        checked={selectedStudents.length === filteredStudents.length}
                                        onCheckedChange={toggleSelectAll}
                                    />
                                </TableHead>
                                <TableHead>Student</TableHead>
                                <TableHead>Department</TableHead>
                                <TableHead>CGPA</TableHead>
                                <TableHead>Skills</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Offers</TableHead>
                                <TableHead className="w-12"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredStudents.map((student, index) => (
                                <TableRow
                                    key={student.id}
                                    className="group"
                                >
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedStudents.includes(student.id)}
                                            onCheckedChange={() => toggleSelectStudent(student.id)}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="w-10 h-10">
                                                <AvatarFallback className="bg-primary/10 text-primary">
                                                    {student.name.charAt(0)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium">{student.name}</p>
                                                <p className="text-sm text-muted-foreground">{student.email}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="px-2 py-1 rounded-full bg-muted text-sm">
                                            {getDeptLabel(student.department)}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`font-medium ${student.cgpa >= 8 ? 'text-green-600' : student.cgpa >= 7 ? 'text-yellow-600' : 'text-muted-foreground'}`}>
                                            {Number(student.cgpa || 0).toFixed(2)}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                                            {(student.skills || []).slice(0, 3).map((skill: any) => (
                                                <span
                                                    key={skill}
                                                    className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                            {(student.skills || []).length > 3 && (
                                                <span className="text-xs text-muted-foreground">
                                                    +{(student.skills || []).length - 3}
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {student.isPlaced ? (
                                            <span className="inline-flex items-center gap-1 text-green-600">
                                                <CheckCircle className="w-4 h-4" />
                                                Placed
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                                                <XCircle className="w-4 h-4" />
                                                Unplaced
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-semibold text-secondary">{student.offers}</span>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                                                    <MoreVertical className="w-5 h-5" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleViewProfile(student)}>
                                                    <Eye className="w-4 h-4 mr-2" />
                                                    View Profile
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleSendEmail(student.email)}>
                                                    <Mail className="w-4 h-4 mr-2" />
                                                    Send Email
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDownloadResume(student.resumeUrl)}>
                                                    <Download className="w-4 h-4 mr-2" />
                                                    Download Resume
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                        </Table>
                    </div>
                </motion.div>
            ) : (
                <EmptyState
                    icon={<Users className="w-8 h-8 text-muted-foreground" />}
                    title="No students found"
                    description="Try adjusting your search or filter criteria"
                />
            )}

            {/* Pagination */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                    Showing {students.length} of {totalStudents} students
                    {" • "}
                    <span className="text-green-600">
                        Page {page} of {totalPages}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                    >
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Previous
                    </Button>
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNum = page <= 3 ? i + 1 : page + i - 2;
                        if (pageNum < 1 || pageNum > totalPages) return null;
                        return (
                            <Button
                                key={pageNum}
                                variant={pageNum === page ? "default" : "outline"}
                                size="sm"
                                className="w-8 h-8 p-0"
                                onClick={() => setPage(pageNum)}
                            >
                                {pageNum}
                            </Button>
                        );
                    })}
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages}
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    >
                        Next
                        <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                </div>
            </div>

            {/* View Student Modal */}
            <Dialog open={!!viewingStudent} onOpenChange={(open) => !open && setViewingStudent(null)}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Student Profile</DialogTitle>
                    </DialogHeader>
                    {viewingStudent && (
                        <div className="space-y-6 py-4">
                            <div className="flex items-center gap-4">
                                <Avatar className="w-16 h-16">
                                    <AvatarFallback className="text-xl bg-primary/10 text-primary">
                                        {viewingStudent.name?.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="text-xl font-bold">{viewingStudent.name}</h3>
                                    <p className="text-muted-foreground">{viewingStudent.email}</p>
                                    <Badge variant="secondary" className="mt-1">
                                        {getDeptLabel(viewingStudent.department)} • Year {viewingStudent.year}
                                    </Badge>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground uppercase font-semibold">CGPA</p>
                                    <p className="font-medium text-secondary">{Number(viewingStudent.cgpa || 0).toFixed(2)}/10</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground uppercase font-semibold">Status</p>
                                    <p className={`font-medium ${viewingStudent.isPlaced ? 'text-green-600' : 'text-yellow-600'}`}>
                                        {viewingStudent.isPlaced ? 'Placed' : 'Unplaced'} ({viewingStudent.offers} Offers)
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground uppercase font-semibold">10th %</p>
                                    <p className="font-medium">{viewingStudent.tenthPercent ? `${viewingStudent.tenthPercent}%` : 'Not entered'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground uppercase font-semibold">12th %</p>
                                    <p className="font-medium">{viewingStudent.twelfthPercent ? `${viewingStudent.twelfthPercent}%` : 'Not entered'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground uppercase font-semibold">Phone</p>
                                    <p className="font-medium">{viewingStudent.phone || 'Not provided'}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-xs text-muted-foreground uppercase font-semibold">Skills</p>
                                <div className="flex flex-wrap gap-1">
                                    {viewingStudent.skills?.map((skill: string) => (
                                        <Badge key={skill} variant="outline" className="bg-primary/5">
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-2 pt-4">
                                <Button className="flex-1" onClick={() => handleDownloadResume(viewingStudent.resumeUrl)}>
                                    <Download className="w-4 h-4 mr-2" />
                                    Download Resume
                                </Button>
                                <Button variant="outline" className="flex-1" onClick={() => handleSendEmail(viewingStudent.email)}>
                                    <Mail className="w-4 h-4 mr-2" />
                                    Send Email
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Add Student Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Add New Student</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddStudent} className="space-y-4 py-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2 col-span-2">
                                <label className="text-sm font-medium">Full Name</label>
                                <Input
                                    required
                                    value={newStudent.name}
                                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                                    placeholder="Enter full name"
                                />
                            </div>
                            <div className="space-y-2 col-span-2">
                                <label className="text-sm font-medium">Email Address</label>
                                <Input
                                    required
                                    type="email"
                                    value={newStudent.email}
                                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                                    placeholder="student@college.edu"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Roll Number</label>
                                <Input
                                    required
                                    value={newStudent.rollNumber}
                                    onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })}
                                    placeholder="e.g. 21CO01"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Phone</label>
                                <Input
                                    value={newStudent.phone}
                                    onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                                    placeholder="10-digit number"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Department</label>
                                <Select
                                    value={newStudent.department}
                                    onValueChange={(val) => setNewStudent({ ...newStudent, department: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select dept" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departments.map((dept) => (
                                            <SelectItem key={dept.value} value={dept.value}>{dept.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Year</label>
                                <Select
                                    value={newStudent.year}
                                    onValueChange={(val) => setNewStudent({ ...newStudent, year: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select year" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1st Year</SelectItem>
                                        <SelectItem value="2">2nd Year</SelectItem>
                                        <SelectItem value="3">3rd Year</SelectItem>
                                        <SelectItem value="4">4th Year</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">CGPA</label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="10"
                                    value={newStudent.cgpa}
                                    onChange={(e) => setNewStudent({ ...newStudent, cgpa: e.target.value })}
                                    placeholder="e.g. 8.5"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                className="flex-1"
                                onClick={() => setIsAddModalOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" className="flex-1" disabled={isSubmitting}>
                                {isSubmitting ? "Creating..." : "Add Student"}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default CollegeStudents;
