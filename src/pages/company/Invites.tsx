import { useEffect, useState } from "react";
import { PageHeader } from "@/components/dashboard/shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Globe, MapPin, Mail, Phone, CheckCircle, Clock, Calendar, Plus, Copy } from "lucide-react";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

// Add missing imports
import { format } from "date-fns";
import { Link } from "react-router-dom";

// Update Interface
interface Invite {
    id: string;
    status: 'ACCEPTED' | 'PENDING' | 'REJECTED';
    createdAt: string;
    college: {
        id: string;
        collegeName: string;
        city?: string;
        state?: string;
        website?: string;
        collegeDrives: Array<{
            drive: {
                id: string;
                driveDate: string;
                status: string;
            }
        }>;
        user: {
            email: string;
            phone?: string;
        };
    };
}

const CompanyInvites = () => {
    const { user } = useAuth();
    const [invites, setInvites] = useState<Invite[]>([]);
    const [loading, setLoading] = useState(true);

    const handleCopyLink = () => {
        const link = `${window.location.origin}/register?role=college&ref=${user?.id}`;
        navigator.clipboard.writeText(link);
        toast.success("Connect link copied to clipboard");
    };

    useEffect(() => {
        const fetchInvites = async () => {
            try {
                const response = await api.get('/company/invites');
                if (response.data.success) {
                    setInvites(response.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch invites", error);
            } finally {
                setLoading(false);
            }
        };
        fetchInvites();
    }, []);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <>
            <PageHeader
                title="College Invites"
                description="View colleges that have invited you to their placement drives."
                action={
                    <Button onClick={handleCopyLink} variant="outline" className="gap-2">
                        <Copy className="w-4 h-4" />
                        Copy Connect Link
                    </Button>
                }
            />

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            ) : (
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                >
                    {invites.length > 0 ? (
                        invites.map((invite) => {
                            const latestDrive = invite.college.collegeDrives?.[0]?.drive;

                            return (
                                <motion.div key={invite.id} variants={item}>
                                    <Card className="h-full hover:shadow-lg transition-shadow duration-200 flex flex-col">
                                        <CardHeader className="pb-3">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="bg-primary/10 p-2.5 rounded-xl">
                                                    <Building2 className="w-6 h-6 text-primary" />
                                                </div>
                                                <Badge
                                                    variant={invite.status === 'ACCEPTED' ? 'default' : 'secondary'}
                                                    className={invite.status === 'ACCEPTED' ? 'bg-green-500 hover:bg-green-600' : ''}
                                                >
                                                    {invite.status === 'ACCEPTED' ? (
                                                        <span className="flex items-center gap-1">
                                                            <CheckCircle className="w-3 h-3" /> Connected
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="w-3 h-3" /> Pending
                                                        </span>
                                                    )}
                                                </Badge>
                                            </div>
                                            <CardTitle className="text-xl font-bold font-display line-clamp-1">
                                                {invite.college.collegeName}
                                            </CardTitle>
                                            <CardDescription className="flex items-center mt-1">
                                                <MapPin className="w-3.5 h-3.5 mr-1" />
                                                {invite.college.city}, {invite.college.state}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4 flex-1 flex flex-col">
                                            <div className="space-y-2 text-sm text-muted-foreground flex-1">
                                                {invite.college.website && (
                                                    <div className="flex items-center gap-2">
                                                        <Globe className="w-4 h-4 text-primary/60" />
                                                        <a
                                                            href={invite.college.website}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="hover:text-primary transition-colors underline-offset-4 hover:underline truncate"
                                                        >
                                                            {invite.college.website.replace(/^https?:\/\//, '')}
                                                        </a>
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-2">
                                                    <Mail className="w-4 h-4 text-primary/60" />
                                                    <span className="truncate">{invite.college.user.email}</span>
                                                </div>
                                                {invite.college.user.phone && (
                                                    <div className="flex items-center gap-2">
                                                        <Phone className="w-4 h-4 text-primary/60" />
                                                        <span>{invite.college.user.phone}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pt-4 mt-auto border-t border-border/50">
                                                {latestDrive ? (
                                                    <div className="space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Drive Status</span>
                                                            <Badge variant="outline" className="capitalize">{latestDrive.status.toLowerCase().replace('_', ' ')}</Badge>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-sm text-primary">
                                                            <Calendar className="w-4 h-4" />
                                                            <span className="font-medium">Live on {format(new Date(latestDrive.driveDate), 'MMM d, yyyy')}</span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <Link to={`/company/drives?openCreate=true&collegeId=${invite.college.id}`} className="block">
                                                        <Button className="w-full bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary shadow-none border-0">
                                                            <Plus className="w-4 h-4 mr-2" />
                                                            Create Drive
                                                        </Button>
                                                    </Link>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            );
                        })
                    ) : (
                        <div className="col-span-full text-center py-12 bg-muted/20 rounded-2xl border border-dashed border-border">
                            <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                            <h3 className="text-lg font-semibold mb-2">No invites yet</h3>
                            <p className="text-muted-foreground">
                                You haven't received any invites from colleges yet.
                            </p>
                        </div>
                    )}
                </motion.div>
            )}
        </>
    );
};

export default CompanyInvites;
