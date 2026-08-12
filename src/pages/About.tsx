import { motion } from "framer-motion";
import {
    Target, Users, Lightbulb, Award,
    GraduationCap, Building2, Briefcase, Heart,
    CheckCircle, ArrowRight
} from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const About = () => {
    const values = [
        {
            icon: Target,
            title: "Mission-Driven",
            description: "Bridging the gap between talent and opportunity through technology.",
        },
        {
            icon: Users,
            title: "Student-First",
            description: "Every feature we build starts with the student experience in mind.",
        },
        {
            icon: Lightbulb,
            title: "Innovation",
            description: "Constantly evolving to meet the changing needs of campus placements.",
        },
        {
            icon: Heart,
            title: "Trust",
            description: "Built with transparency and data security at our core.",
        },
    ];

    const stats = [
        { value: "10,000+", label: "Students Placed" },
        { value: "50+", label: "Partner Colleges" },
        { value: "200+", label: "Hiring Companies" },
        { value: "₹12L+", label: "Highest Package" },
    ];

    const team = [
        {
            name: "Aditya Sharma",
            role: "Founder & CEO",
            bio: "IIT Delhi alumnus with 10+ years in EdTech",
        },
        {
            name: "Priya Patel",
            role: "CTO",
            bio: "Ex-Google engineer passionate about education",
        },
        {
            name: "Rahul Kumar",
            role: "Head of Partnerships",
            bio: "Built college networks across 15 states",
        },
        {
            name: "Sneha Gupta",
            role: "Product Lead",
            bio: "Former placement officer turned product builder",
        },
    ];

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-hero py-20 md:py-32">
                <div className="absolute top-20 -left-32 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
                <div className="absolute bottom-10 -right-32 w-80 h-80 rounded-full bg-secondary/20 blur-3xl" />

                <div className="container relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-3xl mx-auto text-center"
                    >
                        <span className="inline-block px-4 py-1.5 mb-6 rounded-full bg-white/10 text-white/80 text-sm font-medium">
                            About Campus Connect
                        </span>
                        <h1 className="text-4xl md:text-6xl font-bold text-white font-display mb-6">
                            Transforming Campus Placements in India
                        </h1>
                        <p className="text-xl text-white/70 mb-8">
                            We're on a mission to make campus placements seamless, transparent, and accessible for every student, college, and company in India.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-card border-b border-border">
                <div className="container">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, index) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="text-center"
                            >
                                <p className="text-4xl md:text-5xl font-bold font-display text-primary mb-2">
                                    {stat.value}
                                </p>
                                <p className="text-muted-foreground">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our Story */}
            <section className="py-20">
                <div className="container">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <span className="text-sm font-semibold text-secondary uppercase tracking-wider">
                                Our Story
                            </span>
                            <h2 className="text-3xl md:text-4xl font-bold font-display mt-2 mb-6">
                                Born from the Chaos of Campus Placements
                            </h2>
                            <div className="space-y-4 text-muted-foreground">
                                <p>
                                    In 2020, our founders experienced firsthand the chaos of campus placements —
                                    endless Excel sheets, missed deadlines, unclear eligibility criteria, and
                                    anxious students refreshing their emails every minute.
                                </p>
                                <p>
                                    We realized that while technology was transforming every industry, campus
                                    placements in India were still stuck in the stone age. Students deserved
                                    better. Colleges deserved better. Companies deserved better.
                                </p>
                                <p>
                                    Campus Connect was born with a simple vision: create a single platform
                                    where the entire placement journey — from company registration to offer
                                    acceptance — happens seamlessly.
                                </p>
                            </div>
                            <div className="mt-8 space-y-3">
                                {[
                                    "Reduced placement coordination time by 70%",
                                    "Increased student placement rates by 25%",
                                    "Helped colleges go paperless",
                                ].map((item) => (
                                    <div key={item} className="flex items-center gap-3">
                                        <CheckCircle className="w-5 h-5 text-accent flex-shrink-0" />
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                                <div className="grid grid-cols-2 gap-6 p-8">
                                    <div className="bg-card p-6 rounded-xl shadow-glow text-center">
                                        <GraduationCap className="w-10 h-10 text-primary mx-auto mb-3" />
                                        <p className="font-semibold">For Students</p>
                                    </div>
                                    <div className="bg-card p-6 rounded-xl shadow-glow text-center">
                                        <Building2 className="w-10 h-10 text-secondary mx-auto mb-3" />
                                        <p className="font-semibold">For Colleges</p>
                                    </div>
                                    <div className="bg-card p-6 rounded-xl shadow-glow text-center">
                                        <Briefcase className="w-10 h-10 text-accent mx-auto mb-3" />
                                        <p className="font-semibold">For Companies</p>
                                    </div>
                                    <div className="bg-card p-6 rounded-xl shadow-glow text-center">
                                        <Award className="w-10 h-10 text-purple-500 mx-auto mb-3" />
                                        <p className="font-semibold">Success</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="py-20 bg-muted/30">
                <div className="container">
                    <div className="text-center mb-12">
                        <span className="text-sm font-semibold text-secondary uppercase tracking-wider">
                            Our Values
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold font-display mt-2">
                            What Drives Us
                        </h2>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {values.map((value, index) => (
                            <motion.div
                                key={value.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-card p-6 rounded-2xl border border-border hover:shadow-glow transition-all"
                            >
                                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                                    <value.icon className="w-6 h-6 text-primary" />
                                </div>
                                <h3 className="text-lg font-semibold font-display mb-2">{value.title}</h3>
                                <p className="text-muted-foreground">{value.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team */}
            <section className="py-20">
                <div className="container">
                    <div className="text-center mb-12">
                        <span className="text-sm font-semibold text-secondary uppercase tracking-wider">
                            Our Team
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold font-display mt-2">
                            The People Behind Campus Connect
                        </h2>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {team.map((member, index) => (
                            <motion.div
                                key={member.name}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-card p-6 rounded-2xl border border-border text-center hover:shadow-glow transition-all"
                            >
                                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                                    <span className="text-2xl font-bold text-primary">
                                        {member.name.charAt(0)}
                                    </span>
                                </div>
                                <h3 className="text-lg font-semibold font-display">{member.name}</h3>
                                <p className="text-secondary text-sm mb-2">{member.role}</p>
                                <p className="text-muted-foreground text-sm">{member.bio}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 bg-hero">
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="max-w-2xl mx-auto text-center"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-white font-display mb-6">
                            Ready to Transform Your Placements?
                        </h2>
                        <p className="text-white/70 mb-8">
                            Join hundreds of colleges and companies already using Campus Connect.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/register">
                                <Button variant="hero" size="lg">
                                    Get Started Free <ArrowRight className="ml-2 w-4 h-4" />
                                </Button>
                            </Link>
                            <Link to="/contact">
                                <Button variant="hero-outline" size="lg">
                                    Contact Sales
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default About;
