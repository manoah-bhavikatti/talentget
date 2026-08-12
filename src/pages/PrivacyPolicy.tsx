
import React, { useEffect } from 'react';
import Navbar from '../components/landing/Navbar';
import Footer from '../components/landing/Footer';
import { motion } from 'framer-motion';

const PrivacyPolicy = () => {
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
                        <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
                        <p className="text-muted-foreground mb-8">Effective Date: February 18, 2025 | Campus Connect India (Est. 2025)</p>

                        <div className="space-y-8 text-foreground/80 leading-relaxed">
                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">1. Information We Collect</h2>
                                <p>We collect information you provide directly to us when you register for an account, create a profile, apply for jobs, or communicate with us. This may include:</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Name, email address, phone number, and password</li>
                                    <li>Educational and professional background (for students)</li>
                                    <li>Company details and job postings (for recruiters)</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">2. How We Use Your Information</h2>
                                <p>We use the information we collect to:</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Provide, maintain, and improve our services</li>
                                    <li>Process job applications and facilitate communication</li>
                                    <li>Send you technical notices, updates, and support messages</li>
                                    <li>Detect, investigate, and prevent fraudulent transactions and other illegal activities</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">3. Information Sharing</h2>
                                <p>We may share your information with:</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Colleges and Universities you are affiliated with</li>
                                    <li>Prospective employers when you apply for a job</li>
                                    <li>Service providers who need access to such info to carry out work on our behalf</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">4. Data Security</h2>
                                <p>We implement appropriate technical and organizational measures to protect the security of your personal information. However, please note that no method of transmission over the Internet or method of electronic storage is 100% secure.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">5. Your Rights</h2>
                                <p>Depending on your location, you may have rights regarding your personal information, including the right to access, correct, or delete your data.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">6. Modifications</h2>
                                <p>We may update this Privacy Policy from time to time. If we make changes, we will notify you by revising the date at the top of the policy.</p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold mb-3 text-foreground">7. Contact Us</h2>
                                <p>If you have any questions about this Privacy Policy, please contact us at privacy@campusconnect.in</p>
                            </section>
                        </div>
                    </motion.div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default PrivacyPolicy;
