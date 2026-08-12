import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Building2,
    MessageSquare,
    Briefcase,
    Plus,
    Clock,
    ExternalLink,
    Send,
    Loader2
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { formatDistanceToNow } from "date-fns";

const AlumniOpportunities = () => {
    const { user } = useAuth();
    const [opportunities, setOpportunities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPosting, setIsPosting] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    
    // Form state for new opportunity
    const [newOpportunity, setNewOpportunity] = useState({
        title: "",
        company: "",
        location: "",
        description: "",
        url: ""
    });

    const navigate = useNavigate();

    const fetchOpportunities = async () => {
        setLoading(true);
        try {
            const res = await api.get('/alumni/shared-resources?type=REFERRAL');
            if (res.data.success) {
                setOpportunities(res.data.data);
            }
        } catch (err) {
            console.error("Failed to fetch opportunities", err);
            toast.error("Failed to load opportunities");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOpportunities();
    }, []);

    const handlePostOpportunity = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsPosting(true);
        try {
            const res = await api.post('/alumni/share-resource', {
                ...newOpportunity,
                type: 'REFERRAL',
                category: 'Career Advice',
                instructor: user?.name,
                thumbnail: '',
                duration: ''
            });

            if (res.data.success) {
                toast.success("Submitted! Your post will be live after TPO approval.");
                setIsDialogOpen(false);
                setNewOpportunity({ title: "", company: "", location: "", description: "", url: "" });
                fetchOpportunities();
            }
        } catch (err) {
            toast.error("Failed to post opportunity");
            console.error(err);
        } finally {
            setIsPosting(false);
        }
    };

    return (
        <>
            <PageHeader
                title="Career Opportunities"
                description="Explore job openings and referral opportunities shared by your alumni network."
                action={
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
                                <Plus className="w-4 h-4 mr-2" />
                                Post Opportunity
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <form onSubmit={handlePostOpportunity}>
                                <DialogHeader>
                                    <DialogTitle>Share an Opportunity</DialogTitle>
                                    <DialogDescription>
                                        Post a job opening or referral opportunity for fellow alumni.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title">Job Title</Label>
                                            <Input
                                                id="title"
                                                placeholder="e.g. Senior Developer"
                                                required
                                                value={newOpportunity.title}
                                                onChange={(e) => setNewOpportunity({ ...newOpportunity, title: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="company">Company</Label>
                                            <Input
                                                id="company"
                                                placeholder="e.g. Google"
                                                required
                                                value={newOpportunity.company}
                                                onChange={(e) => setNewOpportunity({ ...newOpportunity, company: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="location">Location</Label>
                                        <Input
                                            id="location"
                                            placeholder="e.g. Remote / Bangalore"
                                            required
                                            value={newOpportunity.location}
                                            onChange={(e) => setNewOpportunity({ ...newOpportunity, location: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="url">Application Link / Info URL</Label>
                                        <Input
                                            id="url"
                                            type="url"
                                            placeholder="https://company.com/jobs/..."
                                            required
                                            value={newOpportunity.url}
                                            onChange={(e) => setNewOpportunity({ ...newOpportunity, url: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="description">Description / Referral Instructions</Label>
                                        <Textarea
                                            id="description"
                                            placeholder="Briefly describe the role or how to ask for a referral..."
                                            required
                                            value={newOpportunity.description}
                                            onChange={(e) => setNewOpportunity({ ...newOpportunity, description: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={isPosting} className="w-full">
                                        {isPosting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                                        Post to Network
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                }
            />

            <div className="space-y-6">
                <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-4 flex items-start gap-4 mb-6">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="font-bold text-blue-900">High-Trust Network</h4>
                        <p className="text-sm text-blue-700/80">Every opportunity posted here is reviewed by your college Training and Placement Officer (TPO) before going live to ensure the best quality and safety for our community.</p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="w-12 h-12 text-primary animate-spin" />
                        <p className="text-muted-foreground font-medium">Loading opportunities...</p>
                    </div>
                ) : opportunities.length === 0 ? (
                    <Card className="border-dashed border-2 py-20 bg-muted/20">
                        <CardContent className="text-center">
                            <Briefcase className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                            <h3 className="text-lg font-bold mb-2">No Opportunities Yet</h3>
                            <p className="text-muted-foreground max-w-sm mx-auto mb-6">
                                Be the first to share a job opening or referral opportunity with your fellow alumni!
                            </p>
                            <Button onClick={() => setIsDialogOpen(true)} variant="outline">
                                <Plus className="w-4 h-4 mr-2" />
                                Post First Opportunity
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {opportunities.map((opp, idx) => (
                            <motion.div
                                key={opp.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                            >
                                <Card className={`overflow-hidden border-primary/10 hover:shadow-xl transition-all h-full flex flex-col ${opp.status === 'PENDING' ? 'opacity-70 bg-muted/5' : ''}`}>
                                    <CardHeader className="bg-muted/30 pb-4 relative">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <CardTitle className="text-xl font-bold text-primary">{opp.title}</CardTitle>
                                                    {opp.status === 'APPROVED' && (
                                                        <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-[10px] h-5">
                                                            TPO Verified
                                                        </Badge>
                                                    )}
                                                    {opp.status === 'PENDING' && (
                                                        <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20 text-[10px] h-5">
                                                            Pending Approval
                                                        </Badge>
                                                    )}
                                                </div>
                                                <CardDescription className="flex items-center gap-1 font-medium">
                                                    <Building2 className="w-3.5 h-3.5" />
                                                    {opp.company} • {opp.location}
                                                </CardDescription>
                                            </div>
                                            <Badge variant="outline" className="bg-background border-primary/20 text-primary">
                                                Referral
                                            </Badge>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-6 flex-1 flex flex-col">
                                        <p className="text-sm text-foreground/80 line-clamp-3 mb-6 flex-1">
                                            {opp.description}
                                        </p>

                                        <div className="flex items-center justify-between pt-4 border-t border-border/50">
                                            <div className="flex items-center gap-2">
                                                <Avatar className="w-8 h-8">
                                                    <AvatarImage src={opp.author?.avatar} />
                                                    <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-bold">
                                                        {opp.author?.name?.charAt(0) || 'A'}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="text-[11px]">
                                                    <p className="font-bold leading-none text-foreground">{opp.author?.name}</p>
                                                    <p className="text-muted-foreground mt-0.5 flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {opp.createdAt ? formatDistanceToNow(new Date(opp.createdAt)) + " ago" : "Recently"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Button size="sm" variant="ghost" asChild className="hover:bg-primary/5" disabled={opp.status === 'PENDING'}>
                                                    <a href={opp.url} target="_blank" rel="noopener noreferrer">
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    className="bg-primary text-white"
                                                    disabled={opp.status === 'PENDING'}
                                                    onClick={() => navigate(`/alumni/messages?partnerId=${opp.userId}`)}
                                                >
                                                    <MessageSquare className="w-4 h-4 mr-2" />
                                                    Contact
                                                </Button>
                                            </div>
                                        </div>
                                        {opp.status === 'PENDING' && (
                                            <p className="text-[10px] text-yellow-600 font-medium mt-3 bg-yellow-500/5 p-2 rounded-lg text-center">
                                                This post is only visible to you until the TPO approves it.
                                            </p>
                                        )}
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

export default AlumniOpportunities;
