import { motion } from "framer-motion";
import {
  ClipboardList,
  BarChart3,
  Bell,
  Shield,
  Building,
  UserCheck,
  Users,
  Video,
  Code,
} from "lucide-react";

const features = [
  {
    icon: ClipboardList,
    title: "Student Dashboard",
    description:
      "View companies, roles, packages & eligibility. Apply, withdraw, and track your application status in real-time.",
  },
  {
    icon: Building,
    title: "College Admin Panel",
    description:
      "Add companies, manage drives, view student applications, and track placement statistics — no more spreadsheets.",
  },
  {
    icon: UserCheck,
    title: "Company Portal",
    description:
      "Browse applied students, shortlist candidates, schedule interviews, and manage the entire hiring pipeline.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    description:
      "Placement %, average packages, top recruiters, department-wise stats — all visualized in beautiful dashboards.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description:
      "Email and in-app alerts for new drives, application updates, interview schedules, and results.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description:
      "Role-based access, data encryption, and privacy controls. Only authorized users see what they should.",
  },
  {
    icon: Users,
    title: "Alumni Network & Mentorship",
    description:
      "Connect with alumni, seek guidance, and build a strong professional network with seamless 1-on-1 and group chats.",
  },
  {
    icon: Video,
    title: "Mock Prep Hub",
    description:
      "Prepare for interviews with curated video tutorials and comprehensive practice tests tailored for your success.",
  },
  {
    icon: Code,
    title: "Portfolio Integration",
    description:
      "Showcase your technical journey with GitHub and LinkedIn links to present a strong profile to top recruiters.",
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const Features = () => {
  return (
    <section id="features" className="py-24 bg-background">
      <div className="container">
        <div className="text-center mb-16">
          <span className="text-sm font-semibold text-secondary uppercase tracking-wider">
            Features
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-display mt-2 mb-4">
            Everything You Need for{" "}
            <span className="text-gradient">Seamless Placements</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            From application tracking to analytics, PlacementHub covers every step of the campus placement journey.
          </p>
        </div>

        <motion.div
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              variants={item}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group relative p-8 rounded-3xl bg-card border border-border/50 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300 ${i % 3 === 0 ? "bg-blue-500/10 text-blue-600" :
                i % 3 === 1 ? "bg-purple-500/10 text-purple-600" :
                  "bg-pink-500/10 text-pink-600"
                }`}>
                <feature.icon className="w-7 h-7" />
              </div>

              <h3 className="text-xl font-bold font-display mb-3 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>

              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Features;
