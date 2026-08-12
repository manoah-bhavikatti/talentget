import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    CheckCircle,
    XCircle,
    ExternalLink,
    Video,
    FileText,
    Briefcase,
    Upload,
    Search,
    Clock,
    User,
    GraduationCap,
    Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import api from "@/lib/api";

const ManageAlumniResources = () => {
    const [resources, setResources] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    const fetchResources = async () => {
        try {
            setLoading(true);
            const res = await api.get("/college/pending-resources");
            if (res.data.success) {
                setResources(res.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch pending resources", error);
            toast({
                title: "Error",
                description: "Failed to load pending resources",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResources();
    }, []);

    const handleReview = async (id: string, status: "APPROVED" | "REJECTED") => {
        try {
            const res = await api.patch(`/college/review-resource/${id}`, { status });
            if (res.data.success) {
                toast({
                    title: status === "APPROVED" ? "Approved" : "Rejected",
                    description: `Resource has been ${status.toLowerCase()} successfully.`,
                });
                // Keep the post in state if approved, update its status
                if (status === "APPROVED") {
                    setResources(resources.map(r => r.id === id ? { ...r, status: "APPROVED" } : r));
                } else {
                    setResources(resources.filter(r => r.id !== id));
                }
            }
        } catch (error) {
            console.error("Review error", error);
            toast({
                title: "Error",
                description: "Failed to update resource status",
                variant: "destructive"
            });
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case "VIDEO": return <Video className="w-4 h-4" />;
            case "MATERIAL": return <FileText className="w-4 h-4" />;
            case "INTERNSHIP": return <Briefcase className="w-4 h-4" />;
            case "REFERRAL": return <Upload className="w-4 h-4" />;
            default: return <FileText className="w-4 h-4" />;
        }
    };

    const filteredResources = resources.filter(res => {
        const matchesSearch = res.title?.toLowerCase().includes(search.toLowerCase()) ||
            res.alumni?.user?.name?.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === "all" || res.type === filter;
        return matchesSearch && matchesFilter;
    });

    return (
        <>
            <div className="p-4 md:p-8 space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manage Alumni Posts</h1>
                        <p className="text-muted-foreground mt-1">Review and approve resources shared by alumni before students can see them.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="px-3 py-1 bg-primary/5 border-primary/20 text-primary">
                            {resources.filter(r => r.status === 'PENDING').length} Pending Review
                        </Badge>
                        <Badge variant="outline" className="px-3 py-1 bg-green-500/5 border-green-500/20 text-green-500">
                            {resources.filter(r => r.status === 'APPROVED').length} Approved
                        </Badge>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4 items-center bg-card/50 p-4 rounded-2xl border border-border/50 backdrop-blur-sm">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by title or alumni name..."
                            className="pl-10 bg-background/50 border-border/50"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                        {["all", "VIDEO", "MATERIAL", "INTERNSHIP", "REFERRAL"].map((f) => (
                            <Button
                                key={f}
                                variant={filter === f ? "default" : "outline"}
                                size="sm"
                                className="rounded-full px-4"
                                onClick={() => setFilter(f)}
                            >
                                {f.charAt(0) + f.slice(1).toLowerCase()}
                            </Button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-[350px] bg-muted animate-pulse rounded-2xl" />
                        ))}
                    </div>
                ) : filteredResources.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence>
                            {filteredResources.map((res) => (
                                <motion.div
                                    key={res.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                >
                                    <Card className="h-full border-border/50 shadow-lg hover:shadow-xl transition-all group overflow-hidden flex flex-col">
                                        <div className="aspect-video bg-muted relative overflow-hidden">
                                            {res.thumbnail ? (
                                                <img src={res.thumbnail} alt={res.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-primary/5">
                                                    <GraduationCap className="w-12 h-12 text-primary/20" />
                                                </div>
                                            )}
                                            <Badge className="absolute top-3 left-3 bg-background/80 backdrop-blur-md text-foreground border-border/50 flex items-center gap-1.5 shadow-sm">
                                                {getTypeIcon(res.type)}
                                                {res.type}
                                            </Badge>
                                            {res.status === 'APPROVED' && (
                                                <Badge className="absolute top-3 right-3 bg-green-500/80 backdrop-blur-md text-white border-none flex items-center gap-1.5 shadow-sm">
                                                    <CheckCircle className="w-3 h-3" />
                                                    Approved
                                                </Badge>
                                            )}
                                        </div>
                                        <CardHeader className="space-y-1">
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(res.createdAt).toLocaleDateString()}
                                                <span className="mx-1">•</span>
                                                <Badge variant="secondary" className="text-[10px] h-4 bg-primary/10 text-primary border-none">{res.category}</Badge>
                                            </div>
                                            <CardTitle className="text-xl line-clamp-1 group-hover:text-primary transition-colors">{res.title}</CardTitle>
                                            <CardDescription className="line-clamp-2 min-h-[40px]">{res.description}</CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex-1">
                                            <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
                                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 overflow-hidden">
                                                    {res.alumni?.user?.avatar ? (
                                                        <img src={res.alumni.user.avatar} className="w-full h-full object-cover" />
                                                    ) : <User className="w-4 h-4 text-primary" />}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-semibold truncate text-foreground/80">From {res.alumni?.user?.name || 'Alumnus'}</p>
                                                    <p className="text-[10px] text-muted-foreground truncate">{res.alumni?.company || 'Alumni Network'}</p>
                                                </div>
                                            </div>

                                            {res.url && (
                                                <a
                                                    href={res.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="mt-4 flex items-center gap-2 text-xs text-primary hover:underline font-medium bg-primary/5 w-fit px-3 py-1.5 rounded-full"
                                                >
                                                    <ExternalLink className="w-3 h-3" />
                                                    View Source Resource
                                                </a>
                                            )}
                                        </CardContent>
                                        <CardFooter className="grid grid-cols-2 gap-3 pt-4 border-t border-border/50 mt-auto">
                                            {res.status === 'PENDING' ? (
                                                <>
                                                    <Button
                                                        variant="outline"
                                                        className="w-full border-red-500/20 text-red-500 hover:bg-red-500/10 hover:border-red-500 shadow-sm"
                                                        onClick={() => handleReview(res.id, "REJECTED")}
                                                    >
                                                        <XCircle className="w-4 h-4 mr-2" />
                                                        Reject
                                                    </Button>
                                                    <Button
                                                        className="w-full shadow-lg shadow-primary/20"
                                                        onClick={() => handleReview(res.id, "APPROVED")}
                                                    >
                                                        <CheckCircle className="w-4 h-4 mr-2" />
                                                        Approve
                                                    </Button>
                                                </>
                                            ) : (
                                                <div className="col-span-2 flex items-center justify-center py-2.5 bg-green-500/5 rounded-xl border border-green-500/20">
                                                    <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                                                    <span className="text-sm font-semibold text-green-500">Live on Platform</span>
                                                </div>
                                            )}
                                        </CardFooter>
                                    </Card>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 bg-card/30 rounded-3xl border border-dashed border-border/50">
                        <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle className="w-10 h-10 text-primary opacity-20" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">All Caught Up!</h3>
                        <p className="text-muted-foreground text-center max-w-md">There are no pending resources from alumni to review at the moment.</p>
                    </div>
                )}
            </div>
        </>
    );
};

export default ManageAlumniResources;
