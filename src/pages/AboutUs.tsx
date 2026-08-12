import React, { useEffect } from 'react';
import Navbar from '../components/landing/Navbar';
import Footer from '../components/landing/Footer';
import { motion } from 'framer-motion';
import { Building2, Users, Rocket, Target, Globe, Shield } from 'lucide-react';

const AboutUs = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <main className="flex-1">
                {/* Hero Section */}
                <section className="relative py-20 bg-primary/5 overflow-hidden">
                    <div className="absolute inset-0 bg-grid-slate-200/50 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-800/50" />
                    <div className="container relative mx-auto px-4 text-center z-10">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-4xl md:text-5xl font-bold font-display mb-6"
                        >
                            The Operating System for <span className="text-primary">College Placements</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-lg text-muted-foreground max-w-3xl mx-auto"
                        >
                            Founded in 2025 by visionary <span className="font-semibold text-foreground">Manoah Bhavikatti</span>, Campus Connect India bridges the gap between academia and industry. We empower students, colleges, and companies to connect, collaborate, and succeed.
                        </motion.p>
                    </div>
                </section>

                {/* Founder Section */}
                <section className="py-12 bg-muted/30">
                    <div className="container mx-auto px-4 text-center">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-lg border border-border"
                        >
                            <h2 className="text-2xl font-bold mb-4 font-display">A Message from the Founder</h2>
                            <blockquote className="text-xl italic text-muted-foreground mb-6">
                                "We built TalentGate to eliminate manual chaos in placement cells. Our goal is to give colleges a powerful, automated system that ensures every opportunity reaches the right student — efficiently and transparently."
                            </blockquote>
                            <div className="flex flex-col items-center">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl mb-2">
                                    MB
                                </div>
                                <div className="text-lg font-semibold">Manoah Bhavikatti</div>
                                <div className="text-sm text-primary">Founder & CEO</div>
                                <div className="text-xs text-muted-foreground mt-1">Est. 2025</div>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Mission & Vision */}
                <section className="py-16">
                    <div className="container mx-auto px-4">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                            >
                                <img
                                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                                    alt="Team collaboration"
                                    className="rounded-2xl shadow-xl hover:shadow-2xl transition-shadow duration-300"
                                />
                            </motion.div>
                            <div className="space-y-8">
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    className="space-y-4"
                                >
                                    <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                                        <Target className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <h2 className="text-3xl font-bold">Our Mission</h2>
                                    <p className="text-muted-foreground leading-relaxed">
                                        To empower colleges with intelligent placement management tools that streamline workflows, improve transparency, and maximize student placement outcomes.
                                    </p>
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.2 }}
                                    className="space-y-4"
                                >
                                    <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                                        <Rocket className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <h2 className="text-3xl font-bold">Our Vision</h2>
                                    <p className="text-muted-foreground leading-relaxed">
                                        To become India's most trusted placement infrastructure platform powering colleges nationwide.
                                    </p>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Values Grid */}
                <section className="py-16 bg-muted/30">
                    <div className="container mx-auto px-4">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold font-display">Core Values</h2>
                            <p className="text-muted-foreground mt-2">The principles that drive everything we do</p>
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[
                                { icon: Shield, title: "Trust & Transparency", desc: "Verifiable data and honest processes." },
                                { icon: Users, title: "Student First", desc: "Every feature is designed to help students succeed." },
                                { icon: Globe, title: "Inclusivity", desc: "Opportunities for everyone, everywhere." },
                                { icon: Building2, title: "Industry Standard", desc: "Matching top companies with top talent." }
                            ].map((value, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    className="bg-background p-6 rounded-xl border border-border shadow-sm hover:shadow-md transition-all"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                                        <value.icon className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-semibold text-lg mb-2">{value.title}</h3>
                                    <p className="text-sm text-muted-foreground">{value.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
};

export default AboutUs;
