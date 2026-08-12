import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const CTA = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url('https://contentstatic.timesjobs.com/img/66737511/Master.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      <div className="absolute inset-0 bg-hero opacity-95 z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(38_92%_55%_/_0.20)_0%,_transparent_70%)] z-0" />
      <div className="container relative z-10">
        <motion.div
          className="max-w-3xl mx-auto text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-5xl font-bold font-display text-primary-foreground mb-6">
            Ready to Transform Your College's Placements?
          </h2>
          <p className="text-lg text-primary-foreground/70 mb-10 max-w-xl mx-auto">
            Join 50+ colleges already using TalentGate. Start your free pilot today — no credit card required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button variant="hero" size="lg" className="text-base px-8 py-6">
                Start Free Pilot <ArrowRight className="ml-1" />
              </Button>
            </Link>
            <Link to="/demo">
              <Button variant="hero-outline" size="lg" className="text-base px-8 py-6">
                Schedule a Demo
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
