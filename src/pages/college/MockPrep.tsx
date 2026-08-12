import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    GraduationCap, Plus, Trash2, Calendar, Clock,
    User, BookOpen, Download, Link as LinkIcon,
    FileText, Search, Filter, Loader2, Sparkles,
    CheckCircle2, AlertCircle, PlayCircle, Star, ExternalLink, Award
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Dialog, DialogContent, DialogHeader,
    DialogTitle, DialogTrigger, DialogFooter,
    DialogDescription
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select, SelectContent, SelectItem,
    SelectTrigger, SelectValue
} from '@/components/ui/select';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/shared';
import api from '@/lib/api';

// Same curated content visible to students
const curatedVideos = [
    { id: 'v1', title: 'Data Structures & Algorithms - Complete Course', instructor: 'Abdul Bari', duration: '12 hrs', category: 'DSA', url: 'https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O' },
    { id: 'v2', title: 'Operating Systems - Gate Smashers', instructor: 'Gate Smashers', duration: '8 hrs', category: 'OS', url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p' },
    { id: 'v3', title: 'DBMS - Database Management Systems', instructor: 'Gate Smashers', duration: '6 hrs', category: 'DBMS', url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8CuViBRNT7kla1r-I' },
    { id: 'v4', title: 'Computer Networks - Complete Playlist', instructor: 'Gate Smashers', duration: '10 hrs', category: 'CN', url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_' },
    { id: 'v5', title: 'Aptitude & Reasoning for Placements', instructor: 'CareerRide', duration: '5 hrs', category: 'Aptitude', url: 'https://www.youtube.com/playlist?list=PL8p2I9GklV47dMl0dRFlSEnzz8GFbAZGG' },
    { id: 'v6', title: 'System Design Fundamentals', instructor: 'Gaurav Sen', duration: '7 hrs', category: 'System Design', url: 'https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX' },
    { id: 'v7', title: 'Discrete Mathematics for GATE', instructor: 'Knowledge Gate', duration: '9 hrs', category: 'Maths', url: 'https://www.youtube.com/playlist?list=PLmXKhU9FNesSFvj6gASKR0Nsqa7KlkB30' },
    { id: 'v8', title: 'Soft Skills & Interview Communication', instructor: 'TalentSprint', duration: '3 hrs', category: 'Soft Skills', url: 'https://www.youtube.com/playlist?list=PLQ-vJ3UqU9XSZrlwYbViiFDqsrTj4o0bL' },
    { id: 'v9', title: 'Object Oriented Programming in Java', instructor: 'Kunal Kushwaha', duration: '11 hrs', category: 'OOP', url: 'https://www.youtube.com/playlist?list=PL9gnSGHSqcno1G3XjUbwzXHL8_EttOuKk' },
    { id: 'v10', title: 'Theory of Computation - GATE CS', instructor: 'Neso Academy', duration: '6 hrs', category: 'TOC', url: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRgp46KUv4ZY69yXmpwKOIev' },
    { id: 'v11', title: 'Compiler Design - Full Course', instructor: 'Gate Smashers', duration: '5 hrs', category: 'Compiler Design', url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiEKtKSIHYusizkESC42diyc' },
    { id: 'v12', title: 'Digital Logic Design for GATE', instructor: 'Neso Academy', duration: '8 hrs', category: 'Digital Electronics', url: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm' },
];

const curatedTests = [
    { id: 't1', title: 'GATE CS 2025 — Full Mock Test Series', questions: 120, duration: '180 min', difficulty: 'Hard', category: 'GATE', url: 'https://practicepaper.in/gate-cs', icon: '🎯' },
    { id: 't2', title: 'GATE CS — Subject-wise Practice', questions: 500, duration: 'Self-paced', difficulty: 'Medium-Hard', category: 'GATE', url: 'https://www.geeksforgeeks.org/gate-cs-notes-gq/', icon: '📚' },
    { id: 't3', title: 'TCS NQT — National Qualifier Test', questions: 80, duration: '120 min', difficulty: 'Medium', category: 'Placement', url: 'https://www.freshersnow.com/tcs-nqt-mock-test/', icon: '💼' },
    { id: 't4', title: 'Infosys InfyTQ Certification Test', questions: 60, duration: '90 min', difficulty: 'Medium', category: 'Placement', url: 'https://infytq.infosys.com/', icon: '🏢' },
    { id: 't5', title: 'Wipro NLTH — National Level Talent Hunt', questions: 85, duration: '100 min', difficulty: 'Easy-Medium', category: 'Placement', url: 'https://www.freshersnow.com/wipro-online-test/', icon: '🖥️' },
    { id: 't6', title: 'Engineering Mathematics — GATE Level', questions: 100, duration: '150 min', difficulty: 'Hard', category: 'GATE', url: 'https://www.geeksforgeeks.org/engineering-mathematics-gate/', icon: '🧮' },
];

const MockPrep: React.FC = () => {
    const [sessions, setSessions] = useState<any[]>([]);
    const [resources, setResources] = useState<any[]>([]);
    const [customCurated, setCustomCurated] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form States
    const [newSession, setNewSession] = useState({ mentor: '', topic: '', date: '', time: '' });
    const [newResource, setNewResource] = useState({
        title: '',
        type: 'VIDEO',
        category: '',
        description: '',
        url: '',
        instructor: '',
        thumbnail: '',
        duration: '',
        questions: '',
        difficulty: 'Medium'
    });
    const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false);
    const [isResourceDialogOpen, setIsResourceDialogOpen] = useState(false);

    const fetchData = async () => {
        try {
            const res = await api.get('/college/prep-mock');
            if (res.data.success) {
                setSessions(res.data.data.sessions);
                setResources(res.data.data.resources);
            }
        } catch (error) {
            console.error("Failed to fetch prep data:", error);
            toast.error("Failed to load preparation data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateSession = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await api.post('/college/mock-sessions', newSession);
            if (res.data.success) {
                toast.success("Mock session scheduled successfully!");
                setNewSession({ mentor: '', topic: '', date: '', time: '' });
                setIsSessionDialogOpen(false);
                fetchData();
            }
        } catch (error) {
            toast.error("Failed to schedule session");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCreateResource = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await api.post('/college/prep-resources', newResource);
            if (res.data.success) {
                toast.success("Resource uploaded successfully!");
                setNewResource({
                    title: '',
                    type: 'VIDEO',
                    category: '',
                    description: '',
                    url: '',
                    instructor: '',
                    thumbnail: '',
                    duration: '',
                    questions: '',
                    difficulty: 'Medium'
                });
                setIsResourceDialogOpen(false);
                fetchData();
            }
        } catch (error) {
            toast.error("Failed to add resource");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteSession = async (id: string) => {
        try {
            const res = await api.delete(`/college/mock-sessions/${id}`);
            if (res.data.success) {
                toast.success("Session deleted");
                fetchData();
            }
        } catch (error) {
            toast.error("Failed to delete session");
        }
    };

    const handleDeleteResource = async (id: string) => {
        try {
            const res = await api.delete(`/college/prep-resources/${id}`);
            if (res.data.success) {
                toast.success("Resource deleted");
                fetchData();
            }
        } catch (error) {
            toast.error("Failed to delete resource");
        }
    };



    if (isLoading) {
        return (
            <>
                <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                    <Loader2 className="w-10 h-10 animate-spin text-primary" />
                    <p className="text-muted-foreground font-medium animate-pulse">Loading preparation modules...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="space-y-8 pb-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <PageHeader
                        title="Resources & Learning Hub"
                        description="Manage video lectures, tests, and study resources for your students."
                    />
                    <div className="flex items-center gap-3">
                        <Dialog open={isResourceDialogOpen} onOpenChange={setIsResourceDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="gap-2 border-primary/20 hover:bg-primary/5">
                                    <FileText className="w-4 h-4" /> Add Resource
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle>Add Prep Material</DialogTitle>
                                    <DialogDescription>Share PDFs, links or guides with all students.</DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleCreateResource} className="space-y-4 pt-4">
                                    <div className="space-y-2">
                                        <Label>Resource Title</Label>
                                        <Input
                                            placeholder="e.g. Master DSA in 30 Days"
                                            value={newResource.title}
                                            onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Type</Label>
                                            <Select
                                                value={newResource.type}
                                                onValueChange={(v) => setNewResource({ ...newResource, type: v })}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="VIDEO">📹 Video</SelectItem>
                                                    <SelectItem value="TEST">📝 Test / Quiz</SelectItem>
                                                    <SelectItem value="MATERIAL">📄 Material (PDF/Link)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Category</Label>
                                            <Input
                                                placeholder="e.g. DSA, Aptitude"
                                                value={newResource.category}
                                                onChange={(e) => setNewResource({ ...newResource, category: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Resource URL (YouTube / Test Link)</Label>
                                        <Input
                                            placeholder="https://..."
                                            value={newResource.url}
                                            onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Description</Label>
                                        <textarea
                                            className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            placeholder="Brief description of the resource..."
                                            value={newResource.description}
                                            onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                                        />
                                    </div>

                                    {newResource.type === 'VIDEO' && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Instructor</Label>
                                                <Input
                                                    placeholder="Name"
                                                    value={newResource.instructor}
                                                    onChange={(e) => setNewResource({ ...newResource, instructor: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Duration</Label>
                                                <Input
                                                    placeholder="e.g. 2 hrs"
                                                    value={newResource.duration}
                                                    onChange={(e) => setNewResource({ ...newResource, duration: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {newResource.type === 'TEST' && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Questions Count</Label>
                                                <Input
                                                    type="number"
                                                    placeholder="50"
                                                    value={newResource.questions}
                                                    onChange={(e) => setNewResource({ ...newResource, questions: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Difficulty</Label>
                                                <Select
                                                    value={newResource.difficulty}
                                                    onValueChange={(v) => setNewResource({ ...newResource, difficulty: v })}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Easy"> Easy</SelectItem>
                                                        <SelectItem value="Medium"> Medium</SelectItem>
                                                        <SelectItem value="Hard"> Hard</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    )}

                                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                                        {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                        Post Resource
                                    </Button>
                                </form>
                            </DialogContent>
                        </Dialog>

                        <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
                            <DialogTrigger asChild>
                                <Button className="gap-2 shadow-lg shadow-primary/20">
                                    <GraduationCap className="w-4 h-4" /> Schedule Mock
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle>Schedule Mock Interview</DialogTitle>
                                    <DialogDescription>Set up a session with a mentor or alumnus.</DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleCreateSession} className="space-y-4 pt-4">
                                    <div className="space-y-2">
                                        <Label>Mentor Name</Label>
                                        <Input
                                            placeholder="e.g. Siddharth (Ex-Google)"
                                            value={newSession.mentor}
                                            onChange={(e) => setNewSession({ ...newSession, mentor: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Topic</Label>
                                        <Input
                                            placeholder="e.g. System Design / DSA"
                                            value={newSession.topic}
                                            onChange={(e) => setNewSession({ ...newSession, topic: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Date</Label>
                                            <Input
                                                type="text"
                                                placeholder="Oct 25, 2024"
                                                value={newSession.date}
                                                onChange={(e) => setNewSession({ ...newSession, date: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Time</Label>
                                            <Input
                                                type="text"
                                                placeholder="6:00 PM"
                                                value={newSession.time}
                                                onChange={(e) => setNewSession({ ...newSession, time: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                                            Create Session
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <Tabs defaultValue="videos" className="w-full">
                    <TabsList className="grid w-full max-w-[800px] grid-cols-4 mb-8 bg-muted/50 p-1 border">
                        <TabsTrigger value="videos" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
                            📹 Videos
                        </TabsTrigger>
                        <TabsTrigger value="tests" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
                            📝 Tests
                        </TabsTrigger>
                        <TabsTrigger value="sessions" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
                            🎤 Sessions ({sessions.length})
                        </TabsTrigger>
                        <TabsTrigger value="resources" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
                            📄 Materials
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="videos">
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <PlayCircle className="w-5 h-5 text-primary" />
                                    Video Library
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {/* Custom Videos from DB */}
                                {resources.filter(r => r.type === 'VIDEO').map((res) => (
                                    <Card key={res.id} className="group border-primary/20 bg-primary/5">
                                        <CardContent className="p-4">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge variant="secondary">{res.category || 'General'}</Badge>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                                    onClick={() => handleDeleteResource(res.id)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                            <h4 className="font-bold line-clamp-2 mb-2">{res.title}</h4>
                                            <p className="text-xs text-muted-foreground mb-4">{res.instructor || 'College Mentor'}</p>
                                            <Button variant="outline" size="sm" className="w-full gap-2" asChild>
                                                <a href={res.url} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="w-4 h-4" /> View Video
                                                </a>
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}

                                {/* Static Videos */}
                                {curatedVideos.map((video) => (
                                    <Card key={video.id} className="group hover:shadow-lg transition-all">
                                        <CardContent className="p-4">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge variant="outline">{video.category}</Badge>
                                            </div>
                                            <h4 className="font-bold line-clamp-2 mb-2">{video.title}</h4>
                                            <p className="text-xs text-muted-foreground mb-4">{video.instructor} • {video.duration}</p>
                                            <Button variant="ghost" size="sm" className="w-full gap-2 group-hover:bg-primary/5 group-hover:text-primary transition-all" asChild>
                                                <a href={video.url} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="w-4 h-4" /> Watch
                                                </a>
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="tests">
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <Search className="w-5 h-5 text-primary" />
                                Practice Tests & Quizzes
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {/* Custom Tests from DB */}
                                {resources.filter(r => r.type === 'TEST').map((res) => (
                                    <Card key={res.id} className="group border-primary/20 bg-primary/5">
                                        <CardContent className="p-4">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge variant="secondary">{res.category || 'Test'}</Badge>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                                    onClick={() => handleDeleteResource(res.id)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                            <h4 className="font-bold line-clamp-2 mb-2">{res.title}</h4>
                                            <p className="text-xs text-muted-foreground mb-4">{res.questions || '50'} Questions • {res.difficulty || 'Medium'}</p>
                                            <Button variant="outline" size="sm" className="w-full gap-2" asChild>
                                                <a href={res.url} target="_blank" rel="noopener noreferrer">
                                                    <LinkIcon className="w-4 h-4" /> Take Test
                                                </a>
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}

                                {curatedTests.map((test) => (
                                    <Card key={test.id} className="group hover:shadow-lg transition-all">
                                        <CardContent className="p-4">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge variant="outline">{test.category}</Badge>
                                                <span className="text-xl">{test.icon}</span>
                                            </div>
                                            <h4 className="font-bold line-clamp-2 mb-2">{test.title}</h4>
                                            <p className="text-xs text-muted-foreground mb-4">{test.questions} Qs • {test.duration}</p>
                                            <Button variant="ghost" size="sm" className="w-full gap-2 group-hover:bg-primary/5 group-hover:text-primary transition-all" asChild>
                                                <a href={test.url} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="w-4 h-4" /> Start Practice
                                                </a>
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </TabsContent>



                    <TabsContent value="sessions">
                        {sessions.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <AnimatePresence mode="popLayout">
                                    {sessions.map((session, index) => (
                                        <motion.div
                                            key={session.id}
                                            layout
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <Card className="group border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border-t-4 border-primary">
                                                <CardContent className="p-6">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                                                            {session.status}
                                                        </Badge>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-red-500 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                                                            onClick={() => handleDeleteSession(session.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>

                                                    <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{session.topic}</h3>
                                                    <div className="space-y-3">
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            <User className="w-4 h-4" />
                                                            <span className="font-medium">{session.mentor}</span>
                                                        </div>
                                                        <div className="flex items-center justify-between pt-4 border-t border-dashed">
                                                            <div className="flex flex-col">
                                                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Date</span>
                                                                <span className="flex items-center gap-1.5 text-sm font-semibold">
                                                                    <Calendar className="w-3.5 h-3.5" /> {session.date}
                                                                </span>
                                                            </div>
                                                            <div className="flex flex-col items-end">
                                                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Time</span>
                                                                <span className="flex items-center gap-1.5 text-sm font-semibold">
                                                                    <Clock className="w-3.5 h-3.5" /> {session.time}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <EmptyState
                                icon={<GraduationCap className="w-12 h-12" />}
                                title="No Sessions Scheduled"
                                description="Start by scheduling a mock interview session for your students."
                                action={<Button onClick={() => setIsSessionDialogOpen(true)}>Schedule Now</Button>}
                            />
                        )}
                    </TabsContent>

                    <TabsContent value="resources">
                        {resources.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <AnimatePresence mode="popLayout">
                                    {resources.map((resource, index) => (
                                        <motion.div
                                            key={resource.id}
                                            layout
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <Card className="group hover:border-primary/50 transition-all duration-300">
                                                <CardContent className="p-4 flex items-center justify-between">
                                                    <div className="flex items-center gap-4 overflow-hidden">
                                                        <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 flex-shrink-0">
                                                            <FileText />
                                                        </div>
                                                        <div className="overflow-hidden">
                                                            <p className="font-bold truncate group-hover:text-primary transition-colors">{resource.title}</p>
                                                            <p className="text-xs text-muted-foreground truncate">{resource.fileUrl}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-red-500 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                                                            onClick={() => handleDeleteResource(resource.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" asChild>
                                                            <a href={resource.fileUrl} target="_blank" rel="noopener noreferrer">
                                                                <Download className="w-4 h-4" />
                                                            </a>
                                                        </Button>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <EmptyState
                                icon={<BookOpen className="w-12 h-12" />}
                                title="No Material Uploaded"
                                description="Upload prep guides and interview questions for students to access."
                                action={<Button onClick={() => setIsResourceDialogOpen(true)}>Upload Material</Button>}
                            />
                        )}
                    </TabsContent>
                </Tabs >
            </div >
        </ >
    );
};

const EmptyState = ({ icon, title, description, action }: any) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed"
    >
        <div className="w-20 h-20 rounded-full bg-background flex items-center justify-center shadow-inner mb-6 text-muted-foreground">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-muted-foreground max-w-sm text-center mb-8">{description}</p>
        {action}
    </motion.div>
);

export default MockPrep;
