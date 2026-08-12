import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    BarChart3,
    TrendingUp,
    Users,
    Briefcase,
    CheckCircle,
    Building2,
    Calendar,
    ArrowUp,
    ArrowDown,
    Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import api from '@/lib/api';

const iconMap: Record<string, any> = {
    Users,
    CheckCircle,
    Calendar,
    TrendingUp,
};

const CompanyAnalytics: React.FC = () => {
    const [stats, setStats] = useState<any[]>([]);
    const [collegeData, setCollegeData] = useState<any[]>([]);
    const [roleData, setRoleData] = useState<any[]>([]);
    const [funnelData, setFunnelData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await api.get('/company/analytics');
                if (res.data.success) {
                    const { stats, collegeData, roleData, funnel } = res.data.data;
                    setStats(stats);
                    setCollegeData(collegeData);
                    setRoleData(roleData);
                    setFunnelData(funnel);
                }
            } catch (error) {
                console.error("Failed to fetch analytics:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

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
            <div className="space-y-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                        Analytics
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Track your recruitment performance and insights
                    </p>
                </motion.div>

                {/* Stats Grid */}
                {stats.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {stats.map((stat, index) => {
                            const Icon = iconMap[stat.icon] || BarChart3;
                            const colorClasses = {
                                blue: 'bg-blue-100 text-blue-600',
                                green: 'bg-green-100 text-green-600',
                                purple: 'bg-purple-100 text-purple-600',
                                orange: 'bg-orange-100 text-orange-600',
                            };

                            return (
                                <div key={stat.label}>
                                    <Card className="border-0 shadow-lg">
                                        <CardContent className="p-6">
                                            <div className="flex items-center justify-between">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                                                    <Icon className="w-6 h-6" />
                                                </div>
                                                <span className={`flex items-center text-sm font-medium ${stat.up ? 'text-green-600' : 'text-red-600'}`}>
                                                    {stat.up ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                                                    {stat.change}
                                                </span>
                                            </div>
                                            <div className="mt-4">
                                                <p className="text-3xl font-bold">{stat.value}</p>
                                                <p className="text-sm text-gray-500">{stat.label}</p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-8 text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
                        No analytics data available yet.
                    </div>
                )}

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* College Performance */}
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-blue-500" />
                                College Performance
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {collegeData.length > 0 ? (
                                <div className="space-y-4">
                                    {collegeData.map((college) => (
                                        <div key={college.name} className="space-y-2">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="font-medium">{college.name}</span>
                                                <span className="text-gray-500">{college.applications} applications</span>
                                            </div>
                                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                                                    style={{ width: `${(college.applications / Math.max(...collegeData.map(c => c.applications))) * 100}%` }}
                                                />
                                            </div>
                                            <div className="flex items-center gap-4 text-xs text-gray-500">
                                                <span>Shortlisted: {college.shortlisted}</span>
                                                <span>Hired: {college.hired}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-4 text-muted-foreground">No college data</div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Role-wise Breakdown */}
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Briefcase className="w-5 h-5 text-purple-500" />
                                Role-wise Breakdown
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {roleData.length > 0 ? (
                                <div className="space-y-6">
                                    {roleData.map((role) => (
                                        <div key={role.role} className="flex items-center gap-4">
                                            <div className="flex-1">
                                                <p className="font-medium">{role.role}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <div className="h-2 flex-1 bg-gray-100 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                                                            style={{ width: `${(role.applications / Math.max(...roleData.map(r => r.applications))) * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-sm text-gray-500 w-20">{role.applications} apps</span>
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-green-600">{role.hired}</p>
                                                <p className="text-xs text-gray-500">Hired</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-4 text-muted-foreground">No role data</div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Conversion Funnel */}
                <Card className="border-0 shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-green-500" />
                            Conversion Funnel
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {funnelData.length > 0 ? (
                            <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4">
                                {funnelData.map((item, index, arr) => (
                                    <React.Fragment key={item.stage}>
                                        <div className="text-center flex-1">
                                            <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full ${item.color} flex flex-col items-center justify-center text-white mx-auto shadow-lg`}>
                                                <span className="text-xl md:text-2xl font-bold">{item.count}</span>
                                            </div>
                                            <p className="mt-2 font-semibold text-sm md:text-base">{item.stage}</p>
                                            {index > 0 && (
                                                <p className="text-[10px] md:text-xs text-muted-foreground font-medium">
                                                    {arr[index - 1].count > 0 ? ((item.count / arr[index - 1].count) * 100).toFixed(0) : 0}% transition
                                                </p>
                                            )}
                                        </div>
                                        {index < arr.length - 1 && (
                                            <div className="hidden md:block text-muted-foreground/30 text-2xl font-light">→</div>
                                        )}
                                    </React.Fragment>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-4 text-muted-foreground">No conversion data</div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
};

export default CompanyAnalytics;
