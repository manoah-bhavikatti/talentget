import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Search, Building2, MapPin, MessageSquare, GraduationCap, ArrowRight, AppWindow } from "lucide-react";
import { PageHeader } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";

interface Alumni {
    id: string;
    userId: string;
    name: string;
    avatar?: string;
    company?: string;
    designation?: string;
    department?: string;
    batchYear?: number;
    currentCity?: string;
    linkedinUrl?: string;
}

const AlumniNetwork = () => {
    const [alumniList, setAlumniList] = useState<Alumni[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const navigate = useNavigate();
    const { user } = useAuth();
    const rolePrefix = user?.role === "college" ? "college" : "student";

    useEffect(() => {
        const fetchAlumni = async () => {
            try {
                const res = await api.get('/alumni/directory');
                if (res.data.success) {
                    setAlumniList(res.data.data);
                }
            } catch (err) {
                console.error("Failed to fetch alumni", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAlumni();
    }, []);

    const filteredAlumni = alumniList.filter(a =>
        a.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.department?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleMessage = (alumni: Alumni) => {
        navigate(`/${rolePrefix}/messages?partnerId=${alumni.userId}`, {
            state: {
                partner: {
                    id: alumni.userId,
                    name: alumni.name,
                    avatar: alumni.avatar,
                    role: 'ALUMNI',
                    alumniInfo: `${alumni.designation || ''} @ ${alumni.company || ''} (${alumni.batchYear})`
                }
            }
        });
    };

    return (
        <>
            <PageHeader
                title="Alumni Network"
                description="Connect with your seniors, ask for guidance, and view where they are placed."
                action={
                    <Button
                        onClick={() => navigate(`/${rolePrefix}/messages`)}
                        className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        <span className="hidden sm:inline">Open All Chat</span>
                        <span className="sm:hidden">All Chats</span>
                    </Button>
                }
            />

            <div className="space-y-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                        placeholder="Search by company, name, or department..."
                        className="pl-10 w-full lg:max-w-xl"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="text-center py-10">Loading Alumni...</div>
                ) : filteredAlumni.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">No alumni found.</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                        {filteredAlumni.map((alumni, idx) => (
                            <motion.div
                                key={alumni.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <Card className="hover:shadow-md transition-shadow">
                                    <CardContent className="p-4 lg:p-6">
                                        <div className="flex items-start gap-3 lg:gap-4">
                                            <Avatar className="w-14 h-14 lg:w-16 lg:h-16 border-2 border-primary/20 shrink-0">
                                                <AvatarImage src={alumni.avatar} />
                                                <AvatarFallback className="bg-primary/10 text-lg">
                                                    {alumni.name?.charAt(0) || 'A'}
                                                </AvatarFallback>
                                            </Avatar>

                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-base lg:text-lg truncate">{alumni.name}</h3>
                                                <div className="flex items-center gap-1.5 text-sm text-foreground/80 mt-1">
                                                    <Building2 className="w-4 h-4 text-primary shrink-0" />
                                                    <span className="font-medium">{alumni.company || 'Company not set'}</span>
                                                </div>
                                                {alumni.designation && (
                                                    <p className="text-xs text-muted-foreground mt-0.5">{alumni.designation}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <Badge variant="secondary" className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                                Batch {alumni.batchYear}
                                            </Badge>
                                            <Badge variant="secondary" className="bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                                                {alumni.department}
                                            </Badge>
                                            {alumni.currentCity && (
                                                <Badge variant="outline" className="text-muted-foreground">
                                                    📍 {alumni.currentCity}
                                                </Badge>
                                            )}
                                        </div>

                                        <div className="mt-4 lg:mt-6 flex items-center gap-2 lg:gap-3">
                                            <Button
                                                className="flex-1 text-sm"
                                                variant="outline"
                                                onClick={() => handleMessage(alumni)}
                                            >
                                                <MessageSquare className="w-4 h-4 mr-1 lg:mr-2 shrink-0" />
                                                <span className="truncate">Message</span>
                                            </Button>
                                            {alumni.linkedinUrl && (
                                                <Button variant="secondary" size="icon" asChild>
                                                    <a href={alumni.linkedinUrl} target="_blank" rel="noopener noreferrer">
                                                        <AppWindow className="w-4 h-4 text-blue-600" />
                                                    </a>
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default AlumniNetwork;
