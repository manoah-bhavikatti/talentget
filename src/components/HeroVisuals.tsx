'use client'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Building2, Users, Briefcase, TrendingUp, CheckCircle, Bell, PieChart, ArrowUpRight, Zap, Filter, Activity } from 'lucide-react'

export default function HeroVisuals() {
    const [hiredCount, setHiredCount] = useState(124);

    // Simulate live counter
    useEffect(() => {
        const interval = setInterval(() => {
            setHiredCount(prev => prev + 1);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="relative w-full max-w-lg mx-auto lg:mx-0 perspective-1000 h-[450px] flex items-center justify-center">
            {/* Animated Background Gradients */}
            <motion.div
                animate={{
                    opacity: [0.4, 0.6, 0.4],
                    scale: [1, 1.1, 1],
                }}
                transition={{ duration: 5, repeat: Infinity }}
                className="absolute top-10 right-10 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px] -z-10"
            />
            <motion.div
                animate={{
                    opacity: [0.3, 0.5, 0.3],
                    scale: [1.1, 1, 1.1],
                }}
                transition={{ duration: 7, repeat: Infinity }}
                className="absolute bottom-10 left-10 w-72 h-72 bg-indigo-500/20 rounded-full blur-[80px] -z-10"
            />

            {/* Main Dashboard Card - Tilted 3D Effect */}
            <motion.div
                initial={{ rotateY: -10, rotateX: 5 }}
                animate={{ rotateY: -5, rotateX: 2 }}
                transition={{ duration: 4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                className="glass-card w-[380px] md:w-[420px] bg-white/90 backdrop-blur-xl border border-white/60 shadow-2xl shadow-indigo-500/10 p-5 relative z-10 rounded-3xl"
            >
                {/* Header */}
                <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                            <Building2 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900 text-sm">Placement Overview</h3>
                            <p className="text-[10px] text-gray-500 font-medium tracking-wide">LIVE STATISTICS</p>
                        </div>
                    </div>
                    <div className="relative">
                        <Bell className="w-5 h-5 text-gray-400" />
                        <span className="absolute -top-1 -right-0.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                    </div>
                </div>

                {/* Main Stats Grid */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100/50"
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <Zap className="w-3.5 h-3.5 text-indigo-600" />
                            <span className="text-[9px] font-bold text-indigo-600 uppercase">Efficiency</span>
                        </div>
                        <div className="text-xl font-bold text-gray-900">90%</div>
                        <div className="text-[9px] text-gray-500 font-medium leading-tight mt-0.5">
                            Manual Work Reduction
                        </div>
                    </motion.div>

                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-green-50/50 p-3 rounded-xl border border-green-100/50"
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <Filter className="w-3.5 h-3.5 text-green-600" />
                            <span className="text-[9px] font-bold text-green-600 uppercase">Smart Filter</span>
                        </div>
                        <div className="text-xl font-bold text-gray-900">100%</div>
                        <div className="text-[9px] text-gray-500 font-medium leading-tight mt-0.5">
                            Auto Eligibility Check
                        </div>
                    </motion.div>

                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="col-span-2 bg-blue-50/50 p-3 rounded-xl border border-blue-100/50 flex flex-col gap-2"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Activity className="w-3.5 h-3.5 text-blue-600" />
                                <span className="text-[10px] font-bold text-gray-800">Real-time Drive Tracking</span>
                            </div>
                            <CheckCircle className="w-3 h-3 text-green-500" />
                        </div>
                        <div className="w-full h-px bg-blue-200/50"></div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                                <span className="text-[10px] font-bold text-gray-800">End-to-End Workflow Automation</span>
                            </div>
                            <CheckCircle className="w-3 h-3 text-green-500" />
                        </div>
                    </motion.div>
                </div>

                {/* Recent Activity / Live Feed */}
                <div className="space-y-3">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Live Activity</div>

                    {/* Item 1 */}
                    <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl transition-colors">
                        <div className="w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center p-1.5 shadow-sm">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="Google" className="w-full h-full object-contain" />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between">
                                <span className="text-xs font-bold text-gray-800">Google</span>
                                <span className="text-[10px] text-gray-400">2m ago</span>
                            </div>
                            <p className="text-[10px] text-gray-500">Scheduled a drive for B.Tech CS</p>
                        </div>
                    </div>

                    {/* Item 2 */}
                    <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl transition-colors">
                        <div className="w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center p-1.5 shadow-sm">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" alt="Microsoft" className="w-full h-full object-contain" />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between">
                                <span className="text-xs font-bold text-gray-800">Microsoft</span>
                                <span className="text-[10px] text-gray-400">15m ago</span>
                            </div>
                            <p className="text-[10px] text-gray-500">Shortlisted 45 students</p>
                        </div>
                    </div>
                </div>

                {/* Floating "Success" Badge */}
                <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -right-8 top-12 glass-morphism p-3 pr-5 bg-white shadow-xl shadow-green-500/10 border-l-4 border-l-green-500 flex items-center gap-3"
                >
                    <div className="p-1.5 bg-green-100 rounded-full">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-800">98% Placement Rate</p>
                        <p className="text-[10px] text-gray-500">Highest in region</p>
                    </div>
                </motion.div>

                {/* Floating "Companies" Badge */}
                <motion.div
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute -left-24 bottom-24 glass-morphism p-3 pr-5 bg-white shadow-xl shadow-blue-500/10 border-l-4 border-l-blue-500 flex items-center gap-3"
                >
                    <div className="p-1.5 bg-blue-100 rounded-full">
                        <Briefcase className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-800">50+ New Recruiters</p>
                        <p className="text-[10px] text-gray-500">Joined this month</p>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    )
}
