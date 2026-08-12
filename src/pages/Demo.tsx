import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Building2, GraduationCap, Briefcase, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const Demo = () => {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            <header className="border-b border-border/40 backdrop-blur-xl bg-background/80 sticky top-0 z-50">
                <div className="container h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2 font-display font-bold text-xl">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <div className="w-4 h-4 rounded-full bg-primary" />
                        </div>
                        TalentGate
                    </Link>
                    <Link to="/login">
                        <Button variant="ghost">Back to Login</Button>
                    </Link>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
                {/* Background Effects */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

                <div className="relative z-10 max-w-5xl w-full text-center space-y-12">
                    <div className="space-y-4">
                        <h1 className="text-4xl md:text-6xl font-bold font-display tracking-tight">
                            Experience <span className="text-primary">TalentGate</span>
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            Explore our platform through interactive demos. See how TalentGate empowers students, colleges, and companies.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        <Link to="/demo/student" className="group">
                            <motion.div
                                whileHover={{ y: -5 }}
                                className="h-full bg-card border border-border rounded-3xl p-8 text-left hover:shadow-glow transition-all relative overflow-hidden"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-6 text-2xl">
                                    <GraduationCap />
                                </div>
                                <h3 className="text-2xl font-bold font-display mb-2 group-hover:text-blue-500 transition-colors">Student</h3>
                                <p className="text-muted-foreground mb-6">
                                    Manage applications, track interviews, and build your portfolio.
                                </p>
                                <div className="flex items-center text-sm font-semibold text-blue-500">
                                    Launch Demo <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </motion.div>
                        </Link>

                        <Link to="/demo/college" className="group">
                            <motion.div
                                whileHover={{ y: -5 }}
                                className="h-full bg-card border border-border rounded-3xl p-8 text-left hover:shadow-glow transition-all relative overflow-hidden"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-6 text-2xl">
                                    <Building2 />
                                </div>
                                <h3 className="text-2xl font-bold font-display mb-2 group-hover:text-purple-500 transition-colors">College</h3>
                                <p className="text-muted-foreground mb-6">
                                    Monitor placements, manage drives, and analyze performance.
                                </p>
                                <div className="flex items-center text-sm font-semibold text-purple-500">
                                    Launch Demo <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </motion.div>
                        </Link>

                        <Link to="/demo/company" className="group">
                            <motion.div
                                whileHover={{ y: -5 }}
                                className="h-full bg-card border border-border rounded-3xl p-8 text-left hover:shadow-glow transition-all relative overflow-hidden"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center mb-6 text-2xl">
                                    <Briefcase />
                                </div>
                                <h3 className="text-2xl font-bold font-display mb-2 group-hover:text-green-500 transition-colors">Company</h3>
                                <p className="text-muted-foreground mb-6">
                                    Post jobs, screen candidates, and streamline hiring.
                                </p>
                                <div className="flex items-center text-sm font-semibold text-green-500">
                                    Launch Demo <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </motion.div>
                        </Link>
                    </div>

                    <div className="bg-muted/50 rounded-2xl p-4 text-sm text-muted-foreground max-w-2xl mx-auto">
                        <p><strong>Note:</strong> This is a simulation environment with hardcoded data. No real actions (emails, database updates) will be performed.</p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Demo;
