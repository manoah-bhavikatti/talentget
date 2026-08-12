import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, CheckCircle2, Zap, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";

const Login = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { login, isLoading } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const userData = await login(email, password);
            toast({
                title: "Login Successful!",
                description: "Welcome back to TalentGate.",
            });

            if (userData && userData.role) {
                navigate(`/${userData.role.toLowerCase()}/dashboard`);
            } else {
                navigate(`/student/dashboard`); // fallback
            }
        } catch (error: any) {
            toast({
                title: "Login Failed",
                description: error.message || "Invalid email or password. Please try again.",
                variant: "destructive",
            });
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-hero relative overflow-hidden">
                <div className="absolute top-20 -left-32 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
                <div className="absolute bottom-10 -right-32 w-80 h-80 rounded-full bg-secondary/20 blur-3xl" />

                <div className="relative z-10 flex flex-col justify-center items-center w-full p-12">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center"
                    >
                        <Link to="/" className="flex items-center gap-3 group mb-8">
                            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-white shadow-lg overflow-hidden p-1.5">
                                <img
                                    src="/logo.png"
                                    alt="TalentGate"
                                    className="h-full w-full object-contain"
                                />
                            </div>
                            <span className="text-3xl font-bold text-white font-display">
                                TalentGate
                            </span>
                        </Link>

                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 font-display">
                            Welcome Back!
                        </h1>
                        <p className="text-lg text-white/70 max-w-md">
                            Your one-stop platform for campus placements. Track, apply, and get hired seamlessly.
                        </p>

                        <div className="mt-12 space-y-4 w-full max-w-sm text-left">
                            <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10">
                                <div className="p-2 rounded-lg bg-secondary/20 text-secondary">
                                    <Zap className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-semibold text-white">Smart Shortlisting</p>
                                    <p className="text-sm text-white/60">AI-powered filtering for the best candidates</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10">
                                <div className="p-2 rounded-lg bg-secondary/20 text-secondary">
                                    <BarChart3 className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-semibold text-white">Real-time Tracking</p>
                                    <p className="text-sm text-white/60">Monitor application status at every stage</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10">
                                <div className="p-2 rounded-lg bg-secondary/20 text-secondary">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-semibold text-white">Unified Management</p>
                                    <p className="text-sm text-white/60">One platform for colleges and companies</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-full max-w-md"
                >
                    <div className="lg:hidden flex items-center gap-3 justify-center mb-8">
                        <div className="flex items-center justify-center h-10 w-10 rounded-full bg-white shadow-md overflow-hidden p-1">
                            <img
                                src="/logo.png"
                                alt="TalentGate"
                                className="h-full w-full object-contain"
                            />
                        </div>
                        <span className="text-2xl font-bold font-display">TalentGate</span>
                    </div>

                    <h2 className="text-3xl font-bold font-display mb-2">Sign In</h2>
                    <p className="text-muted-foreground mb-8">
                        Enter your credentials to access your account
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    className="pl-10"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <Label htmlFor="password">Password</Label>
                                <Link
                                    to="/forgot-password"
                                    className="text-sm text-primary hover:underline"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    className="pl-10 pr-10"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                            {isLoading ? "Signing in..." : "Sign In"}
                        </Button>

                        <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-background px-2 text-muted-foreground">
                                    Or
                                </span>
                            </div>
                        </div>

                        <Link to="/demo">
                            <Button variant="outline" className="w-full" size="lg" type="button">
                                Experience Demo
                            </Button>
                        </Link>
                    </form>

                    <p className="text-center text-sm text-muted-foreground mt-8">
                        Don't have an account?{" "}
                        <Link to="/register" className="text-primary font-medium hover:underline">
                            Sign up
                        </Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
