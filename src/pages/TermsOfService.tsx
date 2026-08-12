
import React, { useEffect } from 'react';
import Navbar from '../components/landing/Navbar';
import Footer from '../components/landing/Footer';
import { motion } from 'framer-motion';

const TermsOfService = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <main className="flex-1 py-12">
                <div className="container mx-auto px-4 max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-card shadow-lg rounded-2xl p-8 md:p-12 border border-border"
                    >
                        <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
                        <p className="text-muted-foreground mb-8">Effective Date: February 18, 2025 | Campus Connect India</p>

                        <div className="space-y-8 text-foreground/80 leading-relaxed">
                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">1. Acceptance of Terms</h2>
                                <p>By accessing or using our services, you agree to be bound by these Terms. If you do not agree to these Terms, you may not access or use the services.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">2. Description of Service</h2>
                                <p>Campus Connect provides an online platform that connects students, colleges, and companies for recruitment purposes. Features include job postings, application tracking, and placement coordination.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">3. User Accounts</h2>
                                <p>To use certain features, you must register for an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">4. User Content</h2>
                                <p>You retain ownership of any content you submit, post, or display on or through the services. By submitting content, you grant us a worldwide, non-exclusive, royalty-free license to use, copy, reproduce, process, adapt, modify, publish, transmit, display, and distribute such content.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">5. Prohibited Conduct</h2>
                                <p>You agree not to use the services to:</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Provide false or misleading information</li>
                                    <li>Violate any applicable laws or regulations</li>
                                    <li>Interfere with or disrupt the services or servers</li>
                                    <li>Impersonate any person or entity</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">6. Termination</h2>
                                <p>We may terminate or suspend your access to the services immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">7. Limitation of Liability</h2>
                                <p>In no event shall Campus Connect, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">8. Changes to Terms</h2>
                                <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material we will try to provide at least 30 days notice prior to any new terms taking effect.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">9. Contact</h2>
                                <p>Questions about the Terms of Service should be sent to us at legal@campusconnect.in</p>
                            </section>
                        </div>
                    </motion.div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default TermsOfService;
