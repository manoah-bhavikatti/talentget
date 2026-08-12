import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send,
    Bell,
    Users,
    Filter,
    History,
    CheckCircle,
    AlertTriangle,
    Clock,
    Loader2,
    Megaphone,
    MessageSquare,
    Building2,
    GraduationCap,
    Eye
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';

type BroadcastRecord = {
    id: string;
    title: string;
    content: string;
    priority: string;
    targetDepartments: string[];
    targetYears: number[];
    targetPlacedOnly: boolean;
    targetUnplacedOnly: boolean;
    sentCount: number;
    createdAt: string;
};

const BulkNotifications = () => {
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState<'compose' | 'history'>('compose');

    // Compose form state
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [priority, setPriority] = useState('NORMAL');
    const [selectedDepts, setSelectedDepts] = useState<string[]>([]);
    const [selectedYears, setSelectedYears] = useState<string[]>([]);
    const [targetPlacedOnly, setTargetPlacedOnly] = useState(false);
    const [targetUnplacedOnly, setTargetUnplacedOnly] = useState(false);
    const [sending, setSending] = useState(false);

    // Preview state
    const [previewCount, setPreviewCount] = useState<number | null>(null);
    const [loadingPreview, setLoadingPreview] = useState(false);

    // Available filter options
    const [availableDepts, setAvailableDepts] = useState<{ name: string; count: number }[]>([]);
    const [availableYears, setAvailableYears] = useState<{ year: number; count: number }[]>([]);

    // History state
    const [history, setHistory] = useState<BroadcastRecord[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    // Fetch filter options on mount
    useEffect(() => {
        fetchPreview();
    }, []);

    useEffect(() => {
        if (activeTab === 'history') {
            fetchHistory();
        }
    }, [activeTab]);

    const fetchPreview = async () => {
        setLoadingPreview(true);
        try {
            const res = await api.post('/college/broadcasts/preview', {
                targetDepartments: selectedDepts,
                targetYears: selectedYears,
                targetPlacedOnly,
                targetUnplacedOnly
            });
            if (res.data.success) {
                setPreviewCount(res.data.data.count);
                if (res.data.data.departments) {
                    setAvailableDepts(res.data.data.departments);
                }
                if (res.data.data.years) {
                    setAvailableYears(res.data.data.years);
                }
            }
        } catch (error) {
            console.error('Preview error:', error);
        } finally {
            setLoadingPreview(false);
        }
    };

    // Refresh preview when filters change
    useEffect(() => {
        const timeout = setTimeout(fetchPreview, 300);
        return () => clearTimeout(timeout);
    }, [selectedDepts, selectedYears, targetPlacedOnly, targetUnplacedOnly]);

    const fetchHistory = async () => {
        setLoadingHistory(true);
        try {
            const res = await api.get('/college/broadcasts/history');
            if (res.data.success) {
                setHistory(res.data.data);
            }
        } catch (error) {
            console.error('Fetch history error:', error);
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleSend = async () => {
        if (!title.trim() || !content.trim()) {
            toast({
                title: 'Missing fields',
                description: 'Title and message content are required.',
                variant: 'destructive'
            });
            return;
        }

        setSending(true);
        try {
            const res = await api.post('/college/broadcasts/send', {
                title,
                content,
                priority,
                targetDepartments: selectedDepts,
                targetYears: selectedYears,
                targetPlacedOnly,
                targetUnplacedOnly
            });

            if (res.data.success) {
                toast({
                    title: '✅ Notification Sent!',
                    description: res.data.message,
                });
                // Reset form
                setTitle('');
                setContent('');
                setPriority('NORMAL');
                setSelectedDepts([]);
                setSelectedYears([]);
                setTargetPlacedOnly(false);
                setTargetUnplacedOnly(false);
                fetchPreview();
            }
        } catch (error: any) {
            toast({
                title: 'Failed to send',
                description: error.response?.data?.message || 'Something went wrong',
                variant: 'destructive'
            });
        } finally {
            setSending(false);
        }
    };

    const toggleDept = (dept: string) => {
        setSelectedDepts(prev =>
            prev.includes(dept) ? prev.filter(d => d !== dept) : [...prev, dept]
        );
    };

    const toggleYear = (year: string) => {
        setSelectedYears(prev =>
            prev.includes(year) ? prev.filter(y => y !== year) : [...prev, year]
        );
    };

    const getPriorityColor = (p: string) => {
        switch (p) {
            case 'LOW': return 'bg-gray-100 text-gray-700 border-gray-200';
            case 'NORMAL': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'URGENT': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-blue-100 text-blue-700 border-blue-200';
        }
    };

    return (
        <>
            <PageHeader
                title={
                    <div className="flex items-center gap-2">
                        <Megaphone className="w-7 h-7 text-primary" />
                        <span>Bulk Notifications</span>
                    </div>
                }
                description="Send notifications to all your students at once. Replace WhatsApp groups with professional updates."
            />

            {/* Tab Switcher */}
            <div className="flex gap-2 mb-6">
                <Button
                    variant={activeTab === 'compose' ? 'default' : 'outline'}
                    onClick={() => setActiveTab('compose')}
                    className="rounded-full"
                >
                    <Send className="w-4 h-4 mr-2" />
                    Compose
                </Button>
                <Button
                    variant={activeTab === 'history' ? 'default' : 'outline'}
                    onClick={() => setActiveTab('history')}
                    className="rounded-full"
                >
                    <History className="w-4 h-4 mr-2" />
                    History
                </Button>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'compose' ? (
                    <motion.div
                        key="compose"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="grid lg:grid-cols-3 gap-6"
                    >
                        {/* Compose Form */}
                        <div className="lg:col-span-2 space-y-6">
                            <Card className="border-0 shadow-lg">
                                <CardHeader className="pb-4">
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <MessageSquare className="w-5 h-5 text-primary" />
                                        Compose Message
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Title */}
                                    <div>
                                        <Label htmlFor="title" className="text-sm font-medium">
                                            Subject / Title *
                                        </Label>
                                        <Input
                                            id="title"
                                            placeholder="e.g. Important: TCS Drive Registration Open"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>

                                    {/* Content */}
                                    <div>
                                        <Label htmlFor="content" className="text-sm font-medium">
                                            Message Content *
                                        </Label>
                                        <Textarea
                                            id="content"
                                            placeholder="Type your announcement here... This will be sent as a notification to all selected students."
                                            value={content}
                                            onChange={(e) => setContent(e.target.value)}
                                            className="mt-1 min-h-[150px]"
                                        />
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {content.length} characters
                                        </p>
                                    </div>

                                    {/* Priority */}
                                    <div>
                                        <Label className="text-sm font-medium">Priority</Label>
                                        <div className="flex gap-2 mt-1">
                                            {['LOW', 'NORMAL', 'HIGH', 'URGENT'].map(p => (
                                                <button
                                                    key={p}
                                                    onClick={() => setPriority(p)}
                                                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${priority === p
                                                            ? getPriorityColor(p) + ' ring-2 ring-offset-1 ring-primary/30'
                                                            : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                                                        }`}
                                                >
                                                    {p === 'URGENT' && '🚨 '}
                                                    {p === 'HIGH' && '⚠️ '}
                                                    {p}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Filters */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader className="pb-4">
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <Filter className="w-5 h-5 text-primary" />
                                        Target Audience
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Department Filter */}
                                    <div>
                                        <Label className="text-sm font-medium flex items-center gap-2">
                                            <Building2 className="w-4 h-4" />
                                            Departments
                                            <span className="text-xs text-muted-foreground">(leave empty for all)</span>
                                        </Label>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {availableDepts.map(dept => (
                                                <button
                                                    key={dept.name}
                                                    onClick={() => toggleDept(dept.name)}
                                                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${selectedDepts.includes(dept.name)
                                                            ? 'bg-primary text-primary-foreground border-primary'
                                                            : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                                                        }`}
                                                >
                                                    {dept.name} ({dept.count})
                                                </button>
                                            ))}
                                            {availableDepts.length === 0 && (
                                                <p className="text-sm text-muted-foreground">No departments found</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Year Filter */}
                                    <div>
                                        <Label className="text-sm font-medium flex items-center gap-2">
                                            <GraduationCap className="w-4 h-4" />
                                            Year
                                            <span className="text-xs text-muted-foreground">(leave empty for all)</span>
                                        </Label>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {availableYears.map(y => (
                                                <button
                                                    key={y.year}
                                                    onClick={() => toggleYear(String(y.year))}
                                                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${selectedYears.includes(String(y.year))
                                                            ? 'bg-primary text-primary-foreground border-primary'
                                                            : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                                                        }`}
                                                >
                                                    Year {y.year} ({y.count})
                                                </button>
                                            ))}
                                            {availableYears.length === 0 && (
                                                <p className="text-sm text-muted-foreground">No student data found</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Placement Status Filter */}
                                    <div>
                                        <Label className="text-sm font-medium">Placement Status</Label>
                                        <div className="flex gap-2 mt-2">
                                            <button
                                                onClick={() => { setTargetPlacedOnly(false); setTargetUnplacedOnly(false); }}
                                                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${!targetPlacedOnly && !targetUnplacedOnly
                                                        ? 'bg-primary text-primary-foreground border-primary'
                                                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                                                    }`}
                                            >
                                                All Students
                                            </button>
                                            <button
                                                onClick={() => { setTargetPlacedOnly(true); setTargetUnplacedOnly(false); }}
                                                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${targetPlacedOnly
                                                        ? 'bg-green-500 text-white border-green-500'
                                                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                                                    }`}
                                            >
                                                ✅ Placed Only
                                            </button>
                                            <button
                                                onClick={() => { setTargetPlacedOnly(false); setTargetUnplacedOnly(true); }}
                                                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${targetUnplacedOnly
                                                        ? 'bg-orange-500 text-white border-orange-500'
                                                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                                                    }`}
                                            >
                                                🔍 Unplaced Only
                                            </button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar - Preview + Send */}
                        <div className="space-y-6">
                            {/* Preview Card */}
                            <Card className="border-0 shadow-lg bg-gradient-to-br from-primary/5 to-purple-500/5 border-primary/20">
                                <CardContent className="p-6 text-center">
                                    <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                                        <Users className="w-8 h-8 text-primary" />
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-1">This will be sent to</p>
                                    <p className="text-4xl font-bold text-primary mb-1">
                                        {loadingPreview ? (
                                            <Loader2 className="w-8 h-8 animate-spin mx-auto" />
                                        ) : (
                                            previewCount ?? '...'
                                        )}
                                    </p>
                                    <p className="text-sm text-muted-foreground">students</p>

                                    {selectedDepts.length > 0 && (
                                        <div className="mt-3 flex flex-wrap gap-1 justify-center">
                                            {selectedDepts.map(d => (
                                                <Badge key={d} variant="secondary" className="text-[10px]">
                                                    {d}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                    {selectedYears.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-1 justify-center">
                                            {selectedYears.map(y => (
                                                <Badge key={y} variant="outline" className="text-[10px]">
                                                    Year {y}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Live Message Preview */}
                            {(title || content) && (
                                <Card className="border-0 shadow-lg">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm flex items-center gap-2">
                                            <Eye className="w-4 h-4" />
                                            Preview
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
                                            <div className="flex items-start gap-3">
                                                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                                    <Bell className="w-4 h-4 text-primary" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold">📢 {title || 'Subject...'}</p>
                                                    <p className="text-xs text-muted-foreground mt-1 line-clamp-3">
                                                        {content || 'Message content...'}
                                                    </p>
                                                    <p className="text-[10px] text-muted-foreground mt-2">Just now</p>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Send Button */}
                            <Button
                                onClick={handleSend}
                                disabled={sending || !title.trim() || !content.trim() || previewCount === 0}
                                className="w-full h-12 text-lg shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all rounded-xl"
                            >
                                {sending ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5 mr-2" />
                                        Send to {previewCount ?? '...'} Students
                                    </>
                                )}
                            </Button>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="history"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-4"
                    >
                        {loadingHistory ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            </div>
                        ) : history.length > 0 ? (
                            history.map((broadcast, i) => (
                                <motion.div
                                    key={broadcast.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <Card className="border-0 shadow-sm hover:shadow-md transition-all">
                                        <CardContent className="p-5">
                                            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h3 className="font-semibold text-base truncate">{broadcast.title}</h3>
                                                        <Badge className={`text-[10px] ${getPriorityColor(broadcast.priority)}`}>
                                                            {broadcast.priority}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                                        {broadcast.content}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                                                            <Users className="w-3 h-3" />
                                                            {broadcast.sentCount} students
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                                                            <Clock className="w-3 h-3" />
                                                            {new Date(broadcast.createdAt).toLocaleDateString('en-IN', {
                                                                day: 'numeric',
                                                                month: 'short',
                                                                year: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </div>
                                                        {broadcast.targetDepartments?.length > 0 && (
                                                            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                                                                <Building2 className="w-3 h-3" />
                                                                {broadcast.targetDepartments.join(', ')}
                                                            </div>
                                                        )}
                                                        {broadcast.targetYears?.length > 0 && (
                                                            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                                                                <GraduationCap className="w-3 h-3" />
                                                                Year {broadcast.targetYears.join(', ')}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 text-green-600 flex-shrink-0">
                                                    <CheckCircle className="w-5 h-5" />
                                                    <span className="text-sm font-medium">Sent</span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))
                        ) : (
                            <div className="text-center py-16">
                                <Megaphone className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold mb-1">No broadcasts yet</h3>
                                <p className="text-muted-foreground text-sm">
                                    Send your first bulk notification to students.
                                </p>
                                <Button
                                    className="mt-4"
                                    onClick={() => setActiveTab('compose')}
                                >
                                    <Send className="w-4 h-4 mr-2" />
                                    Compose First Message
                                </Button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default BulkNotifications;
