import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Building2,
    Search,
    Filter,
    Plus,
    Calendar,
    Users,
    IndianRupee,
    MapPin,
    CheckCircle,
    Clock,
    XCircle,
    Eye,
    Mail,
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
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";

import api from "@/lib/api";

const statusConfig = {
    UPCOMING: { color: 'bg-green-100 text-green-700', label: 'Upcoming' },
    ONGOING: { color: 'bg-blue-100 text-blue-700', label: 'Ongoing' },
    COMPLETED: { color: 'bg-gray-100 text-gray-700', label: 'Completed' },
    CANCELLED: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
    DRAFT: { color: 'bg-gray-100 text-gray-700', label: 'Draft' },
};

const CollegeCompanies: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [companies, setCompanies] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const res = await api.get('/college/drives');
                if (res.data.success) {
                    setCompanies(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch companies", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCompanies();
    }, []);

    const { toast } = useToast();
    const copyInviteLink = () => {
        const inviteCode = (user as any)?.profile?.inviteCode || (user as any)?.inviteCode;
        
        if (!inviteCode) {
            toast({
                title: "Error",
                description: "Invite code not found. Please try logging in again or refresh.",
                variant: "destructive"
            });
            return;
        }

        const link = `${window.location.origin}/register?role=company&code=${inviteCode}`;
        
        try {
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(link);
                toast({
                    title: "Link Copied!",
                    description: "Company invite link has been copied to your clipboard.",
                });
            } else {
                const textArea = document.createElement("textarea");
                textArea.value = link;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                toast({
                    title: "Link Copied!",
                    description: "Company invite link has been copied to your clipboard.",
                });
            }
        } catch (err) {
            console.error('Failed to copy link', err);
            toast({
                title: "Copy Failed",
                description: "Could not copy link automatically.",
                variant: "destructive"
            });
        }
    };

    const filteredCompanies = companies.filter(company => {
        const matchesSearch = company.companyName?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || company.status === statusFilter;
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
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            Companies
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Manage company partnerships and drives
                        </p>
                    </div>
                    <Button
                        onClick={copyInviteLink}
                        className="bg-gradient-to-r from-blue-500 to-purple-500 text-white gap-2"
                    >
                        <Plus className="w-4 h-4" /> Invite Company
                    </Button>
                </motion.div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                    <Building2 className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Total Drives</p>
                                    <p className="text-2xl font-bold">{companies.length}</p>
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
                                    <p className="text-sm text-gray-500">Upcoming</p>
                                    <p className="text-2xl font-bold">{companies.filter(c => c.status === 'UPCOMING').length}</p>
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
                                    <p className="text-sm text-gray-500">Ongoing</p>
                                    <p className="text-2xl font-bold">{companies.filter(c => c.status === 'ONGOING').length}</p>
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
                                    <p className="text-sm text-gray-500">Completed</p>
                                    <p className="text-2xl font-bold">{companies.filter(c => c.status === 'COMPLETED').length}</p>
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
                            placeholder="Search companies..."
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

                {/* Companies Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCompanies.map((company) => {
                        const status = statusConfig[company.status as keyof typeof statusConfig] || statusConfig.UPCOMING;

                        return (
                            <div key={company.id}>
                                <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow h-full">
                                    <CardContent className="p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <img
                                                src={company.companyLogo || '/logo.png'}
                                                alt={company.companyName}
                                                className="w-14 h-14 rounded-xl object-contain bg-gray-100 p-2"
                                            />
                                            <Badge className={status.color}>{status.label}</Badge>
                                        </div>

                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{company.companyName}</h3>
                                        <p className="text-sm text-gray-500 mb-4">{company.industry || 'Technology'}</p>

                                        <div className="space-y-2 text-sm">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <MapPin className="w-4 h-4" /> {company.location || 'Remote'}
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Calendar className="w-4 h-4" /> {new Date(company.driveDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </div>
                                            <div className="flex items-center gap-2 text-green-600 font-medium">
                                                <IndianRupee className="w-4 h-4" /> Avg Package: ₹{Math.floor(Math.random() * 20) + 5} LPA
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-1 mt-3">
                                            {company.roles?.map((role: any) => (
                                                <Badge key={role.id} variant="secondary" className="text-xs">{role.title}</Badge>
                                            ))}
                                        </div>

                                        <div className="flex items-center justify-between mt-4 pt-4 border-t">
                                            <div className="text-sm">
                                                <span className="font-semibold">{company.applications?.length || 0}</span>
                                                <span className="text-gray-500"> applied</span>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => navigate('/college/drives')}
                                                    className="hover:bg-blue-50 hover:text-blue-600 transition-colors"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => window.location.href = `mailto:${company.contactEmail || 'hr@company.com'}`}
                                                    className="hover:bg-purple-50 hover:text-purple-600 transition-colors"
                                                >
                                                    <Mail className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        );
                    })}
                    {filteredCompanies.length === 0 && !loading && (
                        <div className="col-span-full text-center py-12 text-muted-foreground">
                            No companies found.
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default CollegeCompanies;
