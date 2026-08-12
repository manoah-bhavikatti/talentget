import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Building2, MessageSquare, GraduationCap, Briefcase, Users } from "lucide-react";
import { PageHeader } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";

const AlumniNetwork = () => {
    const { user } = useAuth();
    const [alumniList, setAlumniList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const navigate = useNavigate();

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

    return (
        <>
            <PageHeader
                title="Alumni Network"
                description="Connect with your peers and see where they are working."
                action={
                    <Button
                        onClick={() => navigate(`/alumni/messages`)}
                        className="bg-primary hover:bg-primary/90 text-white"
                    >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Open Messages
                    </Button>
                }
            />

            <div className="space-y-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                        placeholder="Search peers by name, company, or department..."
                        className="pl-10 max-w-xl bg-background/50 backdrop-blur-sm border-primary/20"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                        <p className="text-muted-foreground animate-pulse font-medium">Loading network...</p>
                    </div>
                ) : filteredAlumni.length === 0 ? (
                    <div className="text-center py-20 bg-muted/20 border-2 border-dashed border-muted rounded-3xl">
                        <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                        <p className="text-muted-foreground font-medium">No peers found matching your search.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredAlumni.map((alumni, idx) => (
                            <motion.div
                                key={alumni.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <Card className="group hover:shadow-2xl hover:shadow-glow/20 transition-all duration-300 border-primary/10 overflow-hidden relative">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 group-hover:bg-primary/10 transition-colors" />
                                    <CardContent className="p-6">
                                        <div className="flex items-start gap-4">
                                            <Avatar className="w-16 h-16 ring-4 ring-primary/10 group-hover:ring-primary/20 transition-all">
                                                <AvatarImage src={alumni.avatar} />
                                                <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                                                    {alumni.name?.charAt(0) || 'A'}
                                                </AvatarFallback>
                                            </Avatar>

                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-xl text-foreground group-hover:text-primary transition-colors truncate">
                                                    {alumni.name}
                                                </h3>
                                                <div className="flex flex-col gap-2 mt-2">
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Briefcase className="w-4 h-4 text-primary shrink-0" />
                                                        <span className="font-semibold text-primary/80 truncate">{alumni.designation}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm font-medium text-foreground/70">
                                                        <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                                                        <span className="truncate">{alumni.company}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex flex-wrap gap-2">
                                            <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 border-blue-200/50 hover:bg-blue-500/20 font-bold">
                                                Batch {alumni.batchYear}
                                            </Badge>
                                            <Badge variant="secondary" className="bg-purple-500/10 text-purple-600 border-purple-200/50 hover:bg-purple-500/20 font-semibold">
                                                {alumni.department}
                                            </Badge>
                                        </div>

                                        <div className="mt-6">
                                            <Button
                                                className="w-full bg-primary/5 hover:bg-primary text-primary hover:text-white border-primary/20 transition-all"
                                                variant="outline"
                                                onClick={() => navigate(`/alumni/messages?partnerId=${alumni.userId}`)}
                                            >
                                                <MessageSquare className="w-4 h-4 mr-2" />
                                                Send Private Message
                                            </Button>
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
