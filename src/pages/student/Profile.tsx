import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
    User,
    Mail,
    Phone,
    GraduationCap,
    Building2,
    FileText,
    Github,
    Linkedin,
    Globe,
    Camera,
    Save,
    Plus,
    X,
    Loader2,
    AlertTriangle,
    Code2,
    RefreshCw,
    Trophy,
    CheckCircle,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import api from "@/lib/api";
import { formatCgpa } from "@/lib/utils";

const StudentProfile = () => {
    const { toast } = useToast();
    const { user } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isRefreshingStats, setIsRefreshingStats] = useState(false);
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        college: "",
        department: "",
        year: "",
        cgpa: "",
        tenthPercent: "",
        twelfthPercent: "",
        about: "",
        skills: [] as string[],
        githubUrl: "",
        linkedinUrl: "",
        portfolioUrl: "",
        resumeUrl: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        avatar: "",
        leetcodeUsername: "",
        githubUsername: "",
        codeforcesUsername: "",
        codechefUsername: "",
        hackerrankUsername: "",
        leetcodeSolved: 0,
        leetcodeEasy: 0,
        leetcodeMedium: 0,
        leetcodeHard: 0,
        githubRepos: 0,
        codeforcesRating: 0,
        codeforcesContests: 0,
        codechefStars: 0,
        hackerrankBadges: 0,
        hackerrankCertificates: 0,
        codingStatsUpdatedAt: null as string | null,
    });
    const avatarInputRef = useRef<HTMLInputElement>(null);

    const [newSkill, setNewSkill] = useState("");


    const fetchProfile = useCallback(async () => {
        try {
            setIsLoading(true);
            const res = await api.get('/students/profile');
            if (res.data.success) {
                const data = res.data.data;
                setProfile({
                    name: data.user.name || "",
                    email: data.user.email || "",
                    phone: data.user.phone || "",
                    college: data.college?.collegeName || "Not assigned",
                    department: data.department || "",
                    year: data.year?.toString() || "",
                    cgpa: Number(data.cgpa || 0).toFixed(2),
                    tenthPercent: Number(data.tenthPercent || 0).toFixed(2),
                    twelfthPercent: Number(data.twelfthPercent || 0).toFixed(2),
                    about: data.about || "",
                    skills: data.skills || [],
                    githubUrl: data.githubUrl || "",
                    linkedinUrl: data.linkedinUrl || "",
                    portfolioUrl: data.portfolioUrl || "",
                    resumeUrl: data.resumeUrl || "",
                    address: data.address || "",
                    city: data.city || "",
                    state: data.state || "",
                    pincode: data.pincode || "",
                    avatar: data.user.avatar || "",
                    leetcodeUsername: data.leetcodeUsername || "",
                    githubUsername: data.githubUsername || "",
                    codeforcesUsername: data.codeforcesUsername || "",
                    codechefUsername: data.codechefUsername || "",
                    hackerrankUsername: data.hackerrankUsername || "",
                    leetcodeSolved: data.leetcodeSolved || 0,
                    leetcodeEasy: data.leetcodeEasy || 0,
                    leetcodeMedium: data.leetcodeMedium || 0,
                    leetcodeHard: data.leetcodeHard || 0,
                    githubRepos: data.githubRepos || 0,
                    codeforcesRating: data.codeforcesRating || 0,
                    codeforcesContests: data.codeforcesContests || 0,
                    codechefStars: data.codechefStars || 0,
                    hackerrankBadges: data.hackerrankBadges || 0,
                    hackerrankCertificates: data.hackerrankCertificates || 0,
                    codingStatsUpdatedAt: data.codingStatsUpdatedAt || null,
                });

            }
        } catch (error) {
            console.error("Failed to fetch profile:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to load profile data",
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleSave = async () => {
        try {
            setIsSaving(true);
            const payload = {
                ...profile,
                year: parseInt(profile.year) || undefined,
                cgpa: parseFloat(profile.cgpa) || undefined,
                tenthPercent: parseFloat(profile.tenthPercent) || undefined,
                twelfthPercent: parseFloat(profile.twelfthPercent) || undefined,
            };

            const res = await api.put('/students/profile', payload);
            if (res.data.success) {
                toast({ title: "Profile Updated!", description: "Your profile has been saved successfully." });
                setIsEditing(false);
            }
        } catch (error) {
            console.error("Update failed:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to update profile" });
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveCodingUsernames = async () => {
        try {
            setIsRefreshingStats(true);
            const res = await api.put('/coding-stats/usernames', {
                leetcodeUsername: profile.leetcodeUsername,
                githubUsername: profile.githubUsername,
                codeforcesUsername: profile.codeforcesUsername,
                codechefUsername: profile.codechefUsername,
                hackerrankUsername: profile.hackerrankUsername,
            });
            if (res.data.success) {
                const d = res.data.data;
                setProfile(p => ({
                    ...p,
                    leetcodeSolved: d.leetcodeSolved || 0,
                    leetcodeEasy: d.leetcodeEasy || 0,
                    leetcodeMedium: d.leetcodeMedium || 0,
                    leetcodeHard: d.leetcodeHard || 0,
                    githubRepos: d.githubRepos || 0,
                    codeforcesRating: d.codeforcesRating || 0,
                    codeforcesContests: d.codeforcesContests || 0,
                    codechefStars: d.codechefStars || 0,
                    hackerrankBadges: d.hackerrankBadges || 0,
                    hackerrankCertificates: d.hackerrankCertificates || 0,
                    codingStatsUpdatedAt: d.codingStatsUpdatedAt || null,
                }));
                toast({ title: "Saved & Updated! ✅", description: "Coding stats fetched from LeetCode & GitHub." });
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Failed to save usernames" });
        } finally {
            setIsRefreshingStats(false);
        }
    };

    const handleRefreshStats = async () => {
        try {
            setIsRefreshingStats(true);
            const res = await api.post('/coding-stats/refresh');
            if (res.data.success) {
                const d = res.data.data;
                setProfile(p => ({
                    ...p,
                    leetcodeSolved: d.leetcodeSolved || 0,
                    leetcodeEasy: d.leetcodeEasy || 0,
                    leetcodeMedium: d.leetcodeMedium || 0,
                    leetcodeHard: d.leetcodeHard || 0,
                    githubRepos: d.githubRepos || 0,
                    codeforcesRating: d.codeforcesRating || 0,
                    codeforcesContests: d.codeforcesContests || 0,
                    codechefStars: d.codechefStars || 0,
                    hackerrankBadges: d.hackerrankBadges || 0,
                    hackerrankCertificates: d.hackerrankCertificates || 0,
                    codingStatsUpdatedAt: d.codingStatsUpdatedAt || null,
                }));
                toast({ title: "Stats Refreshed! 🔄", description: "Latest data fetched from LeetCode & GitHub." });
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Failed to refresh stats" });
        } finally {
            setIsRefreshingStats(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('resume', file);

        try {
            toast({ title: "Uploading...", description: "Please wait while we upload your resume." });
            const res = await api.post('/upload/resume', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setProfile(prev => ({ ...prev, resumeUrl: res.data.url }));

            toast({
                title: "Resume Uploaded",
                description: "Resume uploaded successfully. Click Save to apply changes.",
            });
        } catch (error) {
            console.error("Upload failed:", error);
            toast({
                variant: "destructive",
                title: "Upload Failed",
                description: "Could not upload resume. Please try again.",
            });
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        try {
            toast({ title: "Uploading...", description: "Please wait while we upload your photo." });
            const res = await api.post('/upload/image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setProfile(prev => ({ ...prev, avatar: res.data.url }));

            toast({
                title: "Photo Uploaded",
                description: "Click Save to apply changes.",
            });
        } catch (error) {
            console.error("Upload failed:", error);
            toast({
                variant: "destructive",
                title: "Upload Failed",
                description: "Could not upload photo. Please try again.",
            });
        }
    };

    const addSkill = () => {
        if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
            setProfile({ ...profile, skills: [...profile.skills, newSkill.trim()] });
            setNewSkill("");
        }
    };

    const removeSkill = (skill: string) => {
        setProfile({ ...profile, skills: profile.skills.filter((s) => s !== skill) });
    };

    const departments = [
        "CMPN", "IT", "EXTC", "ELEC", "MECH", "AIML", "Other"
    ];

    if (isLoading) {
        return (
            <>
                <div className="flex items-center justify-center h-[60vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </>
        );
    }

    return (
        <>
            <PageHeader
                title="My Profile"
                description="Manage your personal information and resume"
                action={
                    isEditing ? (
                        <div className="flex gap-2 w-full sm:w-auto">
                            <Button variant="outline" className="flex-1 sm:flex-initial" onClick={() => setIsEditing(false)} disabled={isSaving}>
                                Cancel
                            </Button>
                            <Button className="flex-1 sm:flex-initial" onClick={handleSave} disabled={isSaving}>
                                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                Save Changes
                            </Button>
                        </div>
                    ) : (
                        <Button className="w-full sm:w-auto" onClick={() => setIsEditing(true)}>Edit Profile</Button>
                    )
                }
            />

            <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
                {/* Left Column - Avatar & Quick Info */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-1 space-y-6"
                >
                    {/* Profile Card */}
                    <div className="bg-card border border-border rounded-2xl p-4 lg:p-6 text-center shadow-glow">
                        <div className="relative inline-block mb-4">
                            <Avatar className="w-24 h-24 lg:w-32 lg:h-32 mx-auto ring-4 ring-background shadow-xl">
                                <AvatarImage src={profile.avatar || user?.avatar} />
                                <AvatarFallback className="text-4xl bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                                    {profile.name?.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            {isEditing && (
                                <>
                                    <button
                                        onClick={() => avatarInputRef.current?.click()}
                                        className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:bg-primary/90 transition-transform hover:scale-110"
                                    >
                                        <Camera className="w-5 h-5" />
                                    </button>
                                    <input
                                        type="file"
                                        ref={avatarInputRef}
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleAvatarUpload}
                                    />
                                </>
                            )}
                        </div>
                        <h2 className="text-xl font-bold font-display">{profile.name}</h2>
                        <p className="text-muted-foreground mb-4">
                            {profile.department} • {profile.year}th Year
                        </p>


                        <div className="flex justify-center gap-3 mt-6">
                            {profile.githubUrl && (
                                <a
                                    href={profile.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                                >
                                    <Github className="w-5 h-5" />
                                </a>
                            )}
                            {profile.linkedinUrl && (
                                <a
                                    href={profile.linkedinUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                                >
                                    <Linkedin className="w-5 h-5" />
                                </a>
                            )}
                            {profile.portfolioUrl && (
                                <a
                                    href={profile.portfolioUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                                >
                                    <Globe className="w-5 h-5" />
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Resume */}
                    <div className="bg-card border border-border rounded-2xl p-4 lg:p-6 shadow-glow">
                        <h3 className="font-semibold font-display mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-primary" />
                            Resume
                        </h3>
                        {profile.resumeUrl ? (
                            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <FileText className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                                    <span className="text-sm truncate">Resume Uploaded</span>
                                </div>
                                <a
                                    href={profile.resumeUrl.startsWith('http')
                                        ? profile.resumeUrl
                                        : `${api.defaults.baseURL?.replace('/api', '') || ''}${profile.resumeUrl.startsWith('/') ? '' : '/'}${profile.resumeUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Button variant="ghost" size="sm">View</Button>
                                </a>
                            </div>
                        ) : (
                            <p className="text-muted-foreground text-sm">No resume uploaded</p>
                        )}
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept=".pdf,.doc,.docx"
                            onChange={handleFileUpload}
                        />
                        {isEditing && (
                            <Button
                                variant="outline"
                                className="w-full mt-3"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                Upload New Resume
                            </Button>
                        )}
                    </div>

                    {/* Academic Info */}
                    <div className="bg-card border border-border rounded-2xl p-4 lg:p-6 shadow-glow">
                        <h3 className="font-semibold font-display mb-4 flex items-center gap-2">
                            <GraduationCap className="w-5 h-5 text-primary" />
                            Academic Info
                        </h3>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">CGPA</span>
                                <span className="font-semibold text-secondary">{formatCgpa(profile.cgpa)}/10</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">10th Percentage</span>
                                <span className="font-semibold text-secondary">{profile.tenthPercent}%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">12th Percentage</span>
                                <span className="font-semibold text-secondary">{profile.twelfthPercent}%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Department</span>
                                <span className="font-medium">{profile.department}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Year</span>
                                <span className="font-medium">{profile.year}th Year</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Right Column - Detailed Info */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2 space-y-6"
                >
                    {/* Personal Info */}
                    <div className="bg-card border border-border rounded-2xl p-4 lg:p-6 shadow-glow">
                        <h3 className="font-semibold font-display mb-6 flex items-center gap-2">
                            <User className="w-5 h-5 text-primary" />
                            Personal Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                            <div className="space-y-2">
                                <Label>Full Name</Label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        value={profile.name}
                                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                        disabled={true} // Name comes from User table, usually not editable here
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        value={profile.email}
                                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                        disabled={true} // Email non-editable
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Phone</Label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        value={profile.phone}
                                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                        disabled={!isEditing}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>College</Label>
                                <div className="relative">
                                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        value={profile.college}
                                        disabled={true}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Department</Label>
                                <Select
                                    value={profile.department}
                                    onValueChange={(value) => setProfile({ ...profile, department: value })}
                                    disabled={!isEditing}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Department" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departments.map((dept) => (
                                            <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>CGPA</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="10"
                                    value={profile.cgpa}
                                    onChange={(e) => setProfile({ ...profile, cgpa: e.target.value })}
                                    disabled={!isEditing}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Year</Label>
                                <Input
                                    type="number"
                                    min="1"
                                    max="5"
                                    value={profile.year}
                                    onChange={(e) => setProfile({ ...profile, year: e.target.value })}
                                    disabled={!isEditing}
                                />
                            </div>
                        </div>
                    </div>

                    {/* About */}
                    <div className="bg-card border border-border rounded-2xl p-4 lg:p-6 shadow-glow">
                        <h3 className="font-semibold font-display mb-4">About Me</h3>
                        <Textarea
                            value={profile.about}
                            onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                            disabled={!isEditing}
                            rows={4}
                            placeholder="Write a brief introduction about yourself..."
                        />
                    </div>

                    {/* Skills */}
                    <div className="bg-card border border-border rounded-2xl p-4 lg:p-6 shadow-glow">
                        <h3 className="font-semibold font-display mb-4">Skills</h3>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {profile.skills.map((skill) => (
                                <span
                                    key={skill}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm"
                                >
                                    {skill}
                                    {isEditing && (
                                        <button
                                            onClick={() => removeSkill(skill)}
                                            className="ml-1 hover:text-destructive"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </span>
                            ))}
                        </div>
                        {isEditing && (
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Add a skill..."
                                    value={newSkill}
                                    onChange={(e) => setNewSkill(e.target.value)}
                                    onKeyPress={(e) => e.key === "Enter" && addSkill()}
                                />
                                <Button onClick={addSkill}>
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Coding Profiles — LeetCode + GitHub */}
                    <div className="bg-card border border-border rounded-2xl p-4 lg:p-6 shadow-glow">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                            <h3 className="font-semibold font-display flex items-center gap-2">
                                <Code2 className="w-5 h-5 text-orange-500" />
                                Coding Profiles
                            </h3>
                            {(profile.leetcodeUsername || profile.githubUsername) && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleRefreshStats}
                                    disabled={isRefreshingStats}
                                >
                                    {isRefreshingStats ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                                    <span className="ml-1.5">Refresh</span>
                                </Button>
                            )}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4 mb-5">
                            <div className="space-y-1.5">
                                <Label className="flex items-center gap-1.5">
                                    <Code2 className="w-3.5 h-3.5 text-orange-500" /> LeetCode Username
                                </Label>
                                <Input
                                    value={profile.leetcodeUsername}
                                    onChange={e => setProfile({ ...profile, leetcodeUsername: e.target.value })}
                                    disabled={isRefreshingStats}
                                    placeholder="e.g. john_doe"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="flex items-center gap-1.5">
                                    <Github className="w-3.5 h-3.5" /> GitHub Username
                                </Label>
                                <Input
                                    value={profile.githubUsername}
                                    onChange={e => setProfile({ ...profile, githubUsername: e.target.value })}
                                    disabled={isRefreshingStats}
                                    placeholder="e.g. johndoe"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="flex items-center gap-1.5">
                                    <Code2 className="w-3.5 h-3.5 text-blue-500" /> CodeForces Username
                                </Label>
                                <Input
                                    value={profile.codeforcesUsername}
                                    onChange={e => setProfile({ ...profile, codeforcesUsername: e.target.value })}
                                    disabled={isRefreshingStats}
                                    placeholder="e.g. tourist"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="flex items-center gap-1.5">
                                    <Code2 className="w-3.5 h-3.5 text-yellow-600" /> CodeChef Username
                                </Label>
                                <Input
                                    value={profile.codechefUsername}
                                    onChange={e => setProfile({ ...profile, codechefUsername: e.target.value })}
                                    disabled={isRefreshingStats}
                                    placeholder="e.g. chef_john"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="flex items-center gap-1.5">
                                    <Code2 className="w-3.5 h-3.5 text-green-600" /> HackerRank Username
                                </Label>
                                <Input
                                    value={profile.hackerrankUsername}
                                    onChange={e => setProfile({ ...profile, hackerrankUsername: e.target.value })}
                                    disabled={isRefreshingStats}
                                    placeholder="e.g. hr_john"
                                />
                            </div>
                        </div>

                        <Button
                            onClick={handleSaveCodingUsernames}
                            disabled={isRefreshingStats}
                            className="mb-5 w-full sm:w-auto bg-primary hover:bg-primary/90 text-sm"
                        >
                            {isRefreshingStats ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                            Sync All Profiles (Total Score: 100)
                        </Button>

                        {/* Stats Display */}
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div className={`rounded-xl border p-4 ${profile.leetcodeUsername ? 'bg-orange-500/5 border-orange-500/20' : 'bg-muted/50 border-border'}`}>
                                <p className="text-xs font-semibold text-orange-600 mb-2 flex items-center gap-1.5">
                                    <Code2 className="w-4 h-4" /> LeetCode
                                    {profile.leetcodeUsername && <span className="text-muted-foreground font-normal">@{profile.leetcodeUsername}</span>}
                                </p>
                                {profile.leetcodeUsername && profile.leetcodeSolved > 0 ? (
                                    <>
                                        <p className="text-3xl font-bold text-orange-600">{profile.leetcodeSolved}</p>
                                        <p className="text-xs text-muted-foreground">problems solved</p>
                                        <div className="flex gap-3 mt-2 text-xs">
                                            <span className="text-green-600 font-medium">{profile.leetcodeEasy} Easy</span>
                                            <span className="text-yellow-600 font-medium">{profile.leetcodeMedium} Medium</span>
                                            <span className="text-red-600 font-medium">{profile.leetcodeHard} Hard</span>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-sm text-muted-foreground">{profile.leetcodeUsername ? 'No data yet — click Fetch' : 'Add username to track'}</p>
                                )}
                            </div>
                            <div className={`rounded-xl border p-4 ${profile.githubUsername ? 'bg-foreground/5 border-border' : 'bg-muted/50 border-border'}`}>
                                <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                                    <Github className="w-4 h-4" /> GitHub
                                    {profile.githubUsername && <span className="text-muted-foreground font-normal">@{profile.githubUsername}</span>}
                                </p>
                                {profile.githubUsername && profile.githubRepos > 0 ? (
                                    <>
                                        <p className="text-3xl font-bold">{profile.githubRepos}</p>
                                        <p className="text-xs text-muted-foreground">public repositories</p>
                                    </>
                                ) : (
                                    <p className="text-sm text-muted-foreground">{profile.githubUsername ? 'No data yet — click Fetch' : 'Add username to track'}</p>
                                )}
                            </div>

                            <div className={`rounded-xl border p-4 ${profile.codeforcesUsername ? 'bg-blue-500/5 border-blue-500/20' : 'bg-muted/50 border-border'}`}>
                                <p className="text-xs font-semibold text-blue-600 mb-2 flex items-center gap-1.5">
                                    <Code2 className="w-4 h-4" /> CodeForces
                                    {profile.codeforcesUsername && <span className="text-muted-foreground font-normal">@{profile.codeforcesUsername}</span>}
                                </p>
                                {profile.codeforcesUsername ? (
                                    <>
                                        <p className="text-3xl font-bold text-blue-600">{profile.codeforcesRating}</p>
                                        <p className="text-xs text-muted-foreground">rating ({profile.codeforcesContests} contests)</p>
                                    </>
                                ) : (
                                    <p className="text-sm text-muted-foreground">Add username to track</p>
                                )}
                            </div>

                            <div className={`rounded-xl border p-4 ${profile.codechefUsername ? 'bg-yellow-500/5 border-yellow-500/20' : 'bg-muted/50 border-border'}`}>
                                <p className="text-xs font-semibold text-yellow-600 mb-2 flex items-center gap-1.5">
                                    <Trophy className="w-4 h-4" /> CodeChef
                                    {profile.codechefUsername && <span className="text-muted-foreground font-normal">@{profile.codechefUsername}</span>}
                                </p>
                                {profile.codechefUsername ? (
                                    <>
                                        <p className="text-3xl font-bold text-yellow-600">{profile.codechefStars} ★</p>
                                        <p className="text-xs text-muted-foreground">stars rating</p>
                                    </>
                                ) : (
                                    <p className="text-sm text-muted-foreground">Add username to track</p>
                                )}
                            </div>

                            <div className={`rounded-xl border p-4 ${profile.hackerrankUsername ? 'bg-green-500/5 border-green-500/20' : 'bg-muted/50 border-border'}`}>
                                <p className="text-xs font-semibold text-green-600 mb-2 flex items-center gap-1.5">
                                    <CheckCircle className="w-4 h-4" /> HackerRank
                                    {profile.hackerrankUsername && <span className="text-muted-foreground font-normal">@{profile.hackerrankUsername}</span>}
                                </p>
                                {profile.hackerrankUsername ? (
                                    <>
                                        <p className="text-3xl font-bold text-green-600">{profile.hackerrankBadges}</p>
                                        <p className="text-xs text-muted-foreground">{profile.hackerrankBadges} badges · {profile.hackerrankCertificates} certs</p>
                                    </>
                                ) : (
                                    <p className="text-sm text-muted-foreground">Add username to track</p>
                                )}
                            </div>
                        </div>
                        {profile.codingStatsUpdatedAt && (
                            <p className="text-xs text-muted-foreground mt-3 text-right">
                                Last updated: {new Date(profile.codingStatsUpdatedAt).toLocaleDateString('en-IN')}
                            </p>
                        )}
                    </div>

                    {/* Social Links */}
                    <div className="bg-card border border-border rounded-2xl p-4 lg:p-6 shadow-glow">
                        <h3 className="font-semibold font-display mb-6">Social Links</h3>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>GitHub</Label>
                                <div className="relative">
                                    <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        value={profile.githubUrl}
                                        onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
                                        disabled={!isEditing}
                                        className="pl-10"
                                        placeholder="https://github.com/username"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>LinkedIn</Label>
                                <div className="relative">
                                    <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        value={profile.linkedinUrl}
                                        onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                                        disabled={!isEditing}
                                        className="pl-10"
                                        placeholder="https://linkedin.com/in/username"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Portfolio</Label>
                                <div className="relative">
                                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        value={profile.portfolioUrl}
                                        onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })}
                                        disabled={!isEditing}
                                        className="pl-10"
                                        placeholder="https://yourportfolio.com"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </>
    );
};

export default StudentProfile;
