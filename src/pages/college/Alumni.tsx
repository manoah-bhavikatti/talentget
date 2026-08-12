import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Building2, MessageSquare, AppWindow, Users, GraduationCap, Briefcase } from "lucide-react";
import { PageHeader } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";

const CollegeAlumni = () => {
    const { user } = useAuth();
    const { toast } = useToast();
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
                title="Manage Alumni Network"
                description="View and connect with registered alumni from your college."
                action={
                    <Button
                        onClick={() => navigate(`/college/messages`)}
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Open Alumni Group Chat
                    </Button>
                }
            />

            {user?.profile?.inviteCode && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="p-6 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex flex-col gap-4 mb-8"
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-lg font-semibold font-display text-purple-600 mb-1 flex items-center gap-2">
                                <GraduationCap className="w-5 h-5" />
                                Unique Alumni Invite Link
                            </h2>
                            <p className="text-sm text-foreground/80">Only alumni who register using this specific link will be verified and added to your college's ecosystem directly.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 bg-background p-2 rounded-lg border border-border">
                        <code className="text-xs font-mono flex-1 px-2 truncate cursor-text select-all">
                            {window.location.origin}/register?role=alumni&code={user.profile.inviteCode}
                        </code>
                        <Button
                            size="sm"
                            variant="secondary"
                            className="hover:bg-purple-100 dark:hover:bg-purple-900/20"
                            onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/register?role=alumni&code=${user.profile.inviteCode}`);
                                toast({
                                    title: "Link Copied!",
                                    description: "Alumni invite link copied to clipboard. Share this with your alumni!"
                                });
                            }}
                        >
                            Copy Link
                        </Button>
                    </div>
                </motion.div>
            )}

            <div className="space-y-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                        placeholder="Search by company, name, or department..."
                        className="pl-10 max-w-xl"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="text-center py-10">Loading Alumni...</div>
                ) : filteredAlumni.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">No alumni registered yet. Share the invite link from your Dashboard!</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredAlumni.map((alumni, idx) => (
                            <motion.div
                                key={alumni.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <Card className="hover:shadow-md transition-shadow">
                                    <CardContent className="p-6">
                                        <div className="flex items-start gap-4">
                                            <Avatar className="w-16 h-16 border-2 border-primary/20">
                                                <AvatarImage src={alumni.avatar} />
                                                <AvatarFallback className="bg-primary/10 text-lg">
                                                    {alumni.name?.charAt(0) || 'A'}
                                                </AvatarFallback>
                                            </Avatar>

                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-xl text-foreground mb-1">{alumni.name}</h3>
                                                <div className="flex flex-col gap-1 mt-2">
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Briefcase className="w-4 h-4 text-primary shrink-0" />
                                                        <span className="font-semibold text-primary">{alumni.designation}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm font-medium text-foreground/90">
                                                        <Building2 className="w-4 h-4 text-foreground/60 shrink-0" />
                                                        <span className="px-2 py-0.5 bg-accent/50 rounded border border-border/50 break-words line-clamp-2">
                                                            {alumni.company}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-5 flex flex-wrap gap-2">
                                            <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 font-bold px-3 py-1">
                                                Batch {alumni.batchYear}
                                            </Badge>
                                            <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 font-medium px-3 py-1">
                                                {alumni.department}
                                            </Badge>
                                        </div>

                                        <div className="mt-6 flex items-center gap-3">
                                            <Button
                                                className="flex-1"
                                                variant="outline"
                                                onClick={() => navigate(`/college/messages?partnerId=${alumni.userId}`, {
                                                    state: {
                                                        partner: {
                                                            id: alumni.userId,
                                                            name: alumni.name,
                                                            avatar: alumni.avatar,
                                                            role: 'ALUMNI',
                                                            alumniInfo: `${alumni.designation || ''} @ ${alumni.company || ''} (${alumni.batchYear})`
                                                        }
                                                    }
                                                })}
                                            >
                                                <MessageSquare className="w-4 h-4 mr-2" />
                                                Message (1v1)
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

export default CollegeAlumni;
