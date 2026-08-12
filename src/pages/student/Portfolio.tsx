import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, FileText, Award, Code, Upload, Plus, Trash2, Edit2, Check, X,
    ExternalLink, Download, Star, ChevronRight, Briefcase, GraduationCap,
    Linkedin, Github, Globe, Mail, Phone, MapPin, Calendar, CheckCircle, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';
import { formatCgpa } from '@/lib/utils';

// Types
interface Skill {
    id: string;
    name: string;
    level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
    yearsOfExp?: number;
    isEndorsed: boolean;
}

interface Certification {
    id: string;
    title: string;
    issuingOrg: string;
    issueDate?: string;
    expiryDate?: string;
    credentialId?: string;
    credentialUrl?: string;
    certificateUrl?: string;
    isVerified: boolean;
}

interface Document {
    id: string;
    name: string;
    type: string;
    fileUrl: string;
    version: number;
    isPrimary: boolean;
    uploadedAt: string;
}

const skillLevelColors = {
    BEGINNER: 'bg-gray-500',
    INTERMEDIATE: 'bg-blue-500',
    ADVANCED: 'bg-purple-500',
    EXPERT: 'bg-green-500',
};

const skillLevelLabels = {
    BEGINNER: 'Beginner',
    INTERMEDIATE: 'Intermediate',
    ADVANCED: 'Advanced',
    EXPERT: 'Expert',
};

const documentTypeLabels: Record<string, string> = {
    RESUME: 'Resume',
    MARKSHEET_10TH: '10th Marksheet',
    MARKSHEET_12TH: '12th Marksheet',
    DEGREE_CERTIFICATE: 'Degree Certificate',
    ID_PROOF: 'ID Proof',
    RECOMMENDATION_LETTER: 'Recommendation Letter',
    PORTFOLIO: 'Portfolio',
    OTHER: 'Other',
};

interface StudentProfileData {
    user?: {
        name?: string;
        email?: string;
        phone?: string;
        avatar?: string;
    };
    college?: { collegeName?: string };
    department?: string;
    year?: number;
    cgpa?: number;
    isPlaced?: boolean;
    about?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    resumeUrl?: string;
    address?: string;
    city?: string;
    state?: string;
}

const StudentPortfolio: React.FC = () => {
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);

    // Data States
    const [profile, setProfile] = useState<StudentProfileData | null>(null);
    const [skills, setSkills] = useState<Skill[]>([]);
    const [certifications, setCertifications] = useState<Certification[]>([]);
    const [documents, setDocuments] = useState<Document[]>([]);

    // Modal states
    const [showAddSkill, setShowAddSkill] = useState(false);
    const [showAddCert, setShowAddCert] = useState(false);
    const [showAddDoc, setShowAddDoc] = useState(false);

    useEffect(() => {
        fetchPortfolioData();
    }, []);

    const fetchPortfolioData = async () => {
        try {
            setLoading(true);
            const [profileRes, skillsRes, certsRes, docsRes] = await Promise.all([
                api.get('/students/profile'),
                api.get('/portfolio/skills'),
                api.get('/portfolio/certifications'),
                api.get('/portfolio/documents')
            ]);

            if (profileRes.data.success) setProfile(profileRes.data.data);
            if (skillsRes.data.success) setSkills(skillsRes.data.data);
            if (certsRes.data.success) setCertifications(certsRes.data.data);
            if (docsRes.data.success) setDocuments(docsRes.data.data);

        } catch (error) {
            console.error("Failed to fetch portfolio data", error);
            // toast({ variant: "destructive", title: "Failed to load data" });
        } finally {
            setLoading(false);
        }
    };

    // New skill form
    const [newSkill, setNewSkill] = useState({ name: '', level: 'INTERMEDIATE', yearsOfExp: '' });

    // New certification form
    const [newCert, setNewCert] = useState({
        title: '', issuingOrg: '', issueDate: '', credentialId: '', credentialUrl: ''
    });

    // New document form
    const [newDoc, setNewDoc] = useState({ name: '', type: 'RESUME', fileUrl: '' });

    const handleAddSkill = async () => {
        if (!newSkill.name) return;

        try {
            const payload = {
                name: newSkill.name,
                level: newSkill.level,
                yearsOfExp: newSkill.yearsOfExp ? parseFloat(newSkill.yearsOfExp) : undefined
            };

            const res = await api.post('/portfolio/skills', payload);
            if (res.data.success) {
                setSkills([...skills, res.data.data]);
                setNewSkill({ name: '', level: 'INTERMEDIATE', yearsOfExp: '' });
                setShowAddSkill(false);
                toast({ title: 'Skill added successfully!' });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to add skill" });
        }
    };

    const handleDeleteSkill = async (id: string) => {
        try {
            await api.delete(`/portfolio/skills/${id}`);
            setSkills(skills.filter(s => s.id !== id));
            toast({ title: 'Skill removed' });
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to remove skill" });
        }
    };

    const handleAddCertification = async () => {
        if (!newCert.title || !newCert.issuingOrg) return;

        try {
            const res = await api.post('/portfolio/certifications', newCert);
            if (res.data.success) {
                setCertifications([...certifications, res.data.data]);
                setNewCert({ title: '', issuingOrg: '', issueDate: '', credentialId: '', credentialUrl: '' });
                setShowAddCert(false);
                toast({ title: 'Certification added successfully!' });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to add certification" });
        }
    };

    const handleDeleteCertification = async (id: string) => {
        try {
            await api.delete(`/portfolio/certifications/${id}`);
            setCertifications(certifications.filter(c => c.id !== id));
            toast({ title: 'Certification removed' });
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to remove certification" });
        }
    };

    const handleAddDocument = async () => {
        if (!newDoc.name || !newDoc.fileUrl) return;

        try {
            const res = await api.post('/portfolio/documents', {
                name: newDoc.name,
                type: newDoc.type,
                fileUrl: newDoc.fileUrl
            });

            if (res.data.success) {
                // If it's a resume and we don't have one, or user selected setPrimary (not implemented in UI but logic handles it)
                // Backend usually sets uploadedAt
                setDocuments([res.data.data, ...documents]);
                setNewDoc({ name: '', type: 'RESUME', fileUrl: '' });
                setShowAddDoc(false);
                toast({ title: 'Document uploaded successfully!' });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to upload document" });
        }
    };

    const handleSetPrimaryResume = async (id: string) => {
        try {
            await api.patch(`/portfolio/documents/${id}/primary`);
            setDocuments(documents.map(d => ({
                ...d,
                isPrimary: d.type === 'RESUME' ? d.id === id : d.isPrimary
            })));
            toast({ title: 'Primary resume updated' });
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to update primary resume" });
        }
    };

    const handleDeleteDocument = async (id: string) => {
        try {
            await api.delete(`/portfolio/documents/${id}`);
            setDocuments(documents.filter(d => d.id !== id));
            toast({ title: 'Document deleted' });
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to delete document" });
        }
    };

    // Calculate Profile Completion
    const calculateCompletion = () => {
        if (!profile) return 0;
        let score = 0;
        const totalWeight = 100;

        // Basic Info (40%)
        if (profile.user?.name) score += 5;
        if (profile.user?.email) score += 5;
        if (profile.user?.phone) score += 5;
        if (profile.department) score += 5;
        if (profile.year) score += 5;
        if (profile.cgpa) score += 5;
        if (profile.resumeUrl) score += 5; // Assuming profile has resumeUrl shortcut
        if (profile.user?.avatar) score += 5;

        // Skills (30%)
        if (skills.length >= 1) score += 10;
        if (skills.length >= 3) score += 10;
        if (skills.length >= 5) score += 10;

        // Certifications (20%)
        if (certifications.length >= 1) score += 10;
        if (certifications.length >= 2) score += 10;

        // Documents (10%)
        if (documents.some(d => d.type === 'RESUME')) score += 10;

        return Math.min(score, 100);
    };

    const profileCompleteness = calculateCompletion();

    if (loading) {
        return (
            <>
                <div className="flex justify-center items-center h-[80vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </>
        );
    }

    return (
        <>
            <div className="max-w-7xl mx-auto space-y-4 lg:space-y-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                    <div className="min-w-0">
                        <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            My Portfolio
                        </h1>
                        <p className="text-sm lg:text-base text-gray-600 dark:text-gray-400 mt-1">
                            Manage your skills, certifications, and documents
                        </p>
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="flex-1 sm:flex-initial sm:text-right lg:hidden">
                            <p className="text-sm text-gray-500">Profile Completeness</p>
                            <div className="flex items-center gap-2 mt-1">
                                <Progress value={profileCompleteness} className="flex-1 h-2" />
                                <p className="text-lg font-bold text-blue-600 shrink-0">{profileCompleteness}%</p>
                            </div>
                        </div>
                        <div className="text-right hidden lg:block">
                            <p className="text-sm text-gray-500">Profile Completeness</p>
                            <p className="text-2xl font-bold text-blue-600">{profileCompleteness}%</p>
                        </div>
                        <div className="w-24 h-24 relative hidden lg:block">
                            <svg className="w-24 h-24 transform -rotate-90">
                                <circle
                                    cx="48" cy="48" r="40"
                                    stroke="currentColor"
                                    strokeWidth="8"
                                    fill="transparent"
                                    className="text-gray-200 dark:text-gray-700"
                                />
                                <circle
                                    cx="48" cy="48" r="40"
                                    stroke="url(#gradient)"
                                    strokeWidth="8"
                                    fill="transparent"
                                    strokeDasharray={`${profileCompleteness * 2.51} 251`}
                                    strokeLinecap="round"
                                />
                                <defs>
                                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#3B82F6" />
                                        <stop offset="100%" stopColor="#8B5CF6" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                    </div>
                </motion.div>

                {/* Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="overflow-hidden border-0 shadow-lg">
                        <div className="h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                        <CardContent className="relative pt-0 pb-4 lg:pb-6 px-4 lg:px-6">
                            <div className="flex flex-col sm:flex-row gap-4 lg:gap-6 -mt-12 lg:-mt-16">
                                {/* Avatar */}
                                <div className="flex-shrink-0 mx-auto sm:mx-0">
                                    <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-2xl bg-white dark:bg-slate-800 border-4 border-white dark:border-slate-800 shadow-xl flex items-center justify-center overflow-hidden">
                                        {profile?.user?.avatar ? (
                                            <img src={profile.user.avatar} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                                                <span className="text-4xl font-bold text-white">
                                                    {profile?.user?.name?.charAt(0)}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Info */}
                                <div className="flex-1 pt-2 sm:pt-4 lg:pt-8 text-center sm:text-left">
                                    <div className="flex flex-col lg:flex-row justify-between items-center sm:items-start gap-4">
                                        <div className="min-w-0 w-full sm:w-auto">
                                            <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white truncate">
                                                {profile?.user?.name}
                                            </h2>
                                            <p className="text-gray-600 dark:text-gray-400">
                                                {profile?.department || 'Department N/A'} • Year {profile?.year || 'N/A'}
                                            </p>
                                            <div className="flex items-center gap-2 mt-2">
                                                <GraduationCap className="w-4 h-4 text-gray-500" />
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    {profile?.college?.collegeName || 'College N/A'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                                            <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                                CGPA: {formatCgpa(profile?.cgpa)}
                                            </Badge>
                                            {profile?.isPlaced ? (
                                                <Badge className="bg-green-100 text-green-700">Placed</Badge>
                                            ) : (
                                                <Badge className="bg-orange-100 text-orange-700">Open to Opportunities</Badge>
                                            )}
                                        </div>
                                    </div>

                                    {/* Contact & Social */}
                                    <div className="flex flex-wrap gap-3 lg:gap-4 mt-4 justify-center sm:justify-start">
                                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                            <Mail className="w-4 h-4" />
                                            {profile?.user?.email}
                                        </div>
                                        {profile?.user?.phone && (
                                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                <Phone className="w-4 h-4" />
                                                {profile.user.phone}
                                            </div>
                                        )}
                                        {profile?.linkedinUrl && (
                                            <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer"
                                                className="flex items-center gap-1 text-sm text-blue-600 hover:underline">
                                                <Linkedin className="w-4 h-4" /> LinkedIn
                                            </a>
                                        )}
                                        {profile?.githubUrl && (
                                            <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer"
                                                className="flex items-center gap-1 text-sm text-gray-700 dark:text-gray-300 hover:underline">
                                                <Github className="w-4 h-4" /> GitHub
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="flex w-full overflow-x-auto lg:w-auto lg:inline-grid lg:grid-cols-4 gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl shadow">
                        <TabsTrigger value="overview" className="whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white rounded-lg">
                            <User className="w-4 h-4 mr-1 sm:mr-2" /> <span className="hidden sm:inline">Overview</span><span className="sm:hidden">Info</span>
                        </TabsTrigger>
                        <TabsTrigger value="skills" className="whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white rounded-lg">
                            <Code className="w-4 h-4 mr-1 sm:mr-2" /> Skills
                        </TabsTrigger>
                        <TabsTrigger value="certifications" className="whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white rounded-lg">
                            <Award className="w-4 h-4 mr-1 sm:mr-2" /> <span className="hidden sm:inline">Certifications</span><span className="sm:hidden">Certs</span>
                        </TabsTrigger>
                        <TabsTrigger value="documents" className="whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white rounded-lg">
                            <FileText className="w-4 h-4 mr-1 sm:mr-2" /> Docs
                        </TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
                            {/* Skills Summary */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader className="pb-2 p-4 lg:p-6">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Code className="w-5 h-5 text-blue-500" /> Skills
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 lg:p-6 pt-0">
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{skills.length}</p>
                                    <p className="text-sm text-gray-500">
                                        {skills.filter(s => s.level === 'ADVANCED' || s.level === 'EXPERT').length} advanced
                                    </p>
                                    <div className="flex flex-wrap gap-1 mt-3">
                                        {skills.slice(0, 4).map(skill => (
                                            <Badge key={skill.id} variant="secondary" className="text-xs">
                                                {skill.name}
                                            </Badge>
                                        ))}
                                        {skills.length > 4 && (
                                            <Badge variant="outline" className="text-xs">+{skills.length - 4}</Badge>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Certifications Summary */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader className="pb-2 p-4 lg:p-6">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Award className="w-5 h-5 text-purple-500" /> Certifications
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 lg:p-6 pt-0">
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{certifications.length}</p>
                                    <p className="text-sm text-gray-500">
                                        {certifications.filter(c => c.isVerified).length} verified
                                    </p>
                                    <div className="flex flex-wrap gap-1 mt-3">
                                        {certifications.slice(0, 2).map(cert => (
                                            <Badge key={cert.id} variant="secondary" className="text-xs">
                                                {cert.issuingOrg}
                                            </Badge>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Documents Summary */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader className="pb-2 p-4 lg:p-6">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-green-500" /> Documents
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 lg:p-6 pt-0">
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{documents.length}</p>
                                    <p className="text-sm text-gray-500">
                                        {documents.filter(d => d.type === 'RESUME').length} resumes
                                    </p>
                                    {documents.find(d => d.isPrimary) && (
                                        <div className="flex items-center gap-1 mt-3 text-sm text-green-600">
                                            <CheckCircle className="w-4 h-4" /> Primary resume set
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* About Me */}
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="p-4 lg:p-6">
                                <CardTitle className="text-lg">About Me</CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 lg:p-6 pt-0">
                                <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                                    {profile?.about || "No introduction added yet. Go to Profile to add one."}
                                </p>
                            </CardContent>
                        </Card>

                        {/* What's Missing */}
                        <Card className="border-0 shadow-lg bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20">
                            <CardHeader className="p-4 lg:p-6">
                                <CardTitle className="text-lg">Complete Your Profile</CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 lg:p-6 pt-0">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {[
                                        !profile?.resumeUrl && 'Add your portfolio website or resume URL',
                                        !profile?.user?.avatar && 'Upload your photo',
                                        skills.length < 5 && 'Add at least 5 skills',
                                        !certifications.length && 'Add a certification',
                                    ].filter(Boolean).map((item, i) => (
                                        <div key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                            <div className="w-5 h-5 rounded-full border-2 border-orange-400 flex items-center justify-center">
                                                <span className="text-xs text-orange-500">{i + 1}</span>
                                            </div>
                                            {item}
                                        </div>
                                    ))}
                                    {profileCompleteness === 100 && (
                                        <div className="flex items-center gap-2 text-sm text-green-600">
                                            <CheckCircle className="w-5 h-5" /> Your profile is 100% complete!
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Skills Tab */}
                    <TabsContent value="skills">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 lg:p-6">
                                <CardTitle>My Skills</CardTitle>
                                <Dialog open={showAddSkill} onOpenChange={setShowAddSkill}>
                                    <DialogTrigger asChild>
                                        <Button className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                                            <Plus className="w-4 h-4 mr-2" /> Add Skill
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Add New Skill</DialogTitle>
                                            <DialogDescription>Add a skill to showcase your expertise</DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div>
                                                <Label>Skill Name</Label>
                                                <Input
                                                    placeholder="e.g., React, Python, Machine Learning"
                                                    value={newSkill.name}
                                                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <Label>Proficiency Level</Label>
                                                <Select
                                                    value={newSkill.level}
                                                    onValueChange={(v) => setNewSkill({ ...newSkill, level: v })}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="BEGINNER">Beginner</SelectItem>
                                                        <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                                                        <SelectItem value="ADVANCED">Advanced</SelectItem>
                                                        <SelectItem value="EXPERT">Expert</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div>
                                                <Label>Years of Experience (optional)</Label>
                                                <Input
                                                    type="number"
                                                    step="0.5"
                                                    placeholder="e.g., 1.5"
                                                    value={newSkill.yearsOfExp}
                                                    onChange={(e) => setNewSkill({ ...newSkill, yearsOfExp: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setShowAddSkill(false)}>Cancel</Button>
                                            <Button onClick={handleAddSkill}>Add Skill</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent className="p-4 lg:p-6 pt-0">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                                    <AnimatePresence>
                                        {skills.map((skill) => (
                                            <motion.div
                                                key={skill.id}
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                className="group relative p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 hover:shadow-lg transition-all"
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                                            {skill.name}
                                                            {skill.isEndorsed && (
                                                                <span title="Endorsed">
                                                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                                                </span>
                                                            )}
                                                        </h3>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className={`px-2 py-0.5 text-xs font-medium text-white rounded ${skillLevelColors[skill.level]}`}>
                                                                {skillLevelLabels[skill.level]}
                                                            </span>
                                                            {skill.yearsOfExp && (
                                                                <span className="text-xs text-gray-500">
                                                                    {skill.yearsOfExp}y exp
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => handleDeleteSkill(skill.id)}
                                                        className="sm:opacity-0 sm:group-hover:opacity-100 p-1 text-red-500 hover:bg-red-50 rounded transition-all"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                                {skills.length === 0 && (
                                    <div className="text-center py-12 text-gray-500">
                                        <Code className="w-12 h-12 mx-auto mb-4 opacity-30" />
                                        <p>No skills added yet. Add your first skill!</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Certifications Tab */}
                    <TabsContent value="certifications">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 lg:p-6">
                                <CardTitle>My Certifications</CardTitle>
                                <Dialog open={showAddCert} onOpenChange={setShowAddCert}>
                                    <DialogTrigger asChild>
                                        <Button className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                                            <Plus className="w-4 h-4 mr-2" /> Add Certification
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-lg">
                                        <DialogHeader>
                                            <DialogTitle>Add Certification</DialogTitle>
                                            <DialogDescription>Add your professional certifications</DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4 max-h-[400px] overflow-y-auto">
                                            <div>
                                                <Label>Certification Title *</Label>
                                                <Input
                                                    placeholder="e.g., AWS Cloud Practitioner"
                                                    value={newCert.title}
                                                    onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <Label>Issuing Organization *</Label>
                                                <Input
                                                    placeholder="e.g., Amazon Web Services"
                                                    value={newCert.issuingOrg}
                                                    onChange={(e) => setNewCert({ ...newCert, issuingOrg: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <Label>Issue Date</Label>
                                                <Input
                                                    type="date"
                                                    value={newCert.issueDate}
                                                    onChange={(e) => setNewCert({ ...newCert, issueDate: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <Label>Credential ID</Label>
                                                <Input
                                                    placeholder="e.g., AWS-CP-123456"
                                                    value={newCert.credentialId}
                                                    onChange={(e) => setNewCert({ ...newCert, credentialId: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <Label>Credential URL</Label>
                                                <Input
                                                    placeholder="https://..."
                                                    value={newCert.credentialUrl}
                                                    onChange={(e) => setNewCert({ ...newCert, credentialUrl: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setShowAddCert(false)}>Cancel</Button>
                                            <Button onClick={handleAddCertification}>Add Certification</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent className="p-4 lg:p-6 pt-0">
                                <div className="space-y-4">
                                    <AnimatePresence>
                                        {certifications.map((cert) => (
                                            <motion.div
                                                key={cert.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 20 }}
                                                className="group flex flex-col sm:flex-row items-start gap-3 sm:gap-4 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 hover:shadow-lg transition-all"
                                            >
                                                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                                                    <Award className="w-6 h-6 text-white" />
                                                </div>
                                                <div className="flex-1 min-w-0 w-full">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <h3 className="font-semibold text-gray-900 dark:text-white flex flex-wrap items-center gap-2">
                                                                {cert.title}
                                                                {cert.isVerified && (
                                                                    <Badge className="bg-green-100 text-green-700 text-xs">Verified</Badge>
                                                                )}
                                                            </h3>
                                                            <p className="text-sm text-gray-600 dark:text-gray-400">{cert.issuingOrg}</p>
                                                        </div>
                                                        <button
                                                            onClick={() => handleDeleteCertification(cert.id)}
                                                            className="sm:opacity-0 sm:group-hover:opacity-100 p-1 text-red-500 hover:bg-red-50 rounded transition-all shrink-0"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                                                        {cert.issueDate && (
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="w-3 h-3" />
                                                                {new Date(cert.issueDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                                                            </span>
                                                        )}
                                                        {cert.credentialId && (
                                                            <span>ID: {cert.credentialId}</span>
                                                        )}
                                                        {cert.credentialUrl && (
                                                            <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer"
                                                                className="flex items-center gap-1 text-blue-600 hover:underline">
                                                                <ExternalLink className="w-3 h-3" /> Verify
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                                {certifications.length === 0 && (
                                    <div className="text-center py-12 text-gray-500">
                                        <Award className="w-12 h-12 mx-auto mb-4 opacity-30" />
                                        <p>No certifications added yet. Add your first certification!</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Documents Tab */}
                    <TabsContent value="documents">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 lg:p-6">
                                <CardTitle>My Documents</CardTitle>
                                <Dialog open={showAddDoc} onOpenChange={setShowAddDoc}>
                                    <DialogTrigger asChild>
                                        <Button className="w-full sm:w-auto bg-gradient-to-r from-green-500 to-teal-500 text-white">
                                            <Upload className="w-4 h-4 mr-2" /> Upload Document
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Upload Document</DialogTitle>
                                            <DialogDescription>Upload your important documents</DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div>
                                                <Label>Document Name</Label>
                                                <Input
                                                    placeholder="e.g., Resume_John_2024.pdf"
                                                    value={newDoc.name}
                                                    onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <Label>Document Type</Label>
                                                <Select
                                                    value={newDoc.type}
                                                    onValueChange={(v) => setNewDoc({ ...newDoc, type: v })}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {Object.entries(documentTypeLabels).map(([key, label]) => (
                                                            <SelectItem key={key} value={key}>{label}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div>
                                                <Label>File URL</Label>
                                                <Input
                                                    placeholder="https://... or upload file"
                                                    value={newDoc.fileUrl}
                                                    onChange={(e) => setNewDoc({ ...newDoc, fileUrl: e.target.value })}
                                                />
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Upload to Google Drive / Dropbox and paste the public link
                                                </p>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setShowAddDoc(false)}>Cancel</Button>
                                            <Button onClick={handleAddDocument}>Upload</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent className="p-4 lg:p-6 pt-0">
                                {/* Group by type */}
                                {['RESUME', 'MARKSHEET_10TH', 'MARKSHEET_12TH', 'OTHER'].map(type => {
                                    const typeDocs = documents.filter(d =>
                                        type === 'OTHER'
                                            ? !['RESUME', 'MARKSHEET_10TH', 'MARKSHEET_12TH'].includes(d.type)
                                            : d.type === type
                                    );
                                    if (typeDocs.length === 0) return null;

                                    return (
                                        <div key={type} className="mb-6 last:mb-0">
                                            <h3 className="text-sm font-medium text-gray-500 mb-3">
                                                {documentTypeLabels[type] || 'Other Documents'}
                                            </h3>
                                            <div className="space-y-2">
                                                {typeDocs.map(doc => (
                                                    <div
                                                        key={doc.id}
                                                        className="group flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 bg-white dark:bg-slate-800 rounded-lg border border-gray-100 dark:border-slate-700 hover:shadow-md transition-all"
                                                    >
                                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                                        <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-slate-700 flex items-center justify-center shrink-0">
                                                            <FileText className="w-5 h-5 text-gray-500" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="font-medium text-gray-900 dark:text-white truncate">
                                                                    {doc.name}
                                                                </span>
                                                                {doc.isPrimary && (
                                                                    <Badge className="bg-blue-100 text-blue-700 text-xs">Primary</Badge>
                                                                )}
                                                                {doc.version > 1 && (
                                                                    <span className="text-xs text-gray-500">v{doc.version}</span>
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-gray-500">
                                                                Uploaded {new Date(doc.uploadedAt).toLocaleDateString('en-IN')}
                                                            </p>
                                                        </div>
                                                        </div>
                                                        <div className="flex items-center gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-all self-end sm:self-auto">
                                                            {doc.type === 'RESUME' && !doc.isPrimary && (
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => handleSetPrimaryResume(doc.id)}
                                                                >
                                                                    <Star className="w-3 h-3 mr-1" /> Set Primary
                                                                </Button>
                                                            )}
                                                            <Button size="sm" variant="ghost" asChild>
                                                                <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                                                                    <Download className="w-4 h-4" />
                                                                </a>
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="text-red-500 hover:text-red-700"
                                                                onClick={() => handleDeleteDocument(doc.id)}
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                                {documents.length === 0 && (
                                    <div className="text-center py-12 text-gray-500">
                                        <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
                                        <p>No documents uploaded yet. Upload your resume to get started!</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
};

export default StudentPortfolio;
