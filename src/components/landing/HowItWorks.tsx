import { motion } from "framer-motion";
import { useState } from "react";
import { GraduationCap, Building2, Users } from "lucide-react";

const userTypes = [
  {
    id: "students",
    label: "For Students",
    icon: GraduationCap,
    steps: [
      {
        step: "01",
        title: "Build Your Profile",
        description: "Create a standout profile with verified academic records, skills, and portfolio links (GitHub, LinkedIn) to impress recruiters.",
        image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80",
        features: [
          "Auto-verified academic records",
          "GitHub & LinkedIn integration",
          "Showcase projects & skills"
        ]
      },
      {
        step: "02",
        title: "Discover Opportunities",
        description: "Get instant notifications about campus drives matching your profile. Access the Mock Prep Hub and connect with Alumni for guidance.",
        image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
        features: [
          "Smart job matching",
          "Mock Prep & Alumni Chat",
          "Eligibility auto-check"
        ]
      },
      {
        step: "03",
        title: "Apply & Track",
        description: "One-click applications with real-time tracking. Get updates on interview rounds, schedules, and feedback instantly.",
        image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80",
        features: [
          "One-click applications",
          "Interview round tracking",
          "Instant feedback updates"
        ]
      },
      {
        step: "04",
        title: "Get Placed",
        description: "Track your final status, get selected for your dream roles, view analytics, and kickstart your career directly from the platform!",
        image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80",
        features: [
          "Track selection status",
          "Placement analytics",
          "Career dashboard"
        ]
      }
    ]
  },
  {
    id: "college",
    label: "For College TPO",
    icon: Building2,
    steps: [
      {
        step: "01",
        title: "Setup Your College",
        description: "Register your institution, configure departments, set eligibility criteria, and manage placement policies in minutes.",
        image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80",
        features: [
          "Quick college registration",
          "Department management",
          "Custom eligibility rules"
        ]
      },
      {
        step: "02",
        title: "Manage Students",
        description: "Verify student profiles, track academic performance, and monitor placement statistics securely from your dashboard.",
        image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
        features: [
          "Student verification system",
          "Track placement progress",
          "Bulk data management"
        ]
      },
      {
        step: "03",
        title: "Coordinate Drives",
        description: "Schedule campus drives, manage company visits, coordinate interview rounds, and ensure smooth placement operations.",
        image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80",
        features: [
          "Drive scheduling",
          "Company coordination",
          "Interview management"
        ]
      },
      {
        step: "04",
        title: "Track & Report",
        description: "Generate comprehensive placement reports, analyze trends, and showcase your college's placement success to stakeholders.",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
        features: [
          "Detailed analytics",
          "Custom reports",
          "Success metrics"
        ]
      }
    ]
  },
  {
    id: "company",
    label: "For Companies",
    icon: Users,
    steps: [
      {
        step: "01",
        title: "Post Job Drives",
        description: "Create detailed job postings with role requirements, package details, and eligibility criteria. Reach thousands of students instantly.",
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
        features: [
          "Easy job posting",
          "Custom requirements",
          "Wide reach"
        ]
      },
      {
        step: "02",
        title: "Smart Matching",
        description: "Filter candidates by specific colleges and let our AI match requirements with eligible students. Communicate easily via company chat.",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
        features: [
          "Advanced college filters",
          "Pre-filtered candidates",
          "Streamlined communication"
        ]
      },
      {
        step: "03",
        title: "Manage Applications",
        description: "Review applications, schedule interviews, share feedback, and manage multiple rounds seamlessly from one dashboard.",
        image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
        features: [
          "Centralized dashboard",
          "Interview scheduling",
          "Feedback management"
        ]
      },
      {
        step: "04",
        title: "Hire Top Talent",
        description: "Shortlist your preferred candidates, manage selection statuses, and build your dream team from India's brightest minds.",
        image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
        features: [
          "Easy status updates",
          "Quick onboarding",
          "Talent pipeline"
        ]
      }
    ]
  }
];

const HowItWorks = () => {
  const [activeTab, setActiveTab] = useState("students");
  const currentUserType = userTypes.find(ut => ut.id === activeTab);

  return (
    <section id="how-it-works" className="py-24 bg-muted/30">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="text-sm font-semibold text-accent uppercase tracking-wider">
            How It Works
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-display mt-2 mb-4">
            Simple Steps to{" "}
            <span className="text-gradient">Success</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg mt-4">
            Tailored workflows for students, colleges, and companies. Choose your role to see how we make placements effortless.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-4 mb-16">
          {userTypes.map((userType) => {
            const Icon = userType.icon;
            return (
              <button
                key={userType.id}
                onClick={() => setActiveTab(userType.id)}
                className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-semibold transition-all duration-300 ${activeTab === userType.id
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-105"
                  : "bg-background border border-border hover:border-primary/50 hover:shadow-md"
                  }`}
              >
                <Icon className="w-5 h-5" />
                <span>{userType.label}</span>
              </button>
            );
          })}
        </div>

        {/* Steps Content */}
        <div className="space-y-24">
          {currentUserType?.steps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`flex flex-col ${index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                } items-center gap-12 lg:gap-20`}
            >
              {/* Image Section */}
              <div className="w-full lg:w-1/2">
                <div className="relative group">
                  <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500 rounded-2xl opacity-20 blur-xl group-hover:opacity-30 transition-opacity duration-500" />
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10 aspect-[4/3]">
                    <img
                      src={step.image}
                      alt={step.title}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  </div>

                  {/* Floating Number Badge */}
                  <div className="absolute -top-6 -left-6 w-20 h-20 bg-background rounded-2xl shadow-xl flex items-center justify-center border border-border/50 rotate-3 transition-transform group-hover:rotate-0 duration-300">
                    <span className="text-4xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-br from-blue-600 via-purple-600 to-orange-500">
                      {step.step}
                    </span>
                  </div>
                </div>
              </div>

              {/* Text Section */}
              <div className="w-full lg:w-1/2 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-sm font-medium mb-6">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                  Step {step.step}
                </div>
                <h3 className="text-3xl md:text-4xl font-bold font-display mb-6 leading-tight">
                  {step.title}
                </h3>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  {step.description}
                </p>
                <ul className="space-y-4">
                  {step.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-3.5 h-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-muted-foreground font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
