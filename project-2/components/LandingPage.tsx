import React, { useState } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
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
  Clock,
  Zap,
  Crown,
  ChevronRight,
  Twitter,
  MessageCircle,
} from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [email, setEmail] = useState('');

  const features = [
    {
      icon: Github,
      title: 'GitHub-Native',
      description: 'Push secrets to GitHub Actions in one click. No more YAML wrestling.',
      link: '#',
    },
    {
      icon: Users,
      title: 'Team-Ready',
      description: 'Role-based access control with full audit logs. Know who accessed what, when.',
      link: '#',
    },
    {
      icon: RotateCw,
      title: 'Auto-Rotate',
      description: 'Schedule rotation on autopilot. Never worry about expired credentials again.',
      link: '#',
    },
  ];

  const painPoints = [
    {
      emoji: '🔓',
      title: '.env files in Git',
      subtitle: '6M+ leaks/year',
    },
    {
      emoji: '📧',
      title: 'Passwords in Slack/email',
      subtitle: 'Security nightmare',
    },
    {
      emoji: '⚠️',
      title: 'No audit trail',
      subtitle: 'Compliance risk',
    },
    {
      emoji: '⏰',
      title: 'Manual rotation',
      subtitle: 'Developer burnout',
    },
  ];

  const steps = [
    {
      number: '01',
      title: 'Connect GitHub',
      description: 'One-click OAuth integration',
      icon: Github,
    },
    {
      number: '02',
      title: 'Add Secrets',
      description: 'Encrypted at rest with AES-256',
      icon: Lock,
    },
    {
      number: '03',
      title: 'Ship Securely',
      description: 'Deploy with confidence',
      icon: Zap,
    },
  ];

  const testimonials = [
    {
      quote: "Finally, secrets management that doesn't suck. Setup took 5 minutes.",
      author: 'Sarah Chen',
      role: 'Engineering Lead',
      company: 'TechStartup',
      avatar: 'SC',
    },
    {
      quote: 'We cut our secret rotation time from hours to seconds. Game changer.',
      author: 'Mike Rodriguez',
      role: 'DevOps Engineer',
      company: 'CloudCo',
      avatar: 'MR',
    },
    {
      quote: 'Best developer experience for secrets. The audit logs saved us during SOC 2.',
      author: 'Emily Johnson',
      role: 'CTO',
      company: 'DataFlow',
      avatar: 'EJ',
    },
  ];

  const pricingPlans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      features: [
        '50 secrets',
        '1 team member',
        'GitHub OAuth',
        'Basic audit logs',
        'Community support',
      ],
      cta: 'Start Free',
      highlighted: false,
    },
    {
      name: 'Team',
      price: '$59',
      period: 'per month',
      features: [
        '500 secrets',
        'Unlimited team members',
        'Advanced audit logs',
        'Auto-rotation',
        'Priority support',
        'Slack integration',
      ],
      cta: 'Start Free Trial',
      highlighted: true,
      badge: 'POPULAR',
    },
    {
      name: 'Enterprise',
      price: '$199',
      period: 'per month',
      features: [
        'Unlimited secrets',
        'SSO/SAML',
        'Custom RBAC',
        'SLA guarantee',
        'Dedicated support',
        'On-premise option',
      ],
      cta: 'Contact Sales',
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Lock className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold hidden sm:inline">SecureVault</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Pricing
              </a>
              <a href="#docs" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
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
      <section className="relative overflow-hidden grid-background">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Stop Leaking Secrets.
              <br />
              <span className="text-primary">Start Shipping Faster.</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Developer-first secrets management for startups. GitHub-native, fully managed, 5-minute setup.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <Button size="lg" className="w-full sm:w-auto text-base px-8" onClick={onGetStarted}>
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-8">
                <Play className="mr-2 h-4 w-4" />
                View Live Demo
              </Button>
            </div>
            <a href="#pricing" className="text-sm text-primary hover:underline">
              See Pricing →
            </a>

            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
              <p className="text-sm text-muted-foreground">Trusted by 400+ startups</p>
              <div className="flex items-center gap-4">
                <Badge variant="secondary" className="gap-1">
                  <Star className="w-3 h-3 fill-primary text-primary" />
                  GitHub
                </Badge>
                <Badge variant="secondary" className="gap-1">
                  <Star className="w-3 h-3 fill-primary text-primary" />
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
              <div className="relative max-w-4xl mx-auto">
                <div className="rounded-lg border border-border bg-card overflow-hidden shadow-2xl">
                  <div className="bg-muted/30 px-4 py-3 flex items-center gap-2 border-b border-border">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-destructive/50" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                      <div className="w-3 h-3 rounded-full bg-accent/50" />
                    </div>
                    <span className="text-xs text-muted-foreground ml-2">SecureVault Dashboard</span>
                  </div>
                  <div className="p-6 bg-gradient-to-br from-background to-muted/20">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 rounded bg-card/50 border border-border/50">
                        <Key className="w-5 h-5 text-primary" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">GitHub API Key</div>
                          <div className="text-xs text-muted-foreground">Last rotated: 2 days ago</div>
                        </div>
                        <Badge className="bg-accent/10 text-accent">Active</Badge>
                      </div>
                      <div className="flex items-center gap-3 p-3 rounded bg-card/50 border border-border/50">
                        <Key className="w-5 h-5 text-primary" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">Stripe Secret Key</div>
                          <div className="text-xs text-muted-foreground">Last rotated: 1 week ago</div>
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
      <section className="py-16 sm:py-24 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Your Secrets Are Everywhere.
              <br />
              <span className="text-muted-foreground">That's The Problem.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {painPoints.map((point, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="text-center h-full">
                  <CardContent className="pt-6">
                    <div className="text-4xl mb-4">{point.emoji}</div>
                    <h3 className="font-semibold mb-2">{point.title}</h3>
                    <p className="text-sm text-muted-foreground">{point.subtitle}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="text-center">
            <div className="inline-block rounded-lg border border-destructive/50 bg-destructive/5 px-6 py-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-destructive" />
                <div className="text-left">
                  <div className="text-3xl font-bold text-destructive">73%</div>
                  <div className="text-sm text-muted-foreground">of startups have leaked secrets in production</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section id="features" className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">One Vault. Zero Headaches.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
                  <Card className="h-full hover:border-primary/50 transition-colors">
                    <CardHeader>
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                      <CardDescription>{feature.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <a href={feature.link} className="text-sm text-primary hover:underline inline-flex items-center">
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
      <section className="py-16 sm:py-24 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground">Get started in three simple steps</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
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
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 border-4 border-background mb-4 relative z-10">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>
                    <div className="text-sm font-mono text-muted-foreground mb-2">{step.number}</div>
                    <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-border z-0" />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Built For Developers, By Developers</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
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
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">{testimonial.avatar}</span>
                      </div>
                      <div>
                        <div className="font-medium">{testimonial.author}</div>
                        <div className="text-sm text-muted-foreground">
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
            <Badge variant="secondary" className="gap-2 py-2 px-4">
              <Shield className="w-4 h-4" />
              SOC 2 Compliant
            </Badge>
            <Badge variant="secondary" className="gap-2 py-2 px-4">
              <Lock className="w-4 h-4" />
              AES-256 Encryption
            </Badge>
            <Badge variant="secondary" className="gap-2 py-2 px-4">
              <CheckCircle2 className="w-4 h-4" />
              99.9% Uptime
            </Badge>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 sm:py-24 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Simple Pricing. No Surprises.</h2>
            <p className="text-lg text-muted-foreground">Choose the plan that fits your needs</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={plan.highlighted ? 'md:-mt-4' : ''}
              >
                <Card className={`h-full relative ${plan.highlighted ? 'border-primary shadow-lg' : ''}`}>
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
                          <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="w-full mt-6"
                      variant={plan.highlighted ? 'default' : 'outline'}
                      onClick={onGetStarted}
                    >
                      {plan.cta}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <p className="text-sm text-muted-foreground">
              30-day money-back guarantee, no questions asked
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
              Ready To Secure Your Startup?
            </h2>
            <Button size="lg" className="h-16 px-12 text-lg mb-6" onClick={onGetStarted}>
              Start Free Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <p className="text-sm text-muted-foreground">
              No credit card required • 5-minute setup • Cancel anytime
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Features</a></li>
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Pricing</a></li>
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Docs</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">About</a></li>
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Blog</a></li>
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Status</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Privacy</a></li>
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Terms</a></li>
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Newsletter</h4>
              <p className="text-sm text-muted-foreground mb-3">Get security tips</p>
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

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <Lock className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">SecureVault</span>
            </div>
            <div className="flex items-center gap-6">
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
