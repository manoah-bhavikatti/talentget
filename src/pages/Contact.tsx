import { useState } from "react";
import { motion } from "framer-motion";
import {
    Mail, Phone, MapPin, Send, MessageSquare,
    Clock, GraduationCap, Building2, Briefcase
} from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";

const Contact = () => {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        type: "",
        subject: "",
        message: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await api.post('/contact/submit', formData);

            if (response.data.success) {
                toast({
                    title: "Message Sent! ✉️",
                    description: "We'll get back to you within 24 hours.",
                });

                setFormData({
                    name: "",
                    email: "",
                    phone: "",
                    type: "",
                    subject: "",
                    message: "",
                });
            }
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "Failed to send message. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const contactInfo = [
        {
            icon: Mail,
            title: "Email",
            value: "shreykoli04@gmail.com",
            link: "mailto:shreykoli04@gmail.com",
        },
        {
            icon: Phone,
            title: "Phone",
            value: "+91 84509 12498",
            link: "tel:+918450912498",
        },
        {
            icon: MapPin,
            title: "Address",
            value: "Malad, Mumbai",
            link: "#",
        },
        {
            icon: Clock,
            title: "Business Hours",
            value: "Mon - Sat: 9AM - 6PM IST",
            link: "#",
        },
    ];

    const faqs = [
        {
            q: "How do I get started with Campus Connect?",
            a: "Simply register as a college or company, and our team will guide you through the onboarding process within 24 hours.",
        },
        {
            q: "Is there a free trial available?",
            a: "Yes! We offer a 30-day free trial for colleges to experience our platform before committing.",
        },
        {
            q: "Can I customize the platform for my college?",
            a: "Absolutely! Our Enterprise plan includes white-label options and custom integrations.",
        },
        {
            q: "How secure is student data on your platform?",
            a: "We use bank-grade encryption and comply with all data protection regulations. Your data is safe with us.",
        },
    ];

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            {/* Hero */}
            <section className="relative overflow-hidden bg-hero py-20">
                <div className="absolute top-20 -left-32 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
                <div className="absolute bottom-10 -right-32 w-80 h-80 rounded-full bg-secondary/20 blur-3xl" />

                <div className="container relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-3xl mx-auto text-center"
                    >
                        <span className="inline-block px-4 py-1.5 mb-6 rounded-full bg-white/10 text-white/80 text-sm font-medium">
                            Contact Us
                        </span>
                        <h1 className="text-4xl md:text-5xl font-bold text-white font-display mb-6">
                            We'd Love to Hear From You
                        </h1>
                        <p className="text-xl text-white/70">
                            Have questions? Need a demo? Looking to partner with us? Reach out and let's talk.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Contact Info Cards */}
            <section className="py-12 -mt-16 relative z-20">
                <div className="container">
                    <div className="grid md:grid-cols-4 gap-4">
                        {contactInfo.map((info, index) => (
                            <motion.a
                                key={info.title}
                                href={info.link}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-card p-6 rounded-2xl border border-border shadow-glow hover:shadow-accent-glow transition-all text-center"
                            >
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                                    <info.icon className="w-6 h-6 text-primary" />
                                </div>
                                <h3 className="font-semibold">{info.title}</h3>
                                <p className="text-sm text-muted-foreground">{info.value}</p>
                            </motion.a>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Form & Map */}
            <section className="py-16">
                <div className="container">
                    <div className="grid lg:grid-cols-2 gap-12">
                        {/* Form */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-2xl font-bold font-display mb-6">Send us a Message</h2>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input
                                            id="name"
                                            placeholder="John Doe"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="you@example.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Phone Number</Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            placeholder="+91 9876543210"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="type">I am a...</Label>
                                        <Select
                                            value={formData.type}
                                            onValueChange={(value) => setFormData({ ...formData, type: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="student">
                                                    <div className="flex items-center gap-2">
                                                        <GraduationCap className="w-4 h-4" /> Student
                                                    </div>
                                                </SelectItem>
                                                <SelectItem value="college">
                                                    <div className="flex items-center gap-2">
                                                        <Building2 className="w-4 h-4" /> College
                                                    </div>
                                                </SelectItem>
                                                <SelectItem value="company">
                                                    <div className="flex items-center gap-2">
                                                        <Briefcase className="w-4 h-4" /> Company
                                                    </div>
                                                </SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input
                                        id="subject"
                                        placeholder="How can we help?"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="message">Message</Label>
                                    <Textarea
                                        id="message"
                                        placeholder="Tell us more about your query..."
                                        rows={5}
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        required
                                    />
                                </div>

                                <Button type="submit" size="lg" disabled={isLoading}>
                                    {isLoading ? (
                                        "Sending..."
                                    ) : (
                                        <>
                                            Send Message <Send className="ml-2 w-4 h-4" />
                                        </>
                                    )}
                                </Button>
                            </form>
                        </motion.div>

                        {/* FAQ */}
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-2xl font-bold font-display mb-6">
                                Frequently Asked Questions
                            </h2>
                            <div className="space-y-4">
                                {faqs.map((faq, index) => (
                                    <div
                                        key={index}
                                        className="p-5 rounded-xl border border-border bg-card hover:shadow-glow transition-all"
                                    >
                                        <h3 className="font-semibold flex items-start gap-2">
                                            <MessageSquare className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                            {faq.q}
                                        </h3>
                                        <p className="text-muted-foreground text-sm mt-2 pl-7">{faq.a}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Quick Contact */}
                            <div className="mt-8 p-6 rounded-xl bg-primary/5 border border-primary/20">
                                <h3 className="font-semibold flex items-center gap-2 mb-3">
                                    <Phone className="w-5 h-5 text-primary" />
                                    Need Immediate Help?
                                </h3>
                                <p className="text-muted-foreground text-sm mb-4">
                                    Our support team is available Mon-Sat, 9AM-6PM IST.
                                </p>
                                <Button variant="outline" asChild>
                                    <a href="tel:+918450912498">Call +91 84509 12498</a>
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default Contact;
