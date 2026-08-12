import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Starter",
    price: "₹50,000",
    period: "/year",
    description: "For small colleges starting their placement journey",
    features: [
      "Up to 500 students",
      "Student & admin dashboards",
      "Company drive management",
      "Email notifications",
      "Basic analytics",
    ],
    popular: false,
    link: "/register",
  },
  {
    name: "Professional",
    price: "₹1,00,000",
    period: "/year",
    description: "For colleges serious about placement outcomes",
    features: [
      "Up to 2,000 students",
      "Everything in Starter",
      "AI-based shortlisting",
      "Interview slot management",
      "Advanced analytics dashboard",
      "Bulk communication tools",
      "Priority support",
    ],
    popular: true,
    link: "/register",
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For university networks and large institutions",
    features: [
      "Unlimited students",
      "Everything in Professional",
      "Multi-campus support",
      "Custom integrations",
      "White-label option",
      "Dedicated account manager",
      "SLA guarantee",
    ],
    popular: false,
    link: "/contact",
  },
];

const Pricing = () => {
  return (
    <section id="pricing" className="py-24 bg-background">
      <div className="container">
        <div className="text-center mb-16">
          <span className="text-sm font-semibold text-secondary uppercase tracking-wider">
            Pricing
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-display mt-2 mb-4">
            Simple, Transparent{" "}
            <span className="text-gradient">Pricing</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">
            Companies join free. Colleges choose a plan that fits their size.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className={`relative p-8 rounded-2xl border ${plan.popular
                  ? "border-secondary bg-card shadow-accent-glow scale-105"
                  : "border-border bg-card shadow-glow"
                }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-secondary text-secondary-foreground text-xs font-bold rounded-full uppercase tracking-wide">
                  Most Popular
                </span>
              )}
              <h3 className="text-xl font-bold font-display mb-1">{plan.name}</h3>
              <p className="text-muted-foreground text-sm mb-4">{plan.description}</p>
              <div className="mb-6">
                <span className="text-4xl font-bold font-display">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link to={plan.link}>
                <Button
                  variant={plan.popular ? "hero" : "outline"}
                  className="w-full"
                  size="lg"
                >
                  {plan.price === "Custom" ? "Contact Sales" : "Get Started"}
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
