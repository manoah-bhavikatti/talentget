import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="py-12 bg-foreground text-background/70">
      <div className="container">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center overflow-hidden p-1">
                <img src="/logo.png" alt="TalentGate" className="h-full w-full object-contain" />
              </div>
              <span className="text-2xl font-bold font-display text-background">
                TalentGate
              </span>
            </Link>
            <p className="text-sm leading-relaxed">
              India's smartest platform for campus placements. Connecting students, colleges, and companies.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-background mb-3">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/#features" className="hover:text-secondary transition-colors">Features</a></li>
              <li><a href="/#pricing" className="hover:text-secondary transition-colors">Pricing</a></li>
              <li><a href="/#how-it-works" className="hover:text-secondary transition-colors">How It Works</a></li>
              <li><Link to="/demo" className="hover:text-secondary transition-colors">Book Demo</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-background mb-3">Get Started</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/register" className="hover:text-secondary transition-colors">Students</Link></li>
              <li><Link to="/register" className="hover:text-secondary transition-colors">Colleges</Link></li>
              <li><Link to="/register" className="hover:text-secondary transition-colors">Companies</Link></li>
              <li><Link to="/login" className="hover:text-secondary transition-colors">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-background mb-3">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-secondary transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-secondary transition-colors">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-secondary transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-secondary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-background/10 pt-8 text-center text-sm">
          © {new Date().getFullYear()} TalentGate. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
