import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
    User,
    Mail,
    Phone,
    GraduationCap,
    Building2,
    Linkedin,
    MapPin,
    Camera,
    Save,
    Loader2,
    Briefcase,
    Calendar,
    Globe
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import api from "@/lib/api";

const AlumniProfile = () => {
    const { user } = useAuth();
    const avatarInputRef = useRef<HTMLInputElement>(null);

    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

    const [profile, setProfile] = useState<any>({
        name: "",
        email: "",
        phone: "",
        company: "",
        designation: "",
        currentCity: "",
        batchYear: "",
        bio: "",
        linkedinUrl: "",
        department: "",
        avatar: ""
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setIsLoading(true);
            const res = await api.get('/alumni/profile');
            if (res.data.success) {
                const data = res.data.data;
                setProfile({
                    name: data.user.name || "",
                    email: data.user.email || "",
                    phone: data.user.phone || "",
                    company: data.company || "",
                    designation: data.designation || "",
                    currentCity: data.currentCity || "",
                    batchYear: data.batchYear || "",
                    bio: data.bio || "",
                    linkedinUrl: data.linkedinUrl || "",
                    department: data.department || "",
                    avatar: data.user.avatar || ""
                });
            }
        } catch (error) {
            console.error("Failed to fetch alumni profile:", error);
            toast.error("Failed to load profile data");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setIsSaving(true);
            const res = await api.put('/alumni/profile', profile);
            if (res.data.success) {
                toast.success("Profile updated successfully!");
                setIsEditing(false);
                setProfile((prev: any) => ({
                    ...prev,
                    ...res.data.data,
                    name: res.data.data.user?.name || prev.name,
                    phone: res.data.data.user?.phone || prev.phone,
                    avatar: res.data.data.user?.avatar || prev.avatar
                }));
            }
        } catch (error) {
            console.error("Update failed:", error);
            toast.error("Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        setIsUploadingAvatar(true);
        try {
            const res: any = await api.post('/upload/image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            await api.put('/alumni/profile', { avatar: res.data.url });
            setProfile((prev: any) => ({ ...prev, avatar: res.data.url }));
            toast.success("Profile picture updated!");
        } catch (error) {
            console.error("Upload failed:", error);
            toast.error("Failed to upload photo");
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <>
            <PageHeader
                title="My Profile"
                description="Manage your professional information and bio"
                action={
                    isEditing ? (
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isSaving}>
                                Cancel
                            </Button>
                            <Button onClick={handleSave} disabled={isSaving}>
                                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                Save Changes
                            </Button>
                        </div>
                    ) : (
                        <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                    )
                }
            />

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left Column - Avatar & Core Info */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-1 space-y-6"
                >
                    <Card className="border-0 shadow-xl bg-gradient-to-br from-card to-muted/30 overflow-hidden">
                        <CardContent className="p-8 text-center">
                            <div className="relative inline-block mb-6">
                                <Avatar className="w-32 h-32 mx-auto ring-4 ring-background shadow-2xl">
                                    <AvatarImage src={profile.avatar || user?.avatar} />
                                    <AvatarFallback className="text-4xl bg-gradient-to-br from-primary to-secondary text-primary-foreground font-bold">
                                        {profile.name?.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                                {isEditing && (
                                    <>
                                        <button
                                            onClick={() => avatarInputRef.current?.click()}
                                            disabled={isUploadingAvatar}
                                            className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:bg-primary/90 transition-all hover:scale-110 disabled:opacity-50"
                                        >
                                            {isUploadingAvatar ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}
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
                            <h2 className="text-2xl font-bold font-display text-foreground">{profile.name}</h2>
                            <p className="text-primary font-medium mt-1">{profile.designation || "Alumni"}</p>
                            <p className="text-muted-foreground text-sm uppercase tracking-wide mt-1">{profile.company || "Company not set"}</p>

                            <div className="flex flex-wrap justify-center gap-2 mt-6">
                                <Badge variant="secondary" className="px-3 py-1">Batch {profile.batchYear}</Badge>
                                {profile.department && <Badge variant="outline" className="px-3 py-1">{profile.department}</Badge>}
                            </div>

                            {profile.linkedinUrl && (
                                <div className="mt-6 pt-6 border-t border-border/50">
                                    <a
                                        href={profile.linkedinUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                                    >
                                        <Linkedin className="w-5 h-5" />
                                        LinkedIn Profile
                                    </a>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Quick Stats/Info */}
                    <Card className="border-0 shadow-lg">
                        <CardContent className="p-6 space-y-4">
                            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-2">Location & Network</h3>
                            <div className="flex items-center gap-3 text-sm">
                                <MapPin className="w-4 h-4 text-primary" />
                                <span className="font-medium">{profile.currentCity || "City not set"}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <GraduationCap className="w-4 h-4 text-primary" />
                                <span className="font-medium">CCI Alumni Network Member</span>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Right Column - Detailed Form */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2 space-y-6"
                >
                    <Card className="border-0 shadow-xl">
                        <CardContent className="p-8">
                            <h3 className="text-xl font-bold font-display mb-8 flex items-center gap-2">
                                <User className="w-5 h-5 text-primary" />
                                Professional Profile
                            </h3>

                            <div className="grid md:grid-cols-2 gap-8 mb-8">
                                <div className="space-y-3">
                                    <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Full Name</Label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            value={profile.name}
                                            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                            disabled={!isEditing}
                                            className="pl-10 h-12 bg-muted/20 border-border/50 focus:bg-background transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Official Email</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            value={profile.email}
                                            disabled={true}
                                            className="pl-10 h-12 bg-muted/40 border-border/50 opacity-70 cursor-not-allowed"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Contact Phone</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            value={profile.phone}
                                            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                            disabled={!isEditing}
                                            className="pl-10 h-12 bg-muted/20 border-border/50 focus:bg-background transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">LinkedIn Profile URL</Label>
                                    <div className="relative">
                                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            value={profile.linkedinUrl}
                                            onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                                            disabled={!isEditing}
                                            placeholder="https://linkedin.com/in/..."
                                            className="pl-10 h-12 bg-muted/20 border-border/50 focus:bg-background transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            <h3 className="text-xl font-bold font-display my-8 pt-8 border-t border-border/50 flex items-center gap-2">
                                <Briefcase className="w-5 h-5 text-primary" />
                                Career & Background
                            </h3>

                            <div className="grid md:grid-cols-2 gap-8 mb-8">
                                <div className="space-y-3">
                                    <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Current Company</Label>
                                    <div className="relative">
                                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            value={profile.company}
                                            onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                                            disabled={!isEditing}
                                            placeholder="Where do you work now?"
                                            className="pl-10 h-12 bg-muted/20 border-border/50 focus:bg-background transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Job Designation</Label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            value={profile.designation}
                                            onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                                            disabled={!isEditing}
                                            placeholder="e.g. Senior Software Engineer"
                                            className="pl-10 h-12 bg-muted/20 border-border/50 focus:bg-background transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Current City</Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            value={profile.currentCity}
                                            onChange={(e) => setProfile({ ...profile, currentCity: e.target.value })}
                                            disabled={!isEditing}
                                            className="pl-10 h-12 bg-muted/20 border-border/50 focus:bg-background transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Graduation Batch</Label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            value={profile.batchYear}
                                            onChange={(e) => setProfile({ ...profile, batchYear: e.target.value })}
                                            disabled={!isEditing}
                                            className="pl-10 h-12 bg-muted/20 border-border/50 focus:bg-background transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">About Me / Bio</Label>
                                <Textarea
                                    value={profile.bio}
                                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                    disabled={!isEditing}
                                    rows={5}
                                    placeholder="Share your journey with students and fellow alumni..."
                                    className="bg-muted/20 border-border/50 focus:bg-background transition-all resize-none p-4"
                                />
                                <p className="text-[11px] text-muted-foreground mt-2 italic">
                                    * Tip: Sharing your mentorship experience can help current students reach out to you.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </>
    );
};

export default AlumniProfile;
