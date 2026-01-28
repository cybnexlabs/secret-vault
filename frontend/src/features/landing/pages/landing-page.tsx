import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Lock,
  Github,
  Shield,
  Key,
  Users,
  RotateCw,
  CheckCircle2,
  Star,
  Play,
  ArrowRight,
  Mail,
  AlertTriangle,
  Zap,
  ChevronRight,
  Twitter,
  MessageCircle,
} from "lucide-react";
import { motion } from "framer-motion";

export function LandingPage() {
  const navigate = useNavigate();
  const onGetStarted = () => navigate("/login");
  const [email, setEmail] = useState("");

  const features = [
    {
      icon: Github,
      title: "GitHub-Native",
      description: "Push secrets to GitHub Actions in one click. No more YAML wrestling.",
      link: "#",
    },
    {
      icon: Users,
      title: "Team-Ready",
      description: "Role-based access control with full audit logs. Know who accessed what, when.",
      link: "#",
    },
    {
      icon: RotateCw,
      title: "Auto-Rotate",
      description: "Schedule rotation on autopilot. Never worry about expired credentials again.",
      link: "#",
    },
  ];

  const painPoints = [
    {
      emoji: "🔓",
      title: ".env files in Git",
      subtitle: "6M+ leaks/year",
    },
    {
      emoji: "📧",
      title: "Passwords in Slack/email",
      subtitle: "Security nightmare",
    },
    {
      emoji: "⚠️",
      title: "No audit trail",
      subtitle: "Compliance risk",
    },
    {
      emoji: "⏰",
      title: "Manual rotation",
      subtitle: "Developer burnout",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Connect GitHub",
      description: "One-click OAuth integration",
      icon: Github,
    },
    {
      number: "02",
      title: "Add Secrets",
      description: "Encrypted at rest with AES-256",
      icon: Lock,
    },
    {
      number: "03",
      title: "Ship Securely",
      description: "Deploy with confidence",
      icon: Zap,
    },
  ];

  const testimonials = [
    {
      quote: "Finally, secrets management that doesn't suck. Setup took 5 minutes.",
      author: "Sarah Chen",
      role: "Engineering Lead",
      company: "TechStartup",
      avatar: "SC",
    },
    {
      quote: "We cut our secret rotation time from hours to seconds. Game changer.",
      author: "Mike Rodriguez",
      role: "DevOps Engineer",
      company: "CloudCo",
      avatar: "MR",
    },
    {
      quote: "Best developer experience for secrets. The audit logs saved us during SOC 2.",
      author: "Emily Johnson",
      role: "CTO",
      company: "DataFlow",
      avatar: "EJ",
    },
  ];

  const pricingPlans = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      features: [
        "50 secrets",
        "1 team member",
        "GitHub OAuth",
        "Basic audit logs",
        "Community support",
      ],
      cta: "Start Free",
      highlighted: false,
    },
    {
      name: "Team",
      price: "$59",
      period: "per month",
      features: [
        "500 secrets",
        "Unlimited team members",
        "Advanced audit logs",
        "Auto-rotation",
        "Priority support",
        "Slack integration",
      ],
      cta: "Start Free Trial",
      highlighted: true,
      badge: "POPULAR",
    },
    {
      name: "Enterprise",
      price: "$199",
      period: "per month",
      features: [
        "Unlimited secrets",
        "SSO/SAML",
        "Custom RBAC",
        "SLA guarantee",
        "Dedicated support",
        "On-premise option",
      ],
      cta: "Contact Sales",
      highlighted: false,
    },
  ];

  return (
    <div className="bg-background min-h-screen">
      {/* Navigation */}
      <nav className="border-border bg-background/80 sticky top-0 z-50 border-b backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-lg">
                <Lock className="text-primary-foreground h-5 w-5" />
              </div>
              <span className="hidden text-xl font-semibold sm:inline">SecretVault</span>
            </div>
            <div className="hidden items-center gap-8 md:flex">
              <a
                href="#features"
                className="text-muted-foreground hover:text-foreground text-sm transition-colors"
              >
                Features
              </a>
              <a
                href="#pricing"
                className="text-muted-foreground hover:text-foreground text-sm transition-colors"
              >
                Pricing
              </a>
              <a
                href="#docs"
                className="text-muted-foreground hover:text-foreground text-sm transition-colors"
              >
                Docs
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={onGetStarted}>
                Sign In
              </Button>
              <Button size="sm" onClick={onGetStarted}>
                Start Free Trial
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="grid-background relative overflow-hidden">
        <div className="from-primary/5 pointer-events-none absolute inset-0 bg-gradient-to-b to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-4xl text-center"
          >
            <h1 className="mb-6 text-4xl leading-tight font-bold sm:text-5xl lg:text-6xl">
              Stop Leaking Secrets.
              <br />
              <span className="text-primary">Start Shipping Faster.</span>
            </h1>
            <p className="text-muted-foreground mx-auto mb-8 max-w-2xl text-lg sm:text-xl">
              Developer-first secrets management for startups. GitHub-native, fully managed,
              5-minute setup.
            </p>
            <div className="mb-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" className="w-full px-8 text-base sm:w-auto" onClick={onGetStarted}>
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" className="w-full px-8 text-base sm:w-auto">
                <Play className="mr-2 h-4 w-4" />
                View Live Demo
              </Button>
            </div>
            <a href="#pricing" className="text-primary text-sm hover:underline">
              See Pricing →
            </a>

            <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
              <p className="text-muted-foreground text-sm">Trusted by 400+ startups</p>
              <div className="flex items-center gap-4">
                <Badge variant="secondary" className="gap-1">
                  <Star className="fill-primary text-primary h-3 w-3" />
                  GitHub
                </Badge>
                <Badge variant="secondary" className="gap-1">
                  <Star className="fill-primary text-primary h-3 w-3" />
                  ProductHunt
                </Badge>
              </div>
            </div>

            {/* Hero Visual */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-16"
            >
              <div className="relative mx-auto max-w-4xl">
                <div className="border-border bg-card overflow-hidden rounded-lg border shadow-2xl">
                  <div className="bg-muted/30 border-border flex items-center gap-2 border-b px-4 py-3">
                    <div className="flex gap-1.5">
                      <div className="bg-destructive/50 h-3 w-3 rounded-full" />
                      <div className="h-3 w-3 rounded-full bg-yellow-500/50" />
                      <div className="bg-accent/50 h-3 w-3 rounded-full" />
                    </div>
                    <span className="text-muted-foreground ml-2 text-xs">
                      SecretVault Dashboard
                    </span>
                  </div>
                  <div className="from-background to-muted/20 bg-gradient-to-br p-6">
                    <div className="space-y-3">
                      <div className="bg-card/50 border-border/50 flex items-center gap-3 rounded border p-3">
                        <Key className="text-primary h-5 w-5" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">GitHub API Key</div>
                          <div className="text-muted-foreground text-xs">
                            Last rotated: 2 days ago
                          </div>
                        </div>
                        <Badge className="bg-accent/10 text-accent">Active</Badge>
                      </div>
                      <div className="bg-card/50 border-border/50 flex items-center gap-3 rounded border p-3">
                        <Key className="text-primary h-5 w-5" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">Stripe Secret Key</div>
                          <div className="text-muted-foreground text-xs">
                            Last rotated: 1 week ago
                          </div>
                        </div>
                        <Badge className="bg-yellow-500/10 text-yellow-500">Expiring Soon</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="bg-muted/20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              Your Secrets Are Everywhere.
              <br />
              <span className="text-muted-foreground">That's The Problem.</span>
            </h2>
          </div>

          <div className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {painPoints.map((point, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full text-center">
                  <CardContent className="pt-6">
                    <div className="mb-4 text-4xl">{point.emoji}</div>
                    <h3 className="mb-2 font-semibold">{point.title}</h3>
                    <p className="text-muted-foreground text-sm">{point.subtitle}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="text-center">
            <div className="border-destructive/50 bg-destructive/5 inline-block rounded-lg border px-6 py-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="text-destructive h-6 w-6" />
                <div className="text-left">
                  <div className="text-destructive text-3xl font-bold">73%</div>
                  <div className="text-muted-foreground text-sm">
                    of startups have leaked secrets in production
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section id="features" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">One Vault. Zero Headaches.</h2>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="hover:border-primary/50 h-full transition-colors">
                    <CardHeader>
                      <div className="bg-primary/10 mb-4 flex h-12 w-12 items-center justify-center rounded-lg">
                        <Icon className="text-primary h-6 w-6" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                      <CardDescription>{feature.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <a
                        href={feature.link}
                        className="text-primary inline-flex items-center text-sm hover:underline"
                      >
                        Learn more
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </a>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-muted/20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">How It Works</h2>
            <p className="text-muted-foreground text-lg">Get started in three simple steps</p>
          </div>

          <div className="relative grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  <div className="text-center">
                    <div className="bg-primary/10 border-background relative z-10 mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full border-4">
                      <Icon className="text-primary h-8 w-8" />
                    </div>
                    <div className="text-muted-foreground mb-2 font-mono text-sm">
                      {step.number}
                    </div>
                    <h3 className="mb-2 text-xl font-semibold">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="bg-border absolute top-8 left-1/2 z-0 hidden h-0.5 w-full md:block" />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              Built For Developers, By Developers
            </h2>
          </div>

          <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full">
                  <CardContent className="pt-6">
                    <p className="text-muted-foreground mb-6 italic">"{testimonial.quote}"</p>
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
                        <span className="text-primary text-sm font-medium">
                          {testimonial.avatar}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium">{testimonial.author}</div>
                        <div className="text-muted-foreground text-sm">
                          {testimonial.role} at {testimonial.company}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8">
            <Badge variant="secondary" className="gap-2 px-4 py-2">
              <Shield className="h-4 w-4" />
              SOC 2 Compliant
            </Badge>
            <Badge variant="secondary" className="gap-2 px-4 py-2">
              <Lock className="h-4 w-4" />
              AES-256 Encryption
            </Badge>
            <Badge variant="secondary" className="gap-2 px-4 py-2">
              <CheckCircle2 className="h-4 w-4" />
              99.9% Uptime
            </Badge>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-muted/20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">Simple Pricing. No Surprises.</h2>
            <p className="text-muted-foreground text-lg">Choose the plan that fits your needs</p>
          </div>

          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 md:grid-cols-3">
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={plan.highlighted ? "md:-mt-4" : ""}
              >
                <Card
                  className={`relative h-full ${plan.highlighted ? "border-primary shadow-lg" : ""}`}
                >
                  {plan.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-primary text-primary-foreground">{plan.badge}</Badge>
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                    <div className="mt-4">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground ml-2">/ {plan.period}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-3">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="text-accent mt-0.5 h-5 w-5 shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="mt-6 w-full"
                      variant={plan.highlighted ? "default" : "outline"}
                      onClick={onGetStarted}
                    >
                      {plan.cta}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-muted-foreground text-sm">
              30-day money-back guarantee, no questions asked
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="from-primary/10 via-accent/5 absolute inset-0 bg-gradient-to-br to-transparent" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="mb-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
              Ready To Secure Your Startup?
            </h2>
            <Button size="lg" className="mb-6 h-16 px-12 text-lg" onClick={onGetStarted}>
              Start Free Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <p className="text-muted-foreground text-sm">
              No credit card required • 5-minute setup • Cancel anytime
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-border bg-muted/20 border-t">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 grid grid-cols-2 gap-8 md:grid-cols-4">
            <div>
              <h4 className="mb-4 font-semibold">Product</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground text-sm">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground text-sm">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground text-sm">
                    Docs
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Company</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground text-sm">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground text-sm">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground text-sm">
                    Status
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Legal</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground text-sm">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground text-sm">
                    Terms
                  </a>
                </li>
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground text-sm">
                    Security
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Newsletter</h4>
              <p className="text-muted-foreground mb-3 text-sm">Get security tips</p>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-input-background text-sm"
                />
                <Button size="sm">
                  <Mail className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <Separator className="mb-8" />

          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="bg-primary flex h-6 w-6 items-center justify-center rounded">
                <Lock className="text-primary-foreground h-4 w-4" />
              </div>
              <span className="font-semibold">SecretVault</span>
            </div>
            <div className="flex items-center gap-6">
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Github className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <MessageCircle className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
