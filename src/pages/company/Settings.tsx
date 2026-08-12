import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, Upload, Save, Palette, Key, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const CompanySettings: React.FC = () => {
    const { user, checkAuth } = useAuth();
    const { toast } = useToast();

    // Forms State
    const [profile, setProfile] = useState<any>({});
    const [notifications, setNotifications] = useState<any>({});
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });

    // Loaders
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [uploadingCover, setUploadingCover] = useState(false);
    const [saving, setSaving] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/auth/me');
            if (res.data.success) {
                const fetchedUser = res.data.data;
                const companyModel = fetchedUser.profile || {};

                setProfile({
                    companyName: companyModel.companyName || fetchedUser.name || '',
                    industry: companyModel.industry || '',
                    website: companyModel.website || '',
                    size: companyModel.employeeCount || '',
                    description: companyModel.description || '',
                    headquarters: companyModel.headquarters || '',
                    hrName: companyModel.hrName || '',
                    hrDesignation: companyModel.hrDesignation || '',
                    hrEmail: companyModel.hrEmail || fetchedUser.email || '',
                    hrPhone: companyModel.hrPhone || '',
                    logo: companyModel.logoUrl || fetchedUser.avatar || '',
                    coverImage: companyModel.coverImageUrl || '',
                    primaryColor: companyModel.primaryColor || '#6366f1',
                    linkedin: companyModel.linkedinUrl || '',
                    youtubeVideo: companyModel.youtubeUrl || '',
                });

                setNotifications(companyModel.notificationPreferences || {
                    application_alerts: true,
                    interview_reminders: true,
                    college_responses: true,
                    weekly_summary: true,
                    platform_updates: true
                });
            }
        } catch (error) {
            console.error("Failed to fetch profile", error);
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];

        const formData = new FormData();
        formData.append('image', file);

        setUploadingLogo(true);
        try {
            const res = await api.post('/upload/image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            // Robustly handle both {success, data: {url}} AND {url} (though standardized now)
            const imageUrl = res.data.success ? res.data.data.url : res.data.url;
            
            if (imageUrl) {
                setProfile({ ...profile, logo: imageUrl });
                toast({ title: "Logo uploaded", description: "Click save changes to keep it." });
            } else {
                throw new Error("No URL returned from server");
            }
        } catch (error) {
            console.error("Upload error:", error);
            toast({ title: "Upload failed", description: "Could not upload image.", variant: "destructive" });
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];

        const formData = new FormData();
        formData.append('image', file);

        setUploadingCover(true);
        try {
            const res = await api.post('/upload/image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            const imageUrl = res.data.success ? res.data.data.url : res.data.url;

            if (imageUrl) {
                setProfile({ ...profile, coverImage: imageUrl });
                toast({ title: "Cover uploaded", description: "Click save changes to keep it." });
            } else {
                throw new Error("No URL returned from server");
            }
        } catch (error) {
            console.error("Upload error:", error);
            toast({ title: "Upload failed", description: "Could not upload image.", variant: "destructive" });
        } finally {
            setUploadingCover(false);
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            // Include notifications implicitly
            const payload = { ...profile, notifications };
            await api.put('/company/profile', payload);
            toast({ title: "Success", description: "Company profile updated successfully." });
            checkAuth(); // refresh user context
        } catch (error) {
            toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
        } finally {
            setSaving(false);
        }
    };

    const handleUpdatePassword = async () => {
        if (!passwordData.currentPassword || !passwordData.newPassword) {
            return toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
        }
        if (passwordData.newPassword !== passwordData.confirmNewPassword) {
            return toast({ title: "Error", description: "New passwords do not match", variant: "destructive" });
        }

        setSavingPassword(true);
        try {
            const res = await api.put('/auth/change-password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            if (res.data.success) {
                toast({ title: "Success", description: "Password updated successfully" });
                setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
            }
        } catch (error: any) {
            toast({ title: "Error", description: error.response?.data?.message || "Failed to update password", variant: "destructive" });
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <>
            <div className="space-y-6">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-600 to-slate-600 bg-clip-text text-transparent">Settings</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your company profile and preferences</p>
                </motion.div>

                <Tabs defaultValue="profile" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl shadow">
                        <TabsTrigger value="profile">Company Profile</TabsTrigger>
                        <TabsTrigger value="branding">Branding</TabsTrigger>
                        <TabsTrigger value="notifications">Notifications</TabsTrigger>
                        <TabsTrigger value="security">Security</TabsTrigger>
                    </TabsList>

                    {/* Profile Tab */}
                    <TabsContent value="profile" className="space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>Company Information</CardTitle>
                                <CardDescription>Update your details visible to candidates</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-center gap-6">
                                    <div className="w-24 h-24 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
                                        {profile.logo ? (
                                            <img src={profile.logo} alt="Logo" className="w-full h-full object-cover" />
                                        ) : (
                                            <Building2 className="w-10 h-10 text-gray-400" />
                                        )}
                                    </div>
                                    <div>
                                        <input type="file" id="logo-upload" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                                        <Label htmlFor="logo-upload" className="cursor-pointer">
                                            <div className="flex items-center gap-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 rounded-md font-medium text-sm w-fit">
                                                {uploadingLogo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                                Upload Logo
                                            </div>
                                        </Label>
                                        <p className="text-xs text-gray-500 mt-2">PNG, JPG up to 2MB</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>Company Name</Label>
                                        <Input value={profile.companyName || ''} onChange={e => setProfile({ ...profile, companyName: e.target.value })} placeholder="Enter company name" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Industry</Label>
                                        <Input value={profile.industry || ''} onChange={e => setProfile({ ...profile, industry: e.target.value })} placeholder="Software, Finance, etc." />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Website</Label>
                                        <Input value={profile.website || ''} onChange={e => setProfile({ ...profile, website: e.target.value })} placeholder="https://example.com" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Company Size</Label>
                                        <Input value={profile.size || ''} onChange={e => setProfile({ ...profile, size: e.target.value })} placeholder="e.g. 50-100 employees" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>About Company</Label>
                                    <Textarea value={profile.description || ''} onChange={e => setProfile({ ...profile, description: e.target.value })} placeholder="Describe your company..." rows={4} />
                                </div>

                                <div className="space-y-2">
                                    <Label>Headquarters</Label>
                                    <Input value={profile.headquarters || ''} onChange={e => setProfile({ ...profile, headquarters: e.target.value })} placeholder="City, Country" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>HR Contact</CardTitle>
                                <CardDescription>Primary contact for campus recruitment</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>HR Name</Label>
                                        <Input value={profile.hrName || ''} onChange={e => setProfile({ ...profile, hrName: e.target.value })} placeholder="HR Manager Name" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Designation</Label>
                                        <Input value={profile.hrDesignation || ''} onChange={e => setProfile({ ...profile, hrDesignation: e.target.value })} placeholder="e.g. Talent Acquisition Lead" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Email</Label>
                                        <Input type="email" value={profile.hrEmail || ''} disabled className="bg-muted" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Phone</Label>
                                        <Input value={profile.hrPhone || ''} onChange={e => setProfile({ ...profile, hrPhone: e.target.value })} placeholder="+91 1234567890" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="flex justify-end">
                            <Button onClick={handleSaveProfile} disabled={saving} className="bg-gradient-to-r from-blue-500 to-purple-500 text-white gap-2">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
                            </Button>
                        </div>
                    </TabsContent>

                    {/* Branding Tab */}
                    <TabsContent value="branding" className="space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Palette className="w-5 h-5" /> Company Branding</CardTitle>
                                <CardDescription>Customize how your company appears</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <Label>Cover Image</Label>
                                    <div className="h-40 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed relative overflow-hidden group">
                                        {profile.coverImage ? (
                                            <img src={profile.coverImage} alt="Cover" className="h-full w-full object-cover" />
                                        ) : null}
                                        <div className={`absolute inset-0 flex items-center justify-center ${profile.coverImage ? 'opacity-0 group-hover:opacity-100 bg-black/50 transition-opacity' : ''}`}>
                                            <input type="file" id="cover-upload" accept="image/*" className="hidden" onChange={handleCoverUpload} />
                                            <Label htmlFor="cover-upload" className="cursor-pointer">
                                                <div className="flex items-center gap-2 border border-input bg-background/80 hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 rounded-md font-medium text-sm">
                                                    {uploadingCover ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload Cover
                                                </div>
                                            </Label>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>Primary Color</Label>
                                        <div className="flex gap-2">
                                            <Input type="color" value={profile.primaryColor || "#6366f1"} onChange={e => setProfile({ ...profile, primaryColor: e.target.value })} className="w-16 h-10" />
                                            <Input value={profile.primaryColor || "#6366f1"} onChange={e => setProfile({ ...profile, primaryColor: e.target.value })} className="flex-1" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>LinkedIn URL</Label>
                                        <Input value={profile.linkedin || ''} onChange={e => setProfile({ ...profile, linkedin: e.target.value })} placeholder="https://linkedin.com/company/..." />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>Company Video (YouTube URL)</Label>
                                    <Input value={profile.youtubeVideo || ''} onChange={e => setProfile({ ...profile, youtubeVideo: e.target.value })} placeholder="https://youtube.com/watch?v=..." />
                                </div>
                            </CardContent>
                        </Card>

                        <div className="flex justify-end">
                            <Button onClick={handleSaveProfile} disabled={saving} className="bg-gradient-to-r from-blue-500 to-purple-500 text-white gap-2">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Branding
                            </Button>
                        </div>
                    </TabsContent>

                    {/* Notifications Tab */}
                    <TabsContent value="notifications" className="space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>Notification Preferences</CardTitle>
                                <CardDescription>Choose what notifications you receive</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {[
                                    { title: 'New Applications', desc: 'When candidates apply to your drives', key: 'application_alerts' },
                                    { title: 'Interview Reminders', desc: '1 hour before scheduled interviews', key: 'interview_reminders' },
                                    { title: 'College Responses', desc: 'When colleges respond to your requests', key: 'college_responses' },
                                    { title: 'Weekly Summary', desc: 'Weekly report of recruitment activities', key: 'weekly_summary' },
                                    { title: 'Platform Updates', desc: 'New features and improvements', key: 'platform_updates' },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                        <div>
                                            <p className="font-medium">{item.title}</p>
                                            <p className="text-sm text-gray-500">{item.desc}</p>
                                        </div>
                                        <Switch
                                            checked={notifications[item.key] ?? true}
                                            onCheckedChange={(val) => setNotifications({ ...notifications, [item.key]: val })}
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <div className="flex justify-end">
                            <Button onClick={handleSaveProfile} disabled={saving} className="bg-gradient-to-r from-blue-500 to-purple-500 text-white gap-2">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Preferences
                            </Button>
                        </div>
                    </TabsContent>

                    {/* Security Tab */}
                    <TabsContent value="security">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>Security Settings</CardTitle>
                                <CardDescription>Manage your account security</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <Label>Current Password</Label>
                                    <Input type="password" value={passwordData.currentPassword} onChange={e => setPasswordData({ ...passwordData, currentPassword: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <Label>New Password</Label>
                                    <Input type="password" value={passwordData.newPassword} onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Confirm New Password</Label>
                                    <Input type="password" value={passwordData.confirmNewPassword} onChange={e => setPasswordData({ ...passwordData, confirmNewPassword: e.target.value })} />
                                </div>
                                <Button onClick={handleUpdatePassword} disabled={savingPassword} className="gap-2">
                                    {savingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />} Update Password
                                </Button>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
};

export default CompanySettings;
