import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { SEOHead } from "@/components/seo-head";
import { AdNetwork } from "@/components/AdNetwork";
import { Adsterra } from "@/components/Adsterra";
import {
  Sparkles,
  Zap,
  Shield,
  MessageSquare,
  TrendingUp,
  Users,
  Check,
  User,
  ChevronDown,
  Star,
  ArrowRight,
  X,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const questions = [
  "⚡ How can Fizz help me be more productive?",
  "⚛️ What's the best way to learn React?",
  "💼 Can you help me write a business plan?",
  "💪 How do I stay motivated to exercise?",
  "🔬 Explain quantum computing in simple terms",
  "🗾 What should I pack for a trip to Japan?",
  "🐍 Help me debug this Python code",
  "🤖 Write a short story about a robot",
  "🚀 What are the latest AI trends?",
  "✍️ How can I improve my writing skills?",
];

function RotatingQuestions() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % questions.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative h-5 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.p
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{
            duration: 0.5,
            ease: [0.4, 0, 0.2, 1],
          }}
          className="text-sm absolute inset-0"
        >
          {questions[currentIndex]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

function AnimatedCounter({ value, suffix = "" }: { value: string; suffix?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [displayValue, setDisplayValue] = useState("0");

  useEffect(() => {
    if (!isInView) return;

    // Parse value with suffix multipliers
    let numericValue = parseFloat(value.replace(/[^0-9.]/g, ""));
    const hasM = value.includes("M");
    const hasK = value.includes("K");
    const hasPercent = value.includes("%");
    const hasPlus = value.includes("+");

    // Apply multipliers
    if (hasM) {
      numericValue *= 1000000;
    } else if (hasK) {
      numericValue *= 1000;
    }

    const duration = 2000;
    const steps = 60;
    const increment = numericValue / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current += increment;
      
      if (step >= steps) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        // Format intermediate values with smooth progression
        if (hasPercent) {
          setDisplayValue(current.toFixed(1) + "%");
        } else if (hasM) {
          // Show decimal progression until final value
          const millions = current / 1000000;
          if (millions < 1) {
            setDisplayValue(millions.toFixed(1) + "M" + (hasPlus ? "+" : ""));
          } else {
            setDisplayValue(Math.floor(millions) + "M" + (hasPlus ? "+" : ""));
          }
        } else if (hasK) {
          const thousands = current / 1000;
          if (thousands < 1) {
            setDisplayValue(thousands.toFixed(1) + "K" + (hasPlus ? "+" : ""));
          } else {
            setDisplayValue(Math.floor(thousands) + "K" + (hasPlus ? "+" : ""));
          }
        } else {
          setDisplayValue(Math.floor(current).toString());
        }
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span ref={ref} className="text-5xl md:text-6xl tracking-tight">
      {displayValue}
      {suffix}
    </span>
  );
}

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    // Add page transition class
    document.body.classList.add('page-transition');
    return () => {
      document.body.classList.remove('page-transition');
    };
  }, []);

  const features = [
    {
      emoji: "🌿",
      title: "AI That Remembers You",
      description: "Fizz learns your style, preferences, and goals. Every conversation makes it smarter about you.",
      benefit: "Personal AI assistant",
      unique: "ONLY ON FIZZ"
    },
    {
      emoji: "👥",
      title: "Collaborate in Real-Time",
      description: "Invite teammates to chat together with Fizz. Perfect for brainstorming and teamwork.",
      benefit: "Work together instantly",
      unique: "NOBODY ELSE HAS THIS"
    },
    {
      emoji: "🚀",
      title: "Create Viral Content",
      description: "Use Fizz's Viral Hook Generator to create hooks that spread. Psychology-backed strategies that work.",
      benefit: "Grow your audience fast",
      unique: "EXCLUSIVE TO FIZZ"
    },
  ];

  const pricingTiers = [
    {
      name: "Free",
      emoji: "○",
      price: "0",
      description: "Try Fizz risk-free",
      features: [
        "Unlimited messages forever",
        "Access to 4 core AI personas",
        "Image upload & camera support",
        "Message editing & regeneration",
        "Message pinning & reactions",
        "7-day conversation history",
      ],
      highlighted: false,
      cta: "Get Started",
    },
    {
      name: "Plus",
      emoji: "✨",
      price: "4.99",
      description: "Best value",
      features: [
        "Everything in Free, plus:",
        "AI Personal Memory",
        "Live Collaboration Mode",
        "Viral Hook Generator",
        "All 9 AI Personas",
        "Unlimited custom personas",
        "Persistent history forever",
      ],
      highlighted: true,
      popular: true,
      cta: "Start Plus - $4.99/mo",
    },
    {
      name: "Pro",
      emoji: "⚡",
      price: "14.99",
      description: "For professionals & teams",
      features: [
        "Everything in Plus (including AI Debate & Templates)",
        "GPT-4o with extended context (128k tokens)",
        "Advanced voice mode & text-to-speech",
        "API access for custom integrations",
        "Priority support with 1-hour response",
        "Team collaboration & shared workspaces",
        "Advanced analytics & usage insights",
      ],
      highlighted: false,
      cta: "Go Pro",
    },
  ];

  const stats = [
    { value: "1M+", label: "Active Users" },
    { value: "50M+", label: "Messages Sent" },
    { value: "99.9%", label: "Uptime" },
  ];

  const testimonials = [
    {
      name: "Jessica Martinez",
      role: "Content Creator (2M followers)",
      avatar: "JM",
      rating: 5,
      text: "The Viral Hook Generator made my content explode. My team uses Live Collaboration to brainstorm together. We're making real money with Fizz.",
    },
    {
      name: "Sarah Johnson",
      role: "College Student",
      avatar: "SJ",
      rating: 5,
      text: "Fizz remembers how I learn. My responses get better every conversation. Helped me ace my exams!",
    },
    {
      name: "David Kim",
      role: "Business Owner",
      avatar: "DK",
      rating: 5,
      text: "Our teams use Fizz to collaborate and brainstorm together. It's like having an expert advisor for every discussion. Invaluable.",
    },
  ];

  const comparisons = [
    { feature: "AI That Remembers You", fizz: true, chatgpt: false, claude: false },
    { feature: "Live Collaboration", fizz: true, chatgpt: false, claude: false },
    { feature: "Viral Hook Generator", fizz: true, chatgpt: false, claude: false },
    { feature: "Unlimited Messages (Free)", fizz: true, chatgpt: false, claude: false },
    { feature: "Multiple AI Personas", fizz: true, chatgpt: false, claude: false },
    { feature: "Custom Personas", fizz: true, chatgpt: false, claude: false },
    { feature: "30-Day Money-Back Guarantee", fizz: true, chatgpt: false, claude: false },
    { feature: "Starting Price", fizz: "$0", chatgpt: "$20", claude: "$20" },
  ];

  return (
    <>
      <SEOHead
        title="Fizz - Advanced AI Chat Assistant | Free Unlimited Messages"
        description="Fizz is your intelligent AI assistant powered by GPT-4o. Get instant answers, creative writing help, code assistance, and more. Free unlimited messages forever. Try Fizz AI today!"
        keywords="Fizz, Fizz AI, AI chat, AI assistant, ChatGPT alternative, GPT-4o, free AI chat, AI chatbot, artificial intelligence, conversation AI"
        url="https://fizzai.net"
      />
      <div className="min-h-screen bg-background page-transition">
        {/* Navigation */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border shadow-soft">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6" />
            <span className="text-xl tracking-tight">Fizz</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-features"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-pricing"
            >
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {!isLoading && (
              <>
                {isAuthenticated ? (
                  <>
                    <Button variant="ghost" size="icon" asChild data-testid="button-profile">
                      <Link href="/profile">
                        <User className="h-5 w-5" />
                      </Link>
                    </Button>
                    <Button asChild data-testid="button-try-fizz" className="hover-scale">
                      <Link href="/chat">Open Chat</Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <GoogleSignInButton 
                      onClick={() => { window.location.href = "/api/login"; }}
                    />
                    <Button asChild data-testid="button-try-fizz" className="hover-scale">
                      <Link href="/chat">Try Fizz</Link>
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <div className="relative max-w-7xl mx-auto px-6 py-20 text-center">
          <div className="space-y-8">
            {/* NEW Feature Announcement */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-muted/50"
            >
              <Badge variant="default">NEW</Badge>
              <span className="text-sm font-semibold">
                AI that remembers you and your team
              </span>
              <ArrowRight className="h-4 w-4" />
            </motion.div>

            <div className="space-y-6">
              <h1 className="text-5xl md:text-7xl lg:text-8xl tracking-tight">
                Fizz AI
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                The ONLY AI with features nobody else has.
                <strong className="text-foreground block mt-2">Personal Memory • Real-Time Collaboration • Viral Content Creator</strong>
              </p>
              <p className="text-lg text-foreground max-w-3xl mx-auto">
                Free forever • No credit card needed
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                className="text-base md:text-lg px-6 md:px-8 h-12 md:h-14 w-full sm:w-auto"
                asChild
                data-testid="button-hero-start"
              >
                <Link href="/chat">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Chatting - It's Free
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base md:text-lg px-6 md:px-8 h-12 md:h-14 w-full sm:w-auto"
                data-testid="button-hero-learn"
                onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              >
                See How It Works
              </Button>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                <span>30-Day Money-Back Guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-500" />
                <span>No Credit Card Required</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-green-500" />
                <span>Instant Access • Powered by GPT-4o</span>
              </div>
            </div>


            {/* Floating Chat Preview */}
            <motion.div 
              className="mt-16 max-w-4xl mx-auto"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="border border-border rounded-xl p-1 shadow-lg">
                <div className="rounded-xl overflow-hidden bg-card">
                  <div className="p-8 space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <MessageSquare className="h-5 w-5" />
                      </div>
                      <div className="flex-1 bg-muted/50 px-5 py-4 rounded-3xl">
                        <RotatingQuestions />
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-foreground flex items-center justify-center flex-shrink-0">
                        <Sparkles className="h-5 w-5 text-background" />
                      </div>
                      <div className="flex-1">
                        <p className="text-base leading-relaxed text-muted-foreground">
                          I can assist you with task planning, answering
                          questions, brainstorming ideas, and providing instant
                          insights. Let's accomplish great things together!
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6 border-y border-border bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-3 gap-12 md:gap-16">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                data-testid={`stat-${index}`}
              >
                <div className="mb-2">
                  <AnimatedCounter value={stat.value} />
                </div>
                <p className="text-muted-foreground text-sm md:text-base">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Ads Section - EffectiveGateCPM */}
      <section className="py-8 px-6">
        <div className="max-w-7xl mx-auto flex justify-center">
          <AdNetwork className="w-full max-w-2xl" />
        </div>
      </section>

      {/* Ads Section - Adsterra */}
      <section className="py-8 px-6">
        <div className="max-w-7xl mx-auto flex justify-center">
          <Adsterra className="w-full max-w-2xl" />
        </div>
      </section>

      {/* As Seen On Section */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.p 
            className="text-sm text-muted-foreground mb-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            Trusted by students, developers, and creators worldwide
          </motion.p>
          <motion.div 
            className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-50"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 0.5, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="text-2xl tracking-tight text-muted-foreground">TechCrunch</div>
            <div className="text-2xl tracking-tight text-muted-foreground">Product Hunt</div>
            <div className="text-2xl tracking-tight text-muted-foreground">Hacker News</div>
            <div className="text-2xl tracking-tight text-muted-foreground">The Verge</div>
            <div className="text-2xl tracking-tight text-muted-foreground">Wired</div>
          </motion.div>
        </div>
      </section>

      {/* Unique Features Banner */}
      <section className="py-12 px-6 bg-red-500/10 border-t border-b border-red-500/20">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-2xl md:text-3xl font-bold text-red-600 dark:text-red-400 mb-4">
            Features NO Competitor Has
          </h3>
          <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
            Fizz is the FIRST and ONLY AI platform with these revolutionary capabilities:
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Badge className="bg-red-500 text-white text-sm px-4 py-2">AI Personal Memory</Badge>
            <Badge className="bg-red-500 text-white text-sm px-4 py-2">Live Collaboration</Badge>
            <Badge className="bg-red-500 text-white text-sm px-4 py-2">Viral Hook Generator</Badge>
            <Badge className="bg-red-500 text-white text-sm px-4 py-2">Auto Knowledge Base</Badge>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-5xl md:text-6xl tracking-tight mb-6">
              The Revolutionary Features That Set Us Apart
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Three game-changing capabilities powered by GPT-4o that nobody else offers
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card
                  className="p-6 md:p-8 lg:p-10 h-full hover:border-foreground/20 transition-all relative"
                  data-testid={`card-feature-${index}`}
                >
                  <Badge className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold px-3 py-1">
                    {feature.unique}
                  </Badge>
                  <div className="text-4xl md:text-5xl mb-4 md:mb-6">
                    {feature.emoji}
                  </div>
                  <h3 className="text-xl md:text-2xl mb-3 md:mb-4 font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-sm md:text-base mb-3">
                    {feature.description}
                  </p>
                  <p className="text-xs md:text-sm text-foreground/80 font-medium">
                    ✓ {feature.benefit}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 px-6 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl tracking-tight mb-4 md:mb-6">
              Affordable Pricing for Exclusive Features
            </h2>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto mb-4">
              Get AI Personal Memory, Live Collaboration, and Viral Hooks. Start free, upgrade for advanced access.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-green-600 dark:text-green-400">
              <Check className="h-4 w-4" />
              <span>Cancel anytime • No long-term contracts • Instant upgrades</span>
            </div>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={tier.highlighted ? "sm:col-span-2 lg:col-span-1" : ""}
              >
                <Card
                  className={`p-6 md:p-8 lg:p-10 relative h-full transition-all ${
                    tier.highlighted
                      ? "border-2 border-primary shadow-soft-lg sm:scale-105"
                      : "hover:border-foreground/20"
                  }`}
                  data-testid={`card-pricing-${tier.name.toLowerCase()}`}
                >
                  {tier.popular && (
                    <Badge
                      className="absolute -top-4 left-1/2 -translate-x-1/2 px-6 py-1"
                      data-testid="badge-most-popular"
                    >
                      Most Popular
                    </Badge>
                  )}
                  <div className="space-y-8">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-4xl">{tier.emoji}</span>
                        <h3 className="text-3xl">{tier.name}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {tier.description}
                      </p>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="text-6xl tracking-tight">
                        ${tier.price}
                      </span>
                      <span className="text-muted-foreground text-lg">/month</span>
                    </div>

                    <ul className="space-y-4">
                      {tier.features.map((feature, featureIndex) => (
                        <li
                          key={featureIndex}
                          className="flex items-start gap-3"
                          data-testid={`feature-${tier.name.toLowerCase()}-${featureIndex}`}
                        >
                          <div className="w-5 h-5 rounded-full bg-foreground flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-background" />
                          </div>
                          <span className="text-sm leading-relaxed">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      className="w-full h-12 text-base"
                      variant={tier.highlighted ? "default" : "outline"}
                      asChild
                      data-testid={`button-pricing-${tier.name.toLowerCase()}`}
                    >
                      <Link href={tier.name === 'Free' ? '/chat' : `/subscribe?plan=${tier.name}`}>{tier.cta}</Link>
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl tracking-tight mb-6">
              Loved by Thousands
            </h2>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
              See what our users are saying about Fizz AI
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="p-6 h-full" data-testid={`testimonial-${index}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm">{testimonial.avatar}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{testimonial.name}</h4>
                      <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {testimonial.text}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="py-32 px-6 bg-muted/20">
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl tracking-tight mb-6">
              Why Choose Fizz?
            </h2>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
              See how we compare to other AI assistants
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      <th className="text-left p-4 md:p-6 font-semibold">Feature</th>
                      <th className="text-center p-4 md:p-6 font-semibold">
                        <div className="flex flex-col items-center gap-1">
                          <Sparkles className="h-5 w-5" />
                          <span>Fizz</span>
                        </div>
                      </th>
                      <th className="text-center p-4 md:p-6 text-muted-foreground text-sm">ChatGPT</th>
                      <th className="text-center p-4 md:p-6 text-muted-foreground text-sm">Claude</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisons.map((comparison, index) => (
                      <tr key={index} className="border-b border-border last:border-0" data-testid={`comparison-row-${index}`}>
                        <td className="p-4 md:p-6 text-sm" data-testid={`comparison-feature-${index}`}>{comparison.feature}</td>
                        <td className="text-center p-4 md:p-6" data-testid={`comparison-fizz-${index}`}>
                          {typeof comparison.fizz === "boolean" ? (
                            comparison.fizz ? (
                              <Check className="h-5 w-5 text-green-500 mx-auto" data-testid={`check-fizz-${index}`} />
                            ) : (
                              <X className="h-5 w-5 text-muted-foreground/50 mx-auto" data-testid={`x-fizz-${index}`} />
                            )
                          ) : (
                            <span className="font-semibold text-primary" data-testid={`value-fizz-${index}`}>{comparison.fizz}</span>
                          )}
                        </td>
                        <td className="text-center p-4 md:p-6" data-testid={`comparison-chatgpt-${index}`}>
                          {typeof comparison.chatgpt === "boolean" ? (
                            comparison.chatgpt ? (
                              <Check className="h-5 w-5 text-muted-foreground/50 mx-auto" data-testid={`check-chatgpt-${index}`} />
                            ) : (
                              <X className="h-5 w-5 text-muted-foreground/50 mx-auto" data-testid={`x-chatgpt-${index}`} />
                            )
                          ) : (
                            <span className="text-sm text-muted-foreground" data-testid={`value-chatgpt-${index}`}>{comparison.chatgpt}</span>
                          )}
                        </td>
                        <td className="text-center p-4 md:p-6" data-testid={`comparison-claude-${index}`}>
                          {typeof comparison.claude === "boolean" ? (
                            comparison.claude ? (
                              <Check className="h-5 w-5 text-muted-foreground/50 mx-auto" data-testid={`check-claude-${index}`} />
                            ) : (
                              <X className="h-5 w-5 text-muted-foreground/50 mx-auto" data-testid={`x-claude-${index}`} />
                            )
                          ) : (
                            <span className="text-sm text-muted-foreground" data-testid={`value-claude-${index}`}>{comparison.claude}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 md:py-32 px-6 bg-muted/20">
        <div className="max-w-3xl mx-auto">
          <motion.div
            className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl tracking-tight mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-base md:text-lg text-muted-foreground">
              Everything you need to know about Fizz AI
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Accordion type="single" collapsible className="space-y-4" data-testid="faq-accordion">
              <AccordionItem value="item-1" className="border rounded-xl px-6 bg-background" data-testid="faq-item-0">
                <AccordionTrigger className="text-left hover:no-underline py-5" data-testid="faq-trigger-0">
                  <span className="text-base md:text-lg font-semibold">Is Fizz really free forever?</span>
                </AccordionTrigger>
                <AccordionContent className="text-sm md:text-base text-muted-foreground pb-5" data-testid="faq-content-0">
                  Yes! The Free plan includes unlimited messages with 4 core AI personas, image upload, and all basic features - completely free, no time limits. No credit card required to start.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2" className="border rounded-xl px-6 bg-background" data-testid="faq-item-1">
                <AccordionTrigger className="text-left hover:no-underline py-5" data-testid="faq-trigger-1">
                  <span className="text-base md:text-lg font-semibold">What's the difference between the plans?</span>
                </AccordionTrigger>
                <AccordionContent className="text-sm md:text-base text-muted-foreground pb-5" data-testid="faq-content-1">
                  Free includes 4 personas with unlimited messages. Plus ($4.99/mo) adds all 8 personas, custom persona creation, AI Debate Mode, and Prompt Library. Pro ($14.99/mo) includes everything in Plus plus advanced features and team collaboration.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3" className="border rounded-xl px-6 bg-background" data-testid="faq-item-2">
                <AccordionTrigger className="text-left hover:no-underline py-5" data-testid="faq-trigger-2">
                  <span className="text-base md:text-lg font-semibold">Can I upload images for analysis?</span>
                </AccordionTrigger>
                <AccordionContent className="text-sm md:text-base text-muted-foreground pb-5" data-testid="faq-content-2">
                  Absolutely! All plans support image upload, camera capture, and clipboard paste. Perfect for homework help, identifying objects, analyzing diagrams, and more. Fizz can recognize famous people, landmarks, brands, and solve math problems from photos.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4" className="border rounded-xl px-6 bg-background" data-testid="faq-item-3">
                <AccordionTrigger className="text-left hover:no-underline py-5" data-testid="faq-trigger-3">
                  <span className="text-base md:text-lg font-semibold">How do I cancel my subscription?</span>
                </AccordionTrigger>
                <AccordionContent className="text-sm md:text-base text-muted-foreground pb-5" data-testid="faq-content-3">
                  You can cancel anytime from your Profile page. Click "Manage Subscription" to access the Stripe portal where you can cancel with one click. No cancellation fees, and you keep access until the end of your billing period.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5" className="border rounded-xl px-6 bg-background" data-testid="faq-item-4">
                <AccordionTrigger className="text-left hover:no-underline py-5" data-testid="faq-trigger-4">
                  <span className="text-base md:text-lg font-semibold">Is my data private and secure?</span>
                </AccordionTrigger>
                <AccordionContent className="text-sm md:text-base text-muted-foreground pb-5" data-testid="faq-content-4">
                  Yes! Your conversations are private and encrypted. We never sell your data or use it to train AI models without explicit permission. You can delete your data anytime from your profile settings.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6" className="border rounded-xl px-6 bg-background" data-testid="faq-item-5">
                <AccordionTrigger className="text-left hover:no-underline py-5" data-testid="faq-trigger-5">
                  <span className="text-base md:text-lg font-semibold">What AI personas are included?</span>
                </AccordionTrigger>
                <AccordionContent className="text-sm md:text-base text-muted-foreground pb-5" data-testid="faq-content-5">
                  Free users get Fizz (general), Code Expert, Creative Writer, and Teacher. Plus/Pro users get all 8 personas including Science Expert, Business Advisor, Homework Helper, and Travel Guide, plus unlimited custom persona creation.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </motion.div>

          <motion.div
            className="text-center mt-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <p className="text-muted-foreground mb-4">Still have questions?</p>
            <Button variant="outline" asChild data-testid="button-contact-us">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="px-6 py-2 text-base">
              <Sparkles className="h-4 w-4 mr-2" />
              Join 1M+ Happy Users
            </Badge>
            <h2 className="text-5xl md:text-6xl lg:text-7xl tracking-tight">
              Ready to Get Started?
            </h2>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Start chatting with Fizz today. No credit card required. Unlimited messages. Cancel anytime.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <Button
                size="lg"
                className="text-lg px-8 h-14 w-full sm:w-auto"
                asChild
                data-testid="button-cta-start"
              >
                <Link href="/chat">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Free - No Signup Required
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 h-14 w-full sm:w-auto"
                asChild
                data-testid="button-cta-pricing"
              >
                <Link href="#pricing">
                  View Pricing
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground pt-4">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                <span>Free forever plan</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                <span>No credit card needed</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                <span>Start chatting in seconds</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-foreground flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-background" />
              </div>
              <span className="text-xl">Fizz</span>
            </div>

            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Fizz AI. Powered by GPT-4o. All rights reserved.
            </p>

            <div className="flex items-center gap-6">
              <Link href="/privacy">
                <span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-privacy">
                  Privacy
                </span>
              </Link>
              <Link href="/terms">
                <span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-terms">
                  Terms
                </span>
              </Link>
              <Link href="/contact">
                <span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-contact">
                  Contact
                </span>
              </Link>
            </div>
          </div>
        </div>
      </footer>
      </div>
    </>
  );
}
