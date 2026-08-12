import { useState, useEffect } from "react";
import { GraduationCap, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const isHomePage = pathname === "/";

  // Force scrolled state (solid background) on non-home pages so text is visible
  const isSolid = scrolled || !isHomePage;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
        isSolid
          ? "bg-background/80 backdrop-blur-md border-border shadow-sm py-2"
          : "bg-transparent border-transparent py-4"
      )}
    >
      <div className="container flex items-center justify-between h-12">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex items-center justify-center h-12 w-12 rounded-full bg-white shadow-md overflow-hidden p-1">
            <img
              src="/logo.png"
              alt="TalentGate"
              className="h-full w-full object-contain"
            />
          </div>
          <span className={cn(
            "text-2xl font-bold font-display tracking-tight transition-colors",
            isSolid ? "text-foreground" : "text-primary-foreground"
          )}>
            TalentGate
          </span>
        </Link>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2"
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <X className={isSolid ? "text-foreground" : "text-primary-foreground"} />
          ) : (
            <Menu className={isSolid ? "text-foreground" : "text-primary-foreground"} />
          )}
        </button>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {[
            { label: "Features", href: "/#features" },
            { label: "How It Works", href: "/#how-it-works" },
            { label: "Pricing", href: "/#pricing" },
            { label: "Contact", href: "/contact" },
          ].map(link => (
            <a
              key={link.label}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                isSolid ? "text-foreground/70" : "text-primary-foreground/80 hover:text-white"
              )}
            >
              {link.label}
            </a>
          ))}

          <Link
            to="/demo"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              isSolid ? "text-foreground/70" : "text-primary-foreground/80 hover:text-white"
            )}
          >
            Demo
          </Link>

          <div className="flex items-center gap-4 ml-4">
            <Link to="/login">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  isSolid ? "hover:bg-primary/5 text-foreground" : "text-primary-foreground hover:bg-white/10 hover:text-white"
                )}
              >
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button
                size="sm"
                className={cn(
                  "transition-all shadow-lg",
                  isSolid ? "" : "bg-white text-primary hover:bg-white/90"
                )}
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {
        open && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-background border-b border-border p-4 shadow-lg animate-in slide-in-from-top-2">
            <div className="flex flex-col gap-4">
              {[
                { label: "Features", href: "/#features" },
                { label: "How It Works", href: "/#how-it-works" },
                { label: "Pricing", href: "/#pricing" },
                { label: "Contact", href: "/contact" },
              ].map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium text-foreground/80 hover:text-primary"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <Link
                to="/demo"
                className="text-sm font-medium text-foreground/80 hover:text-primary"
                onClick={() => setOpen(false)}
              >
                Demo
              </Link>
              <div className="flex flex-col gap-2 pt-4 border-t">
                <Link to="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">Login</Button>
                </Link>
                <Link to="/register" onClick={() => setOpen(false)}>
                  <Button className="w-full">Get Started</Button>
                </Link>
              </div>
            </div>
          </div>
        )
      }
    </nav >
  );
};

export default Navbar;
