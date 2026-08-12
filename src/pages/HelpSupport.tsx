import { useState } from "react";
import { motion } from "framer-motion";
import {
    HelpCircle,
    MessageCircle,
    Mail,
    Phone,
    FileText,
    ExternalLink,
    Plus,
    Minus,
    CheckCircle2,
    BookOpen,
    ShieldQuestion,
    Sparkles
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const faqs = [
    {
        question: "How do I update my CGPA or profile details?",
        answer: "You can update your academic details in the Profile section. However, some critical fields like Roll Number or Department might require verification from your College TPO to change.",
        category: "Profile"
    },
    {
        question: "What is the difference between On-Campus and Off-Campus applications?",
        answer: "On-Campus applications are drives specifically organized through your college. Off-Campus are those you applied to directly on company websites, which you can manually track in our 'My Applications' section.",
        category: "Applications"
    },
    {
        question: "How will I know if I'm shortlisted for an interview?",
        answer: "You will receive an instant notification on the TalentGate dashboard and via your registered email. Check your 'Recent Activity' feed regularly for such updates.",
        category: "Interviews"
    },
    {
        question: "I missed an interview slot. Can I reschedule?",
        answer: "Rescheduling depends entirely on the company. You should contact your college placement cell immediately so they can coordinate with the company's HR team.",
        category: "Interviews"
    },
    {
        question: "Can I withdraw my application after applying?",
        answer: "Yes, you can withdraw within the application deadline. Go to 'My Applications', find the drive, and you'll see a 'Withdraw' option if the window is still open.",
        category: "Applications"
    }
];

const HelpSupport = () => {
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    return (
        <>
            <PageHeader
                title={
                    <div className="flex items-center gap-2">
                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Help & Support
                        </span>
                        <HelpCircle className="w-6 h-6 text-indigo-600" />
                    </div>
                }
                description="We're here to help you navigate the platform and your career journey."
            />

            <div className="space-y-8 lg:space-y-12 pb-8 lg:pb-12 mt-4 lg:mt-8">
                <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
                    {/* FAQ Section */}
                    <div className="lg:col-span-2 space-y-4 lg:space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <h3 className="text-xl lg:text-2xl font-bold font-display flex items-center gap-2">
                                <BookOpen className="w-5 h-5 lg:w-6 lg:h-6 text-indigo-600 shrink-0" />
                                Frequently Asked Questions
                            </h3>
                            <Badge variant="outline" className="text-indigo-600 border-indigo-200">
                                {faqs.length} results
                            </Badge>
                        </div>

                        <div className="space-y-3">
                            {faqs.map((faq, idx) => (
                                <motion.div
                                    key={idx}
                                    layout
                                    className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm hover:border-indigo-500/20 transition-all"
                                >
                                    <button
                                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                        className="w-full flex items-center justify-between gap-3 p-4 lg:p-5 text-left hover:bg-muted/50 transition-colors"
                                    >
                                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                                            <span className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-sm font-bold text-indigo-600 shrink-0">
                                                {idx + 1}
                                            </span>
                                            <span className="font-semibold text-sm lg:text-base text-left">{faq.question}</span>
                                        </div>
                                        {openFaq === idx ? (
                                            <Minus className="w-5 h-5 text-muted-foreground" />
                                        ) : (
                                            <Plus className="w-5 h-5 text-indigo-600" />
                                        )}
                                    </button>
                                    <motion.div
                                        initial={false}
                                        animate={{ height: openFaq === idx ? "auto" : 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="p-4 lg:p-5 pt-0 text-muted-foreground bg-muted/20 border-t border-border/50 leading-relaxed text-sm">
                                            {faq.answer}
                                        </div>
                                    </motion.div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Contact & Resources Sidebar */}
                    <div className="space-y-6">
                        <Card className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white border-0 shadow-2xl relative overflow-hidden group">
                            <div className="absolute -right-4 -bottom-4 p-8 opacity-10 group-hover:scale-125 transition-transform duration-500">
                                <MessageCircle className="w-32 h-32" />
                            </div>
                            <CardContent className="p-5 lg:p-8 space-y-5 lg:space-y-6 relative z-10">
                                <h3 className="text-xl font-bold font-display">Still have questions?</h3>
                                <p className="text-indigo-100 text-sm">Our support team is always ready to help you land your dream job.</p>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                                            <Mail className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-indigo-200">Email us</p>
                                            <p className="font-semibold text-sm">support@talentgate.com</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                                            <Phone className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-indigo-200">Call Support</p>
                                            <p className="font-semibold text-sm">+91-98765-43210</p>
                                        </div>
                                    </div>
                                </div>
                                <Button className="w-full bg-white text-indigo-600 hover:bg-indigo-50 border-0 font-bold h-12 rounded-xl group">
                                    Contact Support
                                    <Sparkles className="w-4 h-4 ml-2 group-hover:animate-pulse" />
                                </Button>
                            </CardContent>
                        </Card>

                        <div className="space-y-4">
                            <h4 className="font-bold text-sm uppercase tracking-widest text-muted-foreground">Resources</h4>
                            <div className="space-y-2">
                                {[
                                    { icon: ShieldQuestion, label: "Platform Privacy Policy" },
                                    { icon: FileText, label: "Placement Guidelines" },
                                    { icon: CheckCircle2, label: "Eligibility Checklist" }
                                ].map(item => (
                                    <button key={item.label} className="w-full flex items-center justify-between p-4 rounded-xl border border-border/50 hover:bg-muted/50 hover:border-indigo-500/20 transition-all font-medium text-sm text-left group">
                                        <div className="flex items-center gap-3">
                                            <item.icon className="w-4 h-4 text-indigo-600" />
                                            {item.label}
                                        </div>
                                        <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default HelpSupport;
