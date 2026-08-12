import { motion } from "framer-motion";
import { ArrowRight, CheckCircle, Sparkles, FileText, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import HeroVisuals from "@/components/HeroVisuals";

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/95 to-primary/90 min-h-screen flex items-center pt-20">
      {/* Decorative circles with animation */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute top-20 -left-32 w-96 h-96 rounded-full bg-secondary/20 blur-3xl pointer-events-none z-[1]"
      />
      <motion.div
        animate={{ scale: [1, 1.5, 1], rotate: [0, -90, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute -bottom-20 -right-20 w-[600px] h-[600px] rounded-full bg-orange-500/10 blur-[100px] pointer-events-none z-[1]"
      />

      <div className="container relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10"
          >
            {/* Floating Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-4 py-1.5 mb-4 rounded-full bg-white/10 text-primary-foreground/90 text-sm font-medium border border-white/20 backdrop-blur-md shadow-lg">
                🚀 India's Smartest Placement Platform
              </span>
            </motion.div>

            {/* Main Heading */}
            <motion.h1
              className="text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-bold text-primary-foreground leading-tight mb-4 font-display"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Campus Placements,{" "}
              <span className="text-secondary relative inline-block">
                Simplified.
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-secondary opacity-60" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="2" fill="none" />
                </svg>
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              className="text-base md:text-lg text-primary-foreground/80 mb-6 leading-relaxed"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              One platform for students, colleges, and companies. No more spreadsheets,
              no more confusion. Track, apply, and hire — all in one place.
            </motion.p>

            {/* CTA Button */}
            <motion.div
              className="flex flex-col sm:flex-row gap-4 mb-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Link to="/register">
                <Button variant="hero" size="lg" className="text-base px-8 py-6 shadow-2xl shadow-black/30 hover:scale-105 transition-all duration-300">
                  Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </motion.div>

            {/* Stats Row */}
            <motion.div
              className="grid grid-cols-3 gap-6 pt-6 mt-2 border-t border-white/10"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {[
                { icon: Sparkles, title: "AI Powered", sub: "Smart Shortlisting" },
                { icon: FileText, title: "Paperless", sub: "100% Digital Workflow" },
                { icon: Zap, title: "Real-time", sub: "Instant Updates" },
              ].map((feature) => (
                <motion.div
                  key={feature.title}
                  className="text-left group cursor-pointer p-2"
                  whileHover={{ y: -5 }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-white/5 border border-white/10 group-hover:bg-white/10 transition-colors">
                      <feature.icon className="w-5 h-5 text-secondary" />
                    </div>
                  </div>
                  <p className="text-lg font-bold text-primary-foreground">{feature.title}</p>
                  <p className="text-xs text-primary-foreground/60">{feature.sub}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Side - Image with Glassmorphism Card */}
          {/* Right Side - Visual Component */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="transform hover:scale-[1.02] transition-transform duration-500">
              <HeroVisuals />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
