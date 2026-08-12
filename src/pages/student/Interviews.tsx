import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Calendar,
    Clock,
    Video,
    MapPin,
    Building2,
    User,
    CheckCircle,
    XCircle,
    Loader2,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { PageHeader, EmptyState } from '@/components/dashboard/shared';

interface InterviewApplication {
    id: string;
    status: string;
    companyName: string;
    companyLogo?: string;
    roleTitle?: string;
    location?: string;
    driveMode?: string;
    appliedAt: string;
    updatedAt: string;
    feedback?: string;
}

const StudentInterviews = () => {
    const [interviews, setInterviews] = useState<InterviewApplication[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInterviews();
    }, []);

    const fetchInterviews = async () => {
        try {
            const res = await api.get('/applications/my-applications');
            if (res.data.success) {
                const interviewApps = (res.data.data as InterviewApplication[]).filter(app =>
                    ['INTERVIEW_SCHEDULED', 'SHORTLISTED'].includes(app.status) ||
                    (app.status === 'SELECTED' || app.status === 'REJECTED')
                );

                interviewApps.sort((a, b) => {
                    if (a.status === 'INTERVIEW_SCHEDULED') return -1;
                    if (b.status === 'INTERVIEW_SCHEDULED') return 1;
                    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
                });

                setInterviews(interviewApps);
            }
        } catch (error) {
            console.error("Failed to fetch interviews", error);
        } finally {
            setLoading(false);
        }
    };

    const upcomingInterviews = interviews.filter(i => ['INTERVIEW_SCHEDULED', 'SHORTLISTED'].includes(i.status));
    const pastInterviews = interviews.filter(i => ['SELECTED', 'REJECTED'].includes(i.status));

    if (loading) {
        return (
            <>
                <div className="flex justify-center items-center h-[60vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </>
        );
    }

    return (
        <>
            <PageHeader
                title="My Interviews"
                description="Track and prepare for your upcoming and past interviews."
            />

            <div className="space-y-6 lg:space-y-8">
                {/* Upcoming Interviews */}
                <div>
                    <h2 className="text-lg lg:text-xl font-semibold mb-4 flex flex-wrap items-center gap-2">
                        <Clock className="w-5 h-5 text-primary" />
                        Upcoming / Ongoing ({upcomingInterviews.length})
                    </h2>
                    <div className="space-y-4">
                        {upcomingInterviews.map((app) => (
                            <div key={app.id}>
                                <Card className="border shadow-sm hover:shadow-md transition-shadow">
                                    <CardContent className="p-4 sm:p-6">
                                        <div className="flex flex-col md:flex-row gap-4 sm:gap-6">
                                            <div className="flex-shrink-0">
                                                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-muted flex items-center justify-center">
                                                    {app.companyLogo ? (
                                                        <img src={app.companyLogo} alt={app.companyName} className="w-8 h-8 sm:w-10 sm:h-10 object-contain" />
                                                    ) : (
                                                        <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-col sm:flex-row sm:flex-wrap items-start justify-between gap-3 sm:gap-4">
                                                    <div className="min-w-0">
                                                        <h3 className="text-base sm:text-lg font-bold truncate">
                                                            {app.companyName}
                                                        </h3>
                                                        <p className="text-sm sm:text-base text-muted-foreground font-medium truncate">{app.roleTitle || "Role"}</p>
                                                    </div>
                                                    <Badge className="shrink-0" variant={app.status === 'INTERVIEW_SCHEDULED' ? 'default' : 'secondary'}>
                                                        {app.status.replace('_', ' ')}
                                                    </Badge>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-4 text-sm text-muted-foreground">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="w-4 h-4 shrink-0" />
                                                        <span className="truncate">Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                                                    </div>
                                                    {app.location && (
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="w-4 h-4 shrink-0" />
                                                            <span className="truncate">{app.location}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex items-center gap-2">
                                                        <Video className="w-4 h-4 shrink-0" />
                                                        <span className="truncate">Mode: {app.driveMode || 'TBD'}</span>
                                                    </div>
                                                </div>

                                                {app.feedback && (
                                                    <div className="mt-4 p-3 bg-muted/50 rounded-lg text-sm">
                                                        <span className="font-semibold">Note:</span> <span className="break-words">{app.feedback}</span>
                                                    </div>
                                                )}

                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        ))}

                        {upcomingInterviews.length === 0 && (
                            <EmptyState
                                icon={<Calendar className="w-12 h-12 text-muted-foreground" />}
                                title="No scheduled interviews"
                                description="You don't have any upcoming interviews scheduled at the moment."
                            />
                        )}
                    </div>
                </div>

                {/* Past Interviews */}
                {pastInterviews.length > 0 && (
                    <div>
                        <h2 className="text-lg lg:text-xl font-semibold mb-4 flex flex-wrap items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-muted-foreground shrink-0" />
                            Past / Completed
                        </h2>
                        <div className="space-y-4">
                            {pastInterviews.map((app) => (
                                <Card key={app.id} className="border bg-muted/20">
                                    <CardContent className="p-4 sm:p-6">
                                        <div className="flex items-center gap-3 sm:gap-4">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-muted flex items-center justify-center shrink-0">
                                                <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold truncate">{app.companyName}</h3>
                                                <p className="text-sm text-muted-foreground truncate">
                                                    {app.roleTitle}
                                                </p>
                                            </div>
                                            <Badge variant={app.status === 'SELECTED' ? 'outline' : 'destructive'} className={`shrink-0 text-xs ${app.status === 'SELECTED' ? 'text-green-600 border-green-200 bg-green-50' : ''}`}>
                                                {app.status === 'SELECTED' ? 'SELECTED' : 'NOT SELECTED'}
                                            </Badge>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default StudentInterviews;
