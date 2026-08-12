import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    PlusCircle,
    Video,
    FileText,
    Briefcase,
    Link as LinkIcon,
    Upload,
    ArrowLeft,
    CheckCircle2,
    Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";

const ShareResource = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        title: "",
        type: "VIDEO",
        category: "DSA",
        description: "",
        url: "",
        instructor: "",
        thumbnail: "",
        duration: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post("/alumni/share-resource", formData);
            if (res.data.success) {
                setSuccess(true);
                toast({
                    title: "Resource Shared!",
                    description: "Your contribution has been sent to the TPO for approval.",
                });
            }
        } catch (error: any) {
            console.error("Failed to share resource", error);
            toast({
                title: "Error",
                description: error.response?.data?.message || "Failed to share resource",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6"
                >
                    <CheckCircle2 className="w-10 h-10 text-primary" />
                </motion.div>
                <h2 className="text-2xl font-bold mb-2">Submitted for Approval!</h2>
                <p className="text-muted-foreground max-w-md mb-8">
                    Thank you for your contribution! The TPO will review your post shortly.
                    Once approved, it will be visible to all students in the Alumni Hub.
                </p>
                <div className="flex gap-4">
                    <Button variant="outline" onClick={() => setSuccess(false)}>
                        Share another
                    </Button>
                    <Button onClick={() => navigate("/alumni/dashboard")}>
                        Go to Dashboard
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-8">
            <Button
                variant="ghost"
                onClick={() => navigate(-1)}
                className="mb-6 hover:bg-primary/5 group"
            >
                <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                Back
            </Button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <Card className="border-border/50 shadow-xl overflow-hidden backdrop-blur-xl bg-background/50">
                        <CardHeader className="bg-primary/5 border-b border-border/50">
                            <CardTitle className="text-2xl flex items-center gap-2">
                                <PlusCircle className="w-6 h-6 text-primary" />
                                Share Knowledge
                            </CardTitle>
                            <CardDescription>
                                Contribute resources, materials, or referrals to help students grow.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input
                                        id="title"
                                        placeholder="e.g. Master DSA in 30 Days / Google Interview Referral"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        required
                                        className="bg-background/50"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="type">Type</Label>
                                        <Select
                                            value={formData.type}
                                            onValueChange={(v) => setFormData({ ...formData, type: v })}
                                        >
                                            <SelectTrigger className="bg-background/50">
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="VIDEO">Video Tutorial</SelectItem>
                                                <SelectItem value="MATERIAL">Study Material / PDF</SelectItem>
                                                <SelectItem value="INTERNSHIP">Internship Opportunity</SelectItem>
                                                <SelectItem value="REFERRAL">Referral / Job Post</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="category">Category</Label>
                                        <Select
                                            value={formData.category}
                                            onValueChange={(v) => setFormData({ ...formData, category: v })}
                                        >
                                            <SelectTrigger className="bg-background/50">
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="DSA">DSA</SelectItem>
                                                <SelectItem value="Development">Development</SelectItem>
                                                <SelectItem value="Core Subjects">Core Subjects</SelectItem>
                                                <SelectItem value="Career Advice">Career Advice</SelectItem>
                                                <SelectItem value="Tech News">Tech News</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="url">Resource URL / Link</Label>
                                    <div className="relative">
                                        <LinkIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            id="url"
                                            placeholder="https://youtube.com/... or https://drive.google.com/..."
                                            className="pl-10 bg-background/50"
                                            value={formData.url}
                                            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Short Description / Guidelines</Label>
                                    <Textarea
                                        id="description"
                                        placeholder="Briefly explain what this is and how it helps..."
                                        className="min-h-[120px] bg-background/50"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        required
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full shadow-lg shadow-primary/25"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        "Submit for Approval"
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card className="border-border/50 bg-primary/5">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Info className="w-5 h-5 text-primary" />
                                Guidelines
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm text-muted-foreground">
                            <p className="flex gap-2">
                                <span className="font-bold text-primary">•</span>
                                Provide valid URLs (YouTube, Drive, etc)
                            </p>
                            <p className="flex gap-2">
                                <span className="font-bold text-primary">•</span>
                                Be concise but helpful in descriptions
                            </p>
                            <p className="flex gap-2">
                                <span className="font-bold text-primary">•</span>
                                Avoid promotional or spam content
                            </p>
                            <p className="flex gap-2">
                                <span className="font-bold text-primary">•</span>
                                All posts require TPO approval before they go live
                            </p>
                        </CardContent>
                    </Card>

                    <div className="space-y-4">
                        <h3 className="font-semibold px-1">Resource Types</h3>
                        <div className="grid grid-cols-1 gap-3">
                            {[
                                { icon: Video, label: "Video", color: "text-blue-500", bg: "bg-blue-500/10" },
                                { icon: FileText, label: "Material", color: "text-green-500", bg: "bg-green-500/10" },
                                { icon: Briefcase, label: "Internship", color: "text-purple-500", bg: "bg-purple-500/10" },
                                { icon: Upload, label: "Referral", color: "text-orange-500", bg: "bg-orange-500/10" },
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl border border-border/50 bg-background/50">
                                    <div className={`p-2 rounded-lg ${item.bg}`}>
                                        <item.icon className={`w-4 h-4 ${item.color}`} />
                                    </div>
                                    <span className="text-sm font-medium">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Loader2 = ({ className }: { className?: string }) => (
    <svg
        className={`animate-spin ${className}`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
    >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

export default ShareResource;
