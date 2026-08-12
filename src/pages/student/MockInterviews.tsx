import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Video, Star, Calendar, Clock,
    User, BookOpen, CheckCircle,
    AlertCircle, PlayCircle, Download, Loader2,
    ExternalLink, FileText, Award, GraduationCap
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import api from "@/lib/api";

// Real curated video resources for engineering students
const videoResources = [
    {
        id: "v1",
        title: "Data Structures & Algorithms - Complete Course",
        instructor: "Abdul Bari",
        platform: "YouTube",
        duration: "12 hrs",
        thumbnail: "https://img.youtube.com/vi/0IAPZzGSbME/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O",
        category: "DSA",
        rating: 4.9,
    },
    {
        id: "v2",
        title: "Operating Systems - Gate Smashers",
        instructor: "Gate Smashers",
        platform: "YouTube",
        duration: "8 hrs",
        thumbnail: "https://img.youtube.com/vi/bkSWJJZNgf8/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p",
        category: "Operating Systems",
        rating: 4.8,
    },
    {
        id: "v3",
        title: "DBMS - Database Management Systems",
        instructor: "Gate Smashers",
        platform: "YouTube",
        duration: "6 hrs",
        thumbnail: "https://img.youtube.com/vi/kBdlM6hNDAE/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8CuViBRNT7kla1r-I",
        category: "DBMS",
        rating: 4.7,
    },
    {
        id: "v4",
        title: "Computer Networks - Complete Playlist",
        instructor: "Gate Smashers",
        platform: "YouTube",
        duration: "10 hrs",
        thumbnail: "https://img.youtube.com/vi/JFF2vJaN0Cw/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_",
        category: "Networking",
        rating: 4.8,
    },
    {
        id: "v5",
        title: "Aptitude & Reasoning for Placements",
        instructor: "CareerRide",
        platform: "YouTube",
        duration: "5 hrs",
        thumbnail: "https://img.youtube.com/vi/GO5ajwbFqVQ/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PL8p2I9GklV47dMl0dRFlSEnzz8GFbAZGG",
        category: "Aptitude",
        rating: 4.6,
    },
    {
        id: "v6",
        title: "System Design Fundamentals",
        instructor: "Gaurav Sen",
        platform: "YouTube",
        duration: "7 hrs",
        thumbnail: "https://img.youtube.com/vi/xpDnVSmNFX0/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX",
        category: "System Design",
        rating: 4.9,
    },
    {
        id: "v7",
        title: "Discrete Mathematics for GATE",
        instructor: "Knowledge Gate",
        platform: "YouTube",
        duration: "9 hrs",
        thumbnail: "https://img.youtube.com/vi/p2b2Zhb1q2I/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLmXKhU9FNesSFvj6gASKR0Nsqa7KlkB30",
        category: "Mathematics",
        rating: 4.7,
    },
    {
        id: "v8",
        title: "Soft Skills & Interview Communication",
        instructor: "TalentSprint",
        platform: "YouTube",
        duration: "3 hrs",
        thumbnail: "https://img.youtube.com/vi/HGmGDo8lrlQ/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLQ-vJ3UqU9XSZrlwYbViiFDqsrTj4o0bL",
        category: "Soft Skills",
        rating: 4.5,
    },
    {
        id: "v9",
        title: "Object Oriented Programming in Java",
        instructor: "Kunal Kushwaha",
        platform: "YouTube",
        duration: "11 hrs",
        thumbnail: "https://img.youtube.com/vi/BSVKUk58K6U/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PL9gnSGHSqcno1G3XjUbwzXHL8_EttOuKk",
        category: "OOP",
        rating: 4.9,
    },
    {
        id: "v10",
        title: "Theory of Computation - GATE CS",
        instructor: "Neso Academy",
        platform: "YouTube",
        duration: "6 hrs",
        thumbnail: "https://img.youtube.com/vi/58N2N7zJGrQ/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRgp46KUv4ZY69yXmpwKOIev",
        category: "TOC",
        rating: 4.6,
    },
    {
        id: "v11",
        title: "Compiler Design - Full Course",
        instructor: "Gate Smashers",
        platform: "YouTube",
        duration: "5 hrs",
        thumbnail: "https://img.youtube.com/vi/nbN3IS0eOIo/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiEKtKSIHYusizkESC42diyc",
        category: "Compiler Design",
        rating: 4.7,
    },
    {
        id: "v12",
        title: "Digital Logic Design for GATE",
        instructor: "Neso Academy",
        platform: "YouTube",
        duration: "8 hrs",
        thumbnail: "https://img.youtube.com/vi/M0mx8S05v60/hqdefault.jpg",
        url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm",
        category: "Digital Electronics",
        rating: 4.8,
    },
];

// Real test/exam resources
const testResources = [
    {
        id: "t1",
        title: "GATE CS 2025 — Full Mock Test Series",
        description: "120 questions covering all GATE CS topics. Includes previous year patterns and new syllabus questions.",
        questions: 120,
        duration: "180 min",
        difficulty: "Hard",
        category: "GATE",
        url: "https://practicepaper.in/gate-cs",
        icon: "🎯",
    },
    {
        id: "t2",
        title: "GATE CS — Subject-wise Practice (OS, DBMS, CN, TOC)",
        description: "Topic-wise question bank of 500+ previous year GATE questions with detailed solutions.",
        questions: 500,
        duration: "Self-paced",
        difficulty: "Medium-Hard",
        category: "GATE",
        url: "https://www.geeksforgeeks.org/gate-cs-notes-gq/",
        icon: "📚",
    },
    {
        id: "t3",
        title: "TCS NQT — National Qualifier Test Practice",
        description: "Covers Aptitude, Reasoning, Verbal, and Coding sections as per TCS NQT pattern.",
        questions: 80,
        duration: "120 min",
        difficulty: "Medium",
        category: "Placement",
        url: "https://www.freshersnow.com/tcs-nqt-mock-test/",
        icon: "💼",
    },
    {
        id: "t4",
        title: "Infosys InfyTQ Certification Test",
        description: "Practice questions for Infosys InfyTQ including Python, Java, and DBMS concepts.",
        questions: 60,
        duration: "90 min",
        difficulty: "Medium",
        category: "Placement",
        url: "https://infytq.infosys.com/",
        icon: "🏢",
    },
    {
        id: "t5",
        title: "Wipro NLTH — National Level Talent Hunt",
        description: "Full-length mock test covering Aptitude, Written Communication, and Essay Writing as per Wipro pattern.",
        questions: 85,
        duration: "100 min",
        difficulty: "Easy-Medium",
        category: "Placement",
        url: "https://www.freshersnow.com/wipro-online-test/",
        icon: "🖥️",
    },
    {
        id: "t6",
        title: "Engineering Mathematics — GATE Level Test",
        description: "Calculus, Linear Algebra, Probability, Discrete Maths — all topics covered with 100 MCQs.",
        questions: 100,
        duration: "150 min",
        difficulty: "Hard",
        category: "GATE",
        url: "https://www.geeksforgeeks.org/engineering-mathematics-gate/",
        icon: "🧮",
    },
];

interface DbResource {
    id: string;
    type: 'VIDEO' | 'TEST' | 'MATERIAL' | string;
    title: string;
    url: string;
    instructor?: string;
    platform?: string;
    duration?: string;
    thumbnail?: string;
    category?: string;
    rating?: number;
    description?: string;
    questions?: number;
    difficulty?: string;
    alumniId?: string | null;
    alumni?: {
        user?: { name?: string; avatar?: string };
        company?: string;
    };
}

interface MockSession {
    id: string;
    topic: string;
    mentor: string;
    date: string;
    time: string;
    status: string;
    rating?: number;
}

const MockInterviews = () => {
    const [sessions, setSessions] = useState<MockSession[]>([]);
    const [dbResources, setDbResources] = useState<DbResource[]>([]);
    const [loading, setLoading] = useState(true);

    const [allVideos, setAllVideos] = useState([...videoResources]);
    const [allTests, setAllTests] = useState([...testResources]);
    const [allMaterials, setAllMaterials] = useState<DbResource[]>([]);
    const [alumniResources, setAlumniResources] = useState<DbResource[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/students/mock-sessions');
                if (res.data.success) {
                    const fetchedSessions: MockSession[] = res.data.data.sessions || [];
                    const fetchedResources: DbResource[] = res.data.data.resources || [];

                    setSessions(fetchedSessions);
                    setDbResources(fetchedResources);

                    // Sort resources into categories
                    const videosFromDb = fetchedResources.filter(r => r.type === 'VIDEO').map(r => ({
                        id: r.id,
                        title: r.title,
                        instructor: r.instructor || 'College Mentor',
                        platform: 'College Portal',
                        duration: r.duration || 'N/A',
                        thumbnail: r.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60',
                        url: r.url,
                        category: r.category || 'General',
                        rating: r.rating || 5.0,
                        isCustom: true
                    }));

                    const testsFromDb = fetchedResources.filter(r => r.type === 'TEST').map(r => ({
                        id: r.id,
                        title: r.title,
                        description: r.description || 'Practice test shared by your college.',
                        questions: r.questions || 50,
                        duration: r.duration || '60 min',
                        difficulty: r.difficulty || 'Medium',
                        category: r.category || 'Placement',
                        url: r.url,
                        icon: "📝",
                        isCustom: true
                    }));

                    const materialsFromDb = fetchedResources.filter(r => r.type === 'MATERIAL');
                    const alumniFromDb = fetchedResources.filter(r => r.alumniId !== null);

                    setAllVideos([...videosFromDb, ...videoResources]);
                    setAllTests([...testsFromDb, ...testResources]);
                    setAllMaterials(materialsFromDb);
                    setAlumniResources(alumniFromDb);
                }
            } catch (err) {
                console.error("Failed to fetch prep data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </>
        );
    }

    return (
        <>
            <PageHeader
                title="Resources & Learning Hub"
                description="Free video lectures, practice tests, and study materials to ace your placements and GATE."
            />

            <Tabs defaultValue="videos" className="w-full">
                <TabsList className="flex w-full overflow-x-auto snap-x snap-mandatory lg:grid lg:w-full lg:max-w-[800px] lg:grid-cols-5 mb-6 lg:mb-8 bg-muted/50 p-1 border gap-1">
                    <TabsTrigger value="videos" className="whitespace-nowrap flex-shrink-0">📹 Videos ({allVideos.length})</TabsTrigger>
                    <TabsTrigger value="tests" className="whitespace-nowrap flex-shrink-0">📝 Tests ({allTests.length})</TabsTrigger>
                    <TabsTrigger value="sessions" className="whitespace-nowrap flex-shrink-0">🎤 Sessions ({sessions.length})</TabsTrigger>
                    <TabsTrigger value="materials" className="whitespace-nowrap flex-shrink-0">📄 Materials ({allMaterials.length})</TabsTrigger>
                    <TabsTrigger value="alumni" className="whitespace-nowrap flex-shrink-0">🎓 Alumni ({alumniResources.length})</TabsTrigger>
                </TabsList>

                {/* VIDEO RESOURCES TAB */}
                <TabsContent value="videos">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                        {allVideos.map((video, idx) => (
                            <motion.div
                                key={video.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-md">
                                    <div className="relative overflow-hidden">
                                        <img
                                            src={video.thumbnail}
                                            alt={video.title}
                                            className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                                            loading="lazy"
                                        />
                                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <PlayCircle className="w-12 h-12 text-white" />
                                        </div>
                                        <Badge className="absolute top-2 left-2 bg-black/70 text-white border-0">
                                            {video.category}
                                        </Badge>
                                        <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground border-0">
                                            {video.duration}
                                        </Badge>
                                    </div>
                                    <CardContent className="p-4">
                                        <h3 className="font-bold text-sm mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                                            {video.title}
                                        </h3>
                                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                                            <span className="flex items-center gap-1">
                                                <User className="w-3 h-3" /> {video.instructor}
                                            </span>
                                            <span className="flex items-center gap-1 text-yellow-500 font-bold">
                                                <Star className="w-3 h-3" fill="currentColor" /> {video.rating}
                                            </span>
                                        </div>
                                        <a href={video.url} target="_blank" rel="noopener noreferrer">
                                            <Button className="w-full" size="sm">
                                                <ExternalLink className="w-3.5 h-3.5 mr-2" />
                                                Watch Now
                                            </Button>
                                        </a>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </TabsContent>

                {/* TESTS TAB */}
                <TabsContent value="tests">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                        {allTests.map((test, idx) => (
                            <motion.div
                                key={test.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-md h-full flex flex-col">
                                    <CardContent className="p-6 flex flex-col flex-1">
                                        <div className="flex items-start justify-between mb-3">
                                            <span className="text-3xl">{test.icon}</span>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    test.difficulty === "Hard"
                                                        ? "border-red-200 bg-red-50 text-red-700"
                                                        : test.difficulty === "Medium-Hard"
                                                            ? "border-orange-200 bg-orange-50 text-orange-700"
                                                            : test.difficulty === "Medium"
                                                                ? "border-yellow-200 bg-yellow-50 text-yellow-700"
                                                                : "border-green-200 bg-green-50 text-green-700"
                                                }
                                            >
                                                {test.difficulty}
                                            </Badge>
                                        </div>
                                        <h3 className="font-bold text-base mb-2 group-hover:text-primary transition-colors">
                                            {test.title}
                                        </h3>
                                        <p className="text-sm text-muted-foreground mb-4 flex-1">
                                            {test.description}
                                        </p>
                                        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                                            <span className="flex items-center gap-1">
                                                <FileText className="w-3.5 h-3.5" /> {test.questions} Qs
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5" /> {test.duration}
                                            </span>
                                            <Badge variant="secondary" className="text-[10px]">
                                                {test.category}
                                            </Badge>
                                        </div>
                                        <a href={test.url} target="_blank" rel="noopener noreferrer">
                                            <Button className="w-full" variant="outline" size="sm">
                                                <Award className="w-3.5 h-3.5 mr-2" />
                                                Start Test
                                            </Button>
                                        </a>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </TabsContent>

                {/* MOCK SESSIONS TAB (from college) */}
                <TabsContent value="sessions">
                    {sessions.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {sessions.map((session) => (
                                <Card key={session.id} className="border-l-4 border-l-primary shadow-md">
                                    <CardContent className="p-4 lg:p-5">
                                        <div className="flex justify-between items-start mb-4">
                                            <Badge
                                                variant={session.status === 'AVAILABLE' ? 'default' : 'secondary'}
                                                className={session.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' : ''}
                                            >
                                                {session.status}
                                            </Badge>
                                            <span className="flex items-center gap-1 text-yellow-500 font-bold text-sm">
                                                <Star size={14} fill="currentColor" /> {session.rating || 5.0}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold mb-1">{session.topic}</h3>
                                        <p className="text-sm text-gray-500 mb-4 flex items-center gap-1">
                                            <User size={14} /> {session.mentor}
                                        </p>
                                        <div className="flex items-center justify-between text-xs text-gray-600 font-medium">
                                            <span className="flex items-center gap-1"><Calendar size={12} /> {session.date}</span>
                                            <span className="flex items-center gap-1"><Clock size={12} /> {session.time}</span>
                                        </div>
                                        <Button className="w-full mt-4" disabled={session.status !== 'AVAILABLE'}>
                                            {session.status === 'AVAILABLE' ? 'Book Session' : 'Already Booked'}
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <Card className="bg-muted/50 border-dashed py-12">
                            <CardContent className="flex flex-col items-center text-center">
                                <Calendar className="w-12 h-12 text-muted-foreground/30 mb-4" />
                                <p className="font-medium text-muted-foreground">No mock sessions scheduled by your college yet.</p>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>

                {/* STUDY MATERIALS TAB (from college) */}
                <TabsContent value="materials">
                    {allMaterials.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {allMaterials.map((res) => (
                                <a
                                    key={res.id}
                                    href={res.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-4 p-4 bg-card border rounded-xl hover:shadow-lg hover:border-primary/30 transition-all group"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 flex-shrink-0">
                                        <FileText />
                                    </div>
                                    <div className="overflow-hidden flex-1">
                                        <p className="font-bold truncate group-hover:text-primary transition-colors">{res.title}</p>
                                        <p className="text-xs text-muted-foreground truncate">{res.category || 'Shared by your college'}</p>
                                    </div>
                                    <Download className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                                </a>
                            ))}
                        </div>
                    ) : (
                        <Card className="bg-muted/50 border-dashed py-12">
                            <CardContent className="flex flex-col items-center text-center">
                                <BookOpen className="w-12 h-12 text-muted-foreground/30 mb-4" />
                                <p className="font-medium text-muted-foreground">No study materials shared by your college yet.</p>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>
                {/* ALUMNI HUB TAB */}
                <TabsContent value="alumni">
                    <div className="space-y-6">
                        <div className="bg-primary/5 p-4 lg:p-6 rounded-2xl border border-primary/10 mb-6 lg:mb-8">
                            <div className="flex flex-col md:flex-row items-center gap-4 lg:gap-6">
                                <div className="p-4 bg-primary/10 rounded-2xl">
                                    <GraduationCap className="w-10 h-10 text-primary" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold mb-1">Peer Insights & Resources</h2>
                                    <p className="text-sm text-muted-foreground">Resources shared by your alumni who are currently working in top companies. Real-world insights and materials.</p>
                                </div>
                            </div>
                        </div>

                        {alumniResources.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                                {alumniResources.map((res, idx) => (
                                    <motion.div
                                        key={res.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <Card className="h-full border-border/50 shadow-md hover:shadow-xl transition-all group flex flex-col">
                                            <div className="aspect-video bg-muted relative overflow-hidden">
                                                {res.thumbnail ? (
                                                    <img src={res.thumbnail} alt={res.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-primary/5">
                                                        <GraduationCap className="w-12 h-12 text-primary/10" />
                                                    </div>
                                                )}
                                                <Badge className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-white border-0">
                                                    {res.type}
                                                </Badge>
                                            </div>
                                            <CardHeader className="p-4 pb-2">
                                                <Badge variant="secondary" className="w-fit text-[10px] mb-2">{res.category}</Badge>
                                                <CardTitle className="text-base line-clamp-1">{res.title}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="p-4 pt-0 flex-1">
                                                <p className="text-xs text-muted-foreground line-clamp-2 mb-4">{res.description}</p>
                                                <div className="flex items-center gap-3 p-2 rounded-lg bg-primary/5 border border-primary/10">
                                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
                                                        {res.alumni?.user?.avatar ? (
                                                            <img src={res.alumni.user.avatar} className="w-full h-full object-cover" />
                                                        ) : <User className="w-4 h-4 text-primary" />}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-bold truncate">From {res.alumni?.user?.name || 'Alumnus'}</p>
                                                        <p className="text-[9px] text-muted-foreground truncate">{res.alumni?.company || 'Alumni Network'}</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                            <div className="p-4 pt-0">
                                                <a href={res.url} target="_blank" rel="noopener noreferrer">
                                                    <Button className="w-full h-8 text-xs" variant="outline">
                                                        <ExternalLink className="w-3 h-3 mr-2" />
                                                        Access Resource
                                                    </Button>
                                                </a>
                                            </div>
                                        </Card>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border/50">
                                <div className="p-4 bg-background rounded-full mb-4">
                                    <BookOpen className="w-8 h-8 text-muted-foreground/30" />
                                </div>
                                <h3 className="text-lg font-semibold text-muted-foreground">Alumni Hub is empty</h3>
                                <p className="text-sm text-muted-foreground/60">No resources have been shared by alumni yet.</p>
                            </div>
                        )}
                    </div>
                </TabsContent>
            </Tabs>
        </>
    );
};

export default MockInterviews;
