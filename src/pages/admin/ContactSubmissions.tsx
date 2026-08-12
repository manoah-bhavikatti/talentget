import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    Mail, Phone, User, MessageSquare, Calendar,
    CheckCircle, Clock, XCircle, GraduationCap,
    Building2, Briefcase
} from 'lucide-react';
import api from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface ContactSubmission {
    id: string;
    name: string;
    email: string;
    phone?: string;
    type?: string;
    subject: string;
    message: string;
    status: string;
    createdAt: string;
    updatedAt: string;
}

const ContactSubmissions = () => {
    const { toast } = useToast();
    const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');

    useEffect(() => {
        fetchSubmissions();
    }, [filter]);

    const fetchSubmissions = async () => {
        try {
            setLoading(true);
            const url = filter === 'all' ? '/contact' : `/contact?status=${filter}`;
            const response = await api.get(url);
            if (response.data.success) {
                setSubmissions(response.data.data);
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.response?.data?.message || 'Failed to fetch submissions',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: string, status: string) => {
        try {
            const response = await api.patch(`/contact/${id}/status`, { status });
            if (response.data.success) {
                toast({
                    title: 'Success',
                    description: 'Status updated successfully',
                });
                fetchSubmissions();
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.response?.data?.message || 'Failed to update status',
                variant: 'destructive',
            });
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                    <Clock className="w-3 h-3 mr-1" /> Pending
                </Badge>;
            case 'RESPONDED':
                return <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                    <CheckCircle className="w-3 h-3 mr-1" /> Responded
                </Badge>;
            case 'CLOSED':
                return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                    <CheckCircle className="w-3 h-3 mr-1" /> Closed
                </Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getTypeIcon = (type?: string) => {
        switch (type) {
            case 'student':
                return <GraduationCap className="w-4 h-4" />;
            case 'college':
                return <Building2 className="w-4 h-4" />;
            case 'company':
                return <Briefcase className="w-4 h-4" />;
            default:
                return <User className="w-4 h-4" />;
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold font-display">Contact Submissions</h1>
                        <p className="text-muted-foreground mt-1">
                            Manage and respond to contact form submissions
                        </p>
                    </div>
                    <Select value={filter} onValueChange={setFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Submissions</SelectItem>
                            <SelectItem value="PENDING">Pending</SelectItem>
                            <SelectItem value="RESPONDED">Responded</SelectItem>
                            <SelectItem value="CLOSED">Closed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Stats */}
                <div className="grid md:grid-cols-3 gap-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Total Submissions
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{submissions.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Pending
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">
                                {submissions.filter(s => s.status === 'PENDING').length}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Responded
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {submissions.filter(s => s.status === 'RESPONDED' || s.status === 'CLOSED').length}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Submissions List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
                        <p className="mt-4 text-muted-foreground">Loading submissions...</p>
                    </div>
                ) : submissions.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">No submissions found</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {submissions.map((submission, index) => (
                            <motion.div
                                key={submission.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card>
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div className="space-y-1 flex-1">
                                                <div className="flex items-center gap-3">
                                                    <CardTitle className="text-lg">{submission.subject}</CardTitle>
                                                    {getStatusBadge(submission.status)}
                                                </div>
                                                <CardDescription className="flex items-center gap-4 flex-wrap">
                                                    <span className="flex items-center gap-1">
                                                        {getTypeIcon(submission.type)}
                                                        {submission.name}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Mail className="w-3 h-3" />
                                                        {submission.email}
                                                    </span>
                                                    {submission.phone && (
                                                        <span className="flex items-center gap-1">
                                                            <Phone className="w-3 h-3" />
                                                            {submission.phone}
                                                        </span>
                                                    )}
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        {formatDate(submission.createdAt)}
                                                    </span>
                                                </CardDescription>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <div className="bg-muted/50 p-4 rounded-lg">
                                                <p className="text-sm whitespace-pre-wrap">{submission.message}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                {submission.status === 'PENDING' && (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            onClick={() => updateStatus(submission.id, 'RESPONDED')}
                                                        >
                                                            Mark as Responded
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => updateStatus(submission.id, 'CLOSED')}
                                                        >
                                                            Close
                                                        </Button>
                                                    </>
                                                )}
                                                {submission.status === 'RESPONDED' && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => updateStatus(submission.id, 'CLOSED')}
                                                    >
                                                        Close
                                                    </Button>
                                                )}
                                                {submission.status === 'CLOSED' && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => updateStatus(submission.id, 'PENDING')}
                                                    >
                                                        Reopen
                                                    </Button>
                                                )}
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    asChild
                                                >
                                                    <a href={`mailto:${submission.email}`}>
                                                        <Mail className="w-4 h-4 mr-2" />
                                                        Reply via Email
                                                    </a>
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default ContactSubmissions;
