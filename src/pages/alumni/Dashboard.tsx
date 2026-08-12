import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Users, Building2, MessageSquare, GraduationCap, Search, Send,
    Briefcase, MapPin, Linkedin, Loader2, User, Edit,
    Check, CheckCheck, BarChart3, Camera
} from 'lucide-react';
import { PageHeader, StatsCard } from '@/components/dashboard/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { format } from 'date-fns';

const AlumniDashboard: React.FC = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<any>({ collegeName: '', totalAlumni: 0, totalStudents: 0, totalMessages: 0 });
    const [profile, setProfile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    const fetchAll = async () => {
        setIsLoading(true);
        try {
            const [statsRes, profileRes] = await Promise.all([
                api.get('/alumni/dashboard-stats'),
                api.get('/alumni/profile'),
            ]);

            if (statsRes.data.success) setStats(statsRes.data.data);
            if (profileRes.data.success) {
                setProfile(profileRes.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch alumni data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('image', file);
        setIsUploadingAvatar(true);
        try {
            const res: any = await api.post('/upload/image', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            await api.put('/alumni/profile', { avatar: res.data.url });
            setProfile((p: any) => ({ ...p, user: { ...p?.user, avatar: res.data.url } }));
            toast.success('Photo updated!');
        } catch { toast.error('Failed to upload photo'); }
        finally { setIsUploadingAvatar(false); }
    };

    useEffect(() => {
        fetchAll();
    }, []);

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

    return (
        <>
            <PageHeader title={`Welcome back, ${user?.name}! 🎓`} description={`Alumni Dashboard • ${stats.collegeName}`} />

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-8">
                <StatsCard title="Fellow Alumni" value={stats.totalAlumni} icon={<Users className="w-6 h-6 text-primary" />} subtitle="From your college" />
                <StatsCard title="Current Students" value={stats.totalStudents} icon={<GraduationCap className="w-6 h-6 text-green-500" />} subtitle="You can mentor" />
                <StatsCard title="Messages" value={stats.totalMessages} icon={<MessageSquare className="w-6 h-6 text-blue-500" />} subtitle="Conversations" />
            </div>

            {/* Profile Card */}
            <Card className="mb-8 border-0 shadow-xl bg-gradient-to-r from-primary/5 to-secondary/5">
                <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Avatar className="w-16 h-16 ring-2 ring-primary/20">
                                    <AvatarImage src={profile?.user?.avatar || user?.avatar} />
                                    <AvatarFallback className="text-xl bg-primary text-primary-foreground">{user?.name?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <button
                                    onClick={() => avatarInputRef.current?.click()}
                                    disabled={isUploadingAvatar}
                                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 transition-all"
                                >
                                    {isUploadingAvatar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                                </button>
                                <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold">{user?.name}</h3>
                                <p className="text-muted-foreground">{profile?.designation} at {profile?.company}</p>
                                <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                                    {profile?.department && <Badge variant="secondary">{profile.department}</Badge>}
                                    <span>Batch {profile?.batchYear}</span>
                                    {profile?.currentCity && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{profile.currentCity}</span>}
                                </div>
                            </div>
                        </div>
                        <Button variant="outline" onClick={() => navigate('/alumni/profile')}><Edit className="w-4 h-4 mr-2" /> Edit Profile</Button>
                    </div>
                </CardContent>
            </Card>

        </>
    );
};

export default AlumniDashboard;
