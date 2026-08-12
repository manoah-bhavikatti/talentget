import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Save,
    User,
    Building2,
    Mail,
    Phone,
    Globe,
    Lock,
    Bell,
    Shield,
    LogOut,
    Upload,
    Users,
    Key,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

import api from "@/lib/api";

const CollegeSettings: React.FC = () => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [profile, setProfile] = useState({
        collegeName: '',
        address: '',
        website: '',
        contactEmail: '',
        contactPhone: '',
        tpoName: '',
        tpoEmail: '',
        tpoPhone: '',
        logo: '',
        collegeCode: '',
        university: '',
        city: '',
        state: '',
        pincode: '',
        tpoDesignation: '',
        allowedDomains: [] as string[],
    });

    const [notifications, setNotifications] = useState({
        newCompanyRegistration: true,
        studentApplications: true,
        driveCompletion: true,
        weeklyReports: false,
        systemUpdates: true,
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
    });

    const [uploadingLogo, setUploadingLogo] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                // Fetch profile
                // api.get('/college/profile').then(res => setProfile(res.data.data));
                const res = await api.get('/auth/me');
                if (res.data.success) {
                    const user = res.data.data;
                    const collegeModel = user.profile;

                    if (collegeModel) {
                        setProfile(prev => ({
                            ...prev,
                            collegeName: collegeModel.collegeName || '',
                            address: collegeModel.address || '',
                            website: collegeModel.website || '',
                            collegeCode: collegeModel.collegeCode || '',
                            university: collegeModel.university || '',
                            city: collegeModel.city || '',
                            state: collegeModel.state || '',
                            pincode: collegeModel.pincode || '',
                            logo: collegeModel.logoUrl || '',
                            tpoName: collegeModel.tpoName || user.name || '',
                            tpoEmail: collegeModel.tpoEmail || user.email || '',
                            tpoPhone: collegeModel.tpoPhone || user.phone || '',
                            tpoDesignation: collegeModel.tpoDesignation || '',
                            allowedDomains: collegeModel.allowedDomains || [],
                        }));
                    }
                }
            } catch (error) {
                console.error("Failed to fetch profile", error);
                toast({
                    title: "Error",
                    description: "Failed to load profile data.",
                    variant: "destructive",
                });
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProfile(prev => ({ ...prev, [name]: value }));
    };

    const handleNotificationChange = (key: keyof typeof notifications, checked: boolean) => {
        setNotifications(prev => ({ ...prev, [key]: checked }));
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            const res = await api.put('/college/profile', {
                ...profile,
                allowedDomains: Array.isArray(profile.allowedDomains) ? profile.allowedDomains : (typeof (profile.allowedDomains as any) === 'string' ? (profile.allowedDomains as any).split(',').map((s: string) => s.trim()).filter(Boolean) : [])
            });
            if (res.data.success) {
                toast({
                    title: "Profile Updated",
                    description: "Your college profile has been successfully updated.",
                });
            } else {
                toast({
                    title: "Error",
                    description: res.data.message || "Failed to save profile.",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Failed to save profile", error);
            toast({
                title: "Error",
                description: "Failed to save profile data.",
                variant: "destructive",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleSaveNotifications = async () => {
        setSaving(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
            toast({
                title: "Notifications Updated",
                description: "Your notification preferences have been saved.",
            });
        } catch (error) {
            console.error("Failed to save notifications", error);
            toast({
                title: "Error",
                description: "Failed to save notification preferences.",
                variant: "destructive",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingLogo(true);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await api.post('/upload/image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (res.data.url) {
                setProfile(prev => ({ ...prev, logo: res.data.url }));
                toast({
                    title: "Success",
                    description: "Logo uploaded. Don't forget to save changes.",
                });
            }
        } catch (error: any) {
            console.error('Logo upload failed', error);
            toast({
                title: "Error",
                description: error.response?.data?.error || "Failed to upload logo",
                variant: "destructive"
            });
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleUpdatePassword = async () => {
        if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmNewPassword) {
            return toast({ title: "Error", description: "Please fill all password fields", variant: "destructive" });
        }
        if (passwordData.newPassword !== passwordData.confirmNewPassword) {
            return toast({ title: "Error", description: "New passwords do not match", variant: "destructive" });
        }

        setSaving(true);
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
            console.error('Password update failed', error);
            toast({
                title: "Error",
                description: error.response?.data?.message || "Failed to update password",
                variant: "destructive"
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-gray-500">Loading settings...</p>
            </div>
        );
    }

    return (
        <>
            <div className="space-y-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-600 to-slate-600 bg-clip-text text-transparent">
                        Settings
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Manage your college profile and preferences
                    </p>
                </motion.div>

                <Tabs defaultValue="profile" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl shadow">
                        <TabsTrigger value="profile">Profile</TabsTrigger>
                        <TabsTrigger value="notifications">Notifications</TabsTrigger>
                        <TabsTrigger value="team">Team</TabsTrigger>
                        <TabsTrigger value="security">Security</TabsTrigger>
                    </TabsList>

                    {/* Profile Tab */}
                    <TabsContent value="profile" className="space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>College Information</CardTitle>
                                <CardDescription>Update your college details</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-center gap-6">
                                    <div className="w-24 h-24 rounded-xl bg-gray-100 flex items-center justify-center">
                                        {profile.logo ? (
                                            <img src={profile.logo} alt="Logo" className="w-full h-full object-cover rounded-xl" />
                                        ) : (
                                            <Building2 className="w-10 h-10 text-gray-400" />
                                        )}
                                    </div>
                                    <div>
                                        <div className="relative">
                                            <Button variant="outline" className="gap-2" disabled={uploadingLogo}>
                                                <Upload className="w-4 h-4" /> {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                                            </Button>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleLogoUpload}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                                disabled={uploadingLogo}
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2">PNG, JPG up to 2MB</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>College Name</Label>
                                        <Input name="collegeName" value={profile.collegeName} onChange={handleProfileChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>College Code</Label>
                                        <Input name="collegeCode" value={profile.collegeCode} onChange={handleProfileChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>University</Label>
                                        <Input name="university" value={profile.university} onChange={handleProfileChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Website</Label>
                                        <Input name="website" value={profile.website} onChange={handleProfileChange} />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>Address</Label>
                                    <Textarea name="address" value={profile.address} onChange={handleProfileChange} />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <Label>City</Label>
                                        <Input name="city" value={profile.city} onChange={handleProfileChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>State</Label>
                                        <Input name="state" value={profile.state} onChange={handleProfileChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Pincode</Label>
                                        <Input name="pincode" value={profile.pincode} onChange={handleProfileChange} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>Placement Cell Contact</CardTitle>
                                <CardDescription>TPO and placement cell details</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>TPO Name</Label>
                                        <Input name="tpoName" value={profile.tpoName} onChange={handleProfileChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Designation</Label>
                                        <Input name="tpoDesignation" value={profile.tpoDesignation} onChange={handleProfileChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Email</Label>
                                        <Input type="email" name="tpoEmail" value={profile.tpoEmail} onChange={handleProfileChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Phone</Label>
                                        <Input name="tpoPhone" value={profile.tpoPhone} onChange={handleProfileChange} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>Student Verification Settings</CardTitle>
                                <CardDescription>Restrict which students can join your college</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <Label>Allowed Email Domains</Label>
                                    <div className="relative">
                                        <Globe className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                        <Textarea 
                                            name="allowedDomains" 
                                            placeholder="Enter domains separated by commas (e.g. sfit.ac.in, student.sfit.ac.in)" 
                                            className="pl-10 min-h-[100px]"
                                            value={Array.isArray(profile.allowedDomains) ? profile.allowedDomains.join(', ') : profile.allowedDomains} 
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setProfile(prev => ({ ...prev, allowedDomains: val as any }));
                                            }} 
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        Students registering via invite link must have an email ending with one of these domains. 
                                        Keep empty to allow all email providers (Gmail, Outlook, etc.).
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="flex justify-end">
                            <Button
                                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white gap-2"
                                onClick={handleSaveProfile}
                                disabled={saving}
                            >
                                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </TabsContent>

                    {/* Notifications Tab */}
                    <TabsContent value="notifications">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>Notification Preferences</CardTitle>
                                <CardDescription>Choose what notifications you receive</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {[
                                    { key: 'newCompanyRegistration', title: 'New Company Registration', desc: 'When a new company signs up' },
                                    { key: 'studentApplications', title: 'Student Applications', desc: 'When students apply to drives' },
                                    { key: 'driveCompletion', title: 'Drive Completion', desc: 'When a placement drive is completed' },
                                    { key: 'weeklyReports', title: 'Weekly Reports', desc: 'Weekly summary of placement activities' },
                                    { key: 'systemUpdates', title: 'System Updates', desc: 'Platform updates and maintenance' },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                        <div>
                                            <p className="font-medium">{item.title}</p>
                                            <p className="text-sm text-gray-500">{item.desc}</p>
                                        </div>
                                        <Switch
                                            checked={notifications[item.key as keyof typeof notifications]}
                                            onCheckedChange={(checked) => handleNotificationChange(item.key as keyof typeof notifications, checked)}
                                        />
                                    </div>
                                ))}
                            </CardContent>
                            <div className="flex justify-end p-6 pt-0">
                                <Button onClick={handleSaveNotifications} disabled={saving}>
                                    Save Preferences
                                </Button>
                            </div>
                        </Card>
                    </TabsContent>

                    {/* Team Tab */}
                    <TabsContent value="team">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>Team Members</CardTitle>
                                <CardDescription>Manage placement cell team access</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12 text-gray-500">
                                    <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
                                    <p>Team management coming soon</p>
                                </div>
                            </CardContent>
                        </Card>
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
                                    <Input
                                        type="password"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>New Password</Label>
                                    <Input
                                        type="password"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Confirm New Password</Label>
                                    <Input
                                        type="password"
                                        value={passwordData.confirmNewPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, confirmNewPassword: e.target.value }))}
                                    />
                                </div>
                                <Button className="gap-2 gap-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white" onClick={handleUpdatePassword} disabled={saving}>
                                    <Key className="w-4 h-4" /> {saving ? 'Updating...' : 'Update Password'}
                                </Button>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
};

export default CollegeSettings;
