import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Briefcase,
    Plus,
    Building2,
    Search,
    Calendar,
    Users,
    IndianRupee,
    MapPin,
    CheckCircle,
    Clock,
    Edit,
    Trash2,
    Eye,
    Copy,
    Loader2,
    Rocket,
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
import { CreateDriveDialog } from './components/CreateDriveDialog';
import { DriveDetailsDialog } from './components/DriveDetailsDialog';
import api from '@/lib/api';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { formatCgpa } from '@/lib/utils';


const statusConfig = {
    DRAFT: { color: 'bg-gray-100 text-gray-700', label: 'Draft' },
    UPCOMING: { color: 'bg-blue-100 text-blue-700', label: 'Upcoming' },
    ONGOING: { color: 'bg-green-100 text-green-700', label: 'Ongoing' },
    COMPLETED: { color: 'bg-purple-100 text-purple-700', label: 'Completed' },
    CANCELLED: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
};

const CompanyDrives: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { toast } = useToast();
    const [drives, setDrives] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    // Controlled Dialog State
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [targetCollegeId, setTargetCollegeId] = useState<string | undefined>(undefined);
    const [selectedDriveForDetails, setSelectedDriveForDetails] = useState<any | null>(null);
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

    const fetchDrives = async () => {
        try {
            setIsLoading(true);
            const res: any = await api.get('/drives/company/my-drives');
            console.log('Drives API Response:', res.data);
            if (res.data.success) {
                console.log('Drives data:', res.data.data);
                setDrives(res.data.data);
            } else {
                console.error('API returned success: false', res.data);
            }
        } catch (error) {
            console.error("Failed to fetch drives:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDrives();

        // Handle URL parameters for auto-opening create dialog
        const openCreate = searchParams.get('openCreate');
        const collegeId = searchParams.get('collegeId');

        if (openCreate === 'true') {
            setIsCreateDialogOpen(true);
            if (collegeId) {
                setTargetCollegeId(collegeId);
            }
            // Optional: clear params
            // setSearchParams({});
        }
    }, [searchParams]); // Re-run if params change (or just run once? searchParams is a getter, but the hook usage suggests dependency)
    // Actually, handling params in useEffect with empty dependency or searchParams dependency is tricky. 
    // Best to read it once on mount if we want "initial action".

    // Let's optimize: Read params only on mount
    /* 
    useEffect(() => {
        const openCreate = searchParams.get('openCreate');
        // ...
    }, []); 
    */
    // But searchParams comes from hook. Let's rely on the first useEffect run.

    const handlePublish = async (driveId: string) => {
        try {
            await api.put(`/drives/${driveId}`, { status: 'UPCOMING' });
            toast({
                title: "Drive Published! 🚀",
                description: "The drive is now visible to students.",
            });
            fetchDrives();
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Failed to publish",
                description: "Something went wrong while publishing the drive.",
            });
        }
    };

    const filteredDrives = drives.filter(drive => {
        const matchesSearch = drive.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || drive.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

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
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                            Job Drives
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Create and manage campus placement drives
                        </p>
                    </div>

                    <Button
                        onClick={() => {
                            setTargetCollegeId(undefined); // Reset specific college if opening manually
                            setIsCreateDialogOpen(true);
                        }}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 text-white gap-2"
                    >
                        <Plus className="w-4 h-4" /> Create Drive
                    </Button>

                    <CreateDriveDialog
                        open={isCreateDialogOpen}
                        onOpenChange={setIsCreateDialogOpen}
                        collegeId={targetCollegeId}
                        onSuccess={fetchDrives}
                    />
                </motion.div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                                    <Briefcase className="w-5 h-5 text-purple-600" />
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
                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Active</p>
                                    <p className="text-2xl font-bold">{drives.filter(d => ['UPCOMING', 'ONGOING'].includes(d.status)).length}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                    <Users className="w-5 h-5 text-blue-600" />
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
                                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                                    <CheckCircle className="w-5 h-5 text-orange-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Completed</p>
                                    <p className="text-2xl font-bold">{drives.filter(d => d.status === 'COMPLETED').length}</p>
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
                            placeholder="Search drives..."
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
                            <SelectItem value="DRAFT">Draft</SelectItem>
                            <SelectItem value="COMPLETED">Completed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Drives List */}
                {isLoading ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                    </div>
                ) : filteredDrives.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                        No drives found. Create your first drive!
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
                                                <div className="flex-1">
                                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                                        <div>
                                                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                                                {drive.title}
                                                            </h3>
                                                            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                                                                <span className="flex items-center gap-1">
                                                                    <MapPin className="w-4 h-4" /> {drive.location || 'Remote'}
                                                                </span>
                                                                <Badge variant="secondary">{drive.driveMode}</Badge>
                                                                <span className="flex items-center gap-1">
                                                                    <Calendar className="w-4 h-4" /> {format(new Date(drive.driveDate), 'PPP')}
                                                                </span>
                                                                {drive.colleges && drive.colleges.length > 0 && (
                                                                    <span className="flex items-center gap-1 text-purple-600 font-semibold bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                                                        <Building2 className="w-4 h-4" /> {drive.colleges.join(', ')}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <Badge className={status.color}>{status.label}</Badge>
                                                    </div>

                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                                        <div>
                                                            <p className="text-xs text-gray-500">Roles</p>
                                                            <div className="flex flex-col">
                                                                {drive.roles?.map((role: any) => (
                                                                    <span key={role.id} className="font-medium text-sm">
                                                                        {role.title} ({role.package} LPA)
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-gray-500">Deadline</p>
                                                            <p className="font-medium">
                                                                {format(new Date(drive.lastDateToApply), 'PP')}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-gray-500">Applications</p>
                                                            <p className="font-medium">{drive.applicationsCount || 0}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-gray-500">Eligibility</p>
                                                            <p className="font-medium text-sm">
                                                                {formatCgpa(drive.minCGPA)}+ CGPA
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap gap-1 mt-3">
                                                        {drive.allowedDepartments?.map((dept: string) => (
                                                            <Badge key={dept} variant="outline" className="text-xs">{dept}</Badge>
                                                        ))}
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex flex-wrap gap-2 mt-4">
                                                        {drive.status === 'DRAFT' && (
                                                            <Button size="sm" onClick={() => handlePublish(drive.id)} className="gap-1 bg-green-600 hover:bg-green-700">
                                                                <Rocket className="w-4 h-4" /> Publish Drive
                                                            </Button>
                                                        )}
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="gap-1"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setSelectedDriveForDetails(drive);
                                                                setIsDetailsDialogOpen(true);
                                                            }}
                                                        >
                                                            <Eye className="w-4 h-4" /> View Details
                                                        </Button>
                                                        <Link to={`/company/candidates?driveId=${drive.id}`}>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="gap-1"
                                                            >
                                                                <Users className="w-4 h-4" /> Candidates
                                                            </Button>
                                                        </Link>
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
                    drive={selectedDriveForDetails}
                    open={isDetailsDialogOpen}
                    onOpenChange={setIsDetailsDialogOpen}
                />
            </div>
        </>
    );
};

export default CompanyDrives;
