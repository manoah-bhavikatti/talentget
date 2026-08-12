import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Calendar,
    Clock,
    Video,
    MapPin,
    User,
    CheckCircle,
    Plus,
    Filter,
    Search,
    Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import api from '@/lib/api';
import { format, isToday } from 'date-fns';

const CompanyInterviews: React.FC = () => {
    const [interviews, setInterviews] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchInterviews = async () => {
            try {
                const res: any = await api.get('/applications/interviews');
                if (res.data.success) {
                    setInterviews(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch interviews:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchInterviews();
    }, []);

    const todayInterviews = interviews.filter(i => isToday(new Date(i.date)));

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
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                            Interviews
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Schedule and manage candidate interviews
                        </p>
                    </div>
                </motion.div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : (
                    <>
                        {/* Today's Schedule */}
                        <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-slate-800 dark:to-slate-900">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-blue-500" />
                                    Today's Schedule ({todayInterviews.length} interviews)
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {todayInterviews.map((interview) => (
                                        <div key={interview.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h4 className="font-semibold">{interview.candidate.name}</h4>
                                                    <p className="text-sm text-gray-500">{interview.candidate.college}</p>
                                                </div>
                                                <Badge className="bg-blue-100 text-blue-700">
                                                    <Clock className="w-3 h-3 mr-1" /> {format(new Date(interview.date), 'p')}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-purple-600 font-medium">Interview</p>
                                            <p className="text-sm text-gray-500 mt-1">{interview.role}</p>
                                            <div className="flex items-center gap-3 mt-3">
                                                <Button size="sm" className="flex-1 bg-blue-500 hover:bg-blue-600 gap-1">
                                                    <Video className="w-4 h-4" /> Join
                                                </Button>
                                                <Button size="sm" variant="outline">Reschedule</Button>
                                            </div>
                                        </div>
                                    ))}
                                    {todayInterviews.length === 0 && (
                                        <div className="col-span-full text-center py-8 text-gray-500">
                                            No interviews scheduled for today
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Search */}
                        <div className="flex gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input placeholder="Search candidates..." className="pl-10" />
                            </div>
                            <Button variant="outline" className="gap-2">
                                <Filter className="w-4 h-4" /> Filter
                            </Button>
                        </div>

                        {/* All Interviews */}
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle>Upcoming Interviews</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {interviews.map((interview) => (
                                        <div
                                            key={interview.id}
                                            className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4 bg-gray-50 dark:bg-slate-800 rounded-lg"
                                        >
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                                                {interview.candidate.name.split(' ').map((n: string) => n[0]).join('')}
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold">{interview.candidate.name}</h4>
                                                <p className="text-sm text-gray-500">
                                                    {interview.candidate.college} • {interview.candidate.department}
                                                </p>
                                                <p className="text-sm text-purple-600">{interview.role}</p>
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-gray-500">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-4 h-4" />
                                                    {format(new Date(interview.date), 'MMM d, yyyy')}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" /> {format(new Date(interview.date), 'p')}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <User className="w-4 h-4" /> Interview Panel
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button size="sm" variant="outline">View Profile</Button>
                                                <Button size="sm" className="bg-blue-500 hover:bg-blue-600">Join</Button>
                                            </div>
                                        </div>
                                    ))}
                                    {interviews.length === 0 && (
                                        <div className="text-center py-10 text-gray-500">
                                            No interviews scheduled.
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </>
    );
};

export default CompanyInterviews;
