import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FileText,
    Search,
    Filter,
    CheckCircle,
    XCircle,
    Clock,
    Eye,
    Download,
    User,
    Building2,
    Calendar,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import api from "@/lib/api";

const statusConfig = {
    APPLIED: { color: 'bg-yellow-100 text-yellow-700', icon: Clock, label: 'Applied' },
    SHORTLISTED: { color: 'bg-blue-100 text-blue-700', icon: CheckCircle, label: 'Shortlisted' },
    SELECTED: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Selected' },
    REJECTED: { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Rejected' },
    INTERVIEW_SCHEDULED: { color: 'bg-purple-100 text-purple-700', icon: Clock, label: 'Interview' },
};

const CollegeApplications: React.FC = () => {
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [companyFilter, setCompanyFilter] = useState('all');

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const res: any = await api.get('/college/applications');
                if (res.data.success) {
                    setApplications(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch applications", error);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    const handleExport = () => {
        const headers = ['Student Name', 'Roll Number', 'Department', 'Company', 'Role', 'CGPA', 'Status', 'Applied Date'];
        const csvData = filteredApplications.map(app => [
            app.studentName,
            app.studentRollNo,
            app.studentDept,
            app.companyName,
            app.roleTitle,
            app.studentCGPA,
            app.status,
            new Date(app.appliedAt).toLocaleDateString()
        ]);

        const csvContent = [headers, ...csvData].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `applications_${new Date().toLocaleDateString()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredApplications = applications.filter(app => {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
            (app.studentName || '').toLowerCase().includes(query) ||
            (app.studentRollNo || '').toLowerCase().includes(query) ||
            (app.companyName || '').toLowerCase().includes(query) ||
            (app.roleTitle || '').toLowerCase().includes(query);

        const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
        const matchesCompany = companyFilter === 'all' || app.companyName === companyFilter;
        return matchesSearch && matchesStatus && matchesCompany;
    });

    const companies = [...new Set(applications.map(a => a.companyName).filter(Boolean))];

    return (
        <>
            <div className="space-y-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                        Applications
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Track and manage student applications
                    </p>
                </motion.div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <p className="text-sm text-gray-500">Total</p>
                            <p className="text-2xl font-bold">{applications.length}</p>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <p className="text-sm text-gray-500">Pending</p>
                            <p className="text-2xl font-bold text-yellow-600">
                                {applications.filter(a => a.status === 'APPLIED').length}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <p className="text-sm text-gray-500">Shortlisted</p>
                            <p className="text-2xl font-bold text-blue-600">
                                {applications.filter(a => a.status === 'SHORTLISTED').length}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <p className="text-sm text-gray-500">Selected</p>
                            <p className="text-2xl font-bold text-green-600">
                                {applications.filter(a => a.status === 'SELECTED').length}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="border-0 shadow-lg">
                    <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search by name or roll number..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <Select value={companyFilter} onValueChange={setCompanyFilter}>
                                <SelectTrigger className="w-full md:w-48">
                                    <SelectValue placeholder="Company" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Companies</SelectItem>
                                    {companies.map((c: any) => (
                                        <SelectItem key={c} value={c}>{c}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-full md:w-48">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="APPLIED">Applied</SelectItem>
                                    <SelectItem value="SHORTLISTED">Shortlisted</SelectItem>
                                    <SelectItem value="SELECTED">Selected</SelectItem>
                                    <SelectItem value="REJECTED">Rejected</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button variant="outline" className="gap-2" onClick={handleExport}>
                                <Download className="w-4 h-4" /> Export
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Table */}
                <Card className="border-0 shadow-lg">
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead>Company</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>CGPA</TableHead>
                                    <TableHead>Applied</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredApplications.map((app) => {
                                    const status = statusConfig[app.status as keyof typeof statusConfig] || statusConfig.APPLIED;
                                    const StatusIcon = status.icon;

                                    return (
                                        <TableRow key={app.id}>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">{app.studentName || 'Unknown'}</p>
                                                    <p className="text-xs text-gray-500">{app.studentRollNo} • {app.studentDept}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>{app.companyName}</TableCell>
                                            <TableCell>{app.roleTitle}</TableCell>
                                            <TableCell>{app.studentCGPA}</TableCell>
                                            <TableCell>
                                                {new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={status.color}>
                                                    <StatusIcon className="w-3 h-3 mr-1" />
                                                    {status.label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => window.open(`/college/students?search=${app.studentRollNo}`, '_blank')}
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                                {filteredApplications.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No applications found
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </>
    );
};

export default CollegeApplications;
