import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Search,
  User,
  Radar,
  TrendingUp,
  Menu,
  X,
  ArrowRight,
  Layers,
  Target,
  MapPin,
  Sparkles,
  Briefcase,
  CheckCircle2,
  Zap,
  ShieldCheck,
  Mail,
  SlidersHorizontal,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  Pause,
  Play,
  Quote,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
  useMotionValue,
  useSpring,
  useTransform,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import MatchRing from '../components/MatchRing';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import ThemeToggle from '../components/ThemeToggle';
import ScrollProgress from '../components/ScrollProgress';
import usePageMeta from '../hooks/usePageMeta';
import { EASE_OUT_EXPO, VIEWPORT_CONFIG } from '../components/motion';

const ROTATING_WORDS = ['opportunities', 'internships', 'remote roles', 'dream offers'];

const TRUSTED_SOURCES = [
  'LinkedIn',
  'Indeed',
  'RemoteOK',
  'Arbeitnow',
  'Jobicy',
  'Hacker News',
  'Working Nomads',
  'Company Career Pages',
];

const SAMPLE_MARQUEE_MATCHES = [
  {
    title: 'Senior Product Designer',
    company: 'Linear Dynamics',
    location: 'Remote (USA / Canada)',
    score: 94,
    tags: ['Product Design', 'Figma', 'SaaS'],
  },
  {
    title: 'Full-Stack Engineer',
    company: 'Vercel Labs',
    location: 'Remote (Global)',
    score: 91,
    tags: ['React', 'TypeScript', 'Node.js'],
  },
  {
    title: 'Frontend Platform Intern',
    company: 'Raycast',
    location: 'Remote (Europe)',
    score: 88,
    tags: ['React', 'Tailwind', 'Motion'],
  },
  {
    title: 'AI Product Engineer',
    company: 'Perplexity',
    location: 'San Francisco / Remote',
    score: 86,
    tags: ['Python', 'Next.js', 'LLMs'],
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Placeholder testimonial — replace with a real user quote about saving hours every week instead of refreshing job boards.',
    name: 'Alex Morgan',
    role: 'Software Engineer (Sample)',
  },
  {
    quote:
      'Placeholder testimonial — replace with a quote highlighting how daily ranked digests surfaced an internship before it closed.',
    name: 'Samira Patel',
    role: 'CS Graduate (Sample)',
  },
  {
    quote:
      'Placeholder testimonial — replace with a quote about tracking applications from Found to Offer in one calm workspace.',
    name: 'Jordan Lee',
    role: 'Product Designer (Sample)',
  },
];

const FAQS = [
  {
    q: 'How often does Job Hunter scan for new jobs?',
    a: 'Our background pipeline runs automatically every 6 hours, collecting, deduplicating, and scoring new roles against your profile. You can also trigger a manual Scan Now from your dashboard.',
  },
  {
    q: 'Are these real jobs or mock listings?',
    a: 'Every opportunity comes from real, live sources (APIs, RSS feeds, and career boards) with direct apply links to the original posting.',
  },
  {
    q: 'How is the 0–100% match score calculated?',
    a: 'Your score weighs your selected technologies, target role keywords, location preference, and experience level so the strongest fits rise to the top.',
  },
  {
    q: 'Is Job Hunter free to use?',
    a: 'Yes! You can create an account, configure filters, track applications, and receive curated match digests for free with no credit card required.',
  },
];

function CountUpStat({ end, suffix = '', label }) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-30px' });
  const [val, setVal] = useState(prefersReducedMotion ? end : 0);

  useEffect(() => {
    if (prefersReducedMotion || !isInView) return;
    let raf;
    const duration = 950;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * end));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [end, isInView, prefersReducedMotion]);

  return (
    <div className="glass-pill px-4 py-2.5 rounded-2xl flex items-center gap-2.5" ref={ref}>
      <span className="font-heading font-extrabold text-lg tabular-nums text-brand-green dark:text-brand-gold">
        {val}
        {suffix}
      </span>
      <span className="text-xs font-medium text-theme-secondary">{label}</span>
    </div>
  );
}

function HeroVisual() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef(null);
  const rafRef = useRef(null);
  const [livePaused, setLivePaused] = useState(false);
  const [showPop, setShowPop] = useState(true);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const springX = useSpring(mx, { stiffness: 110, damping: 18 });
  const springY = useSpring(my, { stiffness: 110, damping: 18 });

  const layer1X = useTransform(springX, [-0.5, 0.5], [-12, 12]);
  const layer1Y = useTransform(springY, [-0.5, 0.5], [-12, 12]);
  const layer2X = useTransform(springX, [-0.5, 0.5], [16, -16]);
  const layer2Y = useTransform(springY, [-0.5, 0.5], [16, -16]);
  const layer3X = useTransform(springX, [-0.5, 0.5], [-20, 20]);
  const layer3Y = useTransform(springY, [-0.5, 0.5], [-20, 20]);

  useEffect(() => {
    if (prefersReducedMotion || livePaused) return;
    const interval = setInterval(() => {
      setShowPop((prev) => !prev);
    }, 6000);
    return () => clearInterval(interval);
  }, [prefersReducedMotion, livePaused]);

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !containerRef.current || rafRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    rafRef.current = requestAnimationFrame(() => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        mx.set((clientX - rect.left) / rect.width - 0.5);
        my.set((clientY - rect.top) / rect.height - 0.5);
      }
      rafRef.current = null;
    });
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full aspect-square max-w-md mx-auto lg:max-w-lg flex items-center justify-center"
    >
      {/* Animated Dashed Connecting Paths */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full z-0 pointer-events-none"
        viewBox="0 0 400 400"
        fill="none"
      >
        <motion.path
          d="M 70 110 C 150 40, 260 150, 330 65"
          stroke="#C8664A"
          strokeWidth="2.5"
          strokeDasharray="7 7"
          strokeLinecap="round"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 0.75 }}
          transition={{ duration: 1.4, ease: EASE_OUT_EXPO }}
        />
        <motion.path
          d="M 75 305 C 165 250, 250 355, 330 265"
          stroke="#123F30"
          strokeWidth="2.5"
          strokeDasharray="7 7"
          strokeLinecap="round"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 0.65 }}
          transition={{ duration: 1.6, delay: 0.2, ease: EASE_OUT_EXPO }}
        />
      </svg>

      {/* Back Depth Layer: Warm Terracotta & Gold Glass Tiles */}
      <motion.div
        style={!prefersReducedMotion ? { x: layer1X, y: layer1Y } : undefined}
        animate={
          !prefersReducedMotion
            ? { y: [-6, 6, -6], rotate: [-5, -2, -5] }
            : undefined
        }
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -translate-x-20 -translate-y-20 w-36 h-36 rounded-3xl bg-gradient-to-br from-[#C8664A]/85 to-[#C8664A]/55 backdrop-blur-md border border-white/50 shadow-[0_20px_40px_-12px_rgba(200,102,74,0.4)] z-10"
      />

      <motion.div
        style={!prefersReducedMotion ? { x: layer1X, y: layer1Y } : undefined}
        animate={
          !prefersReducedMotion
            ? { y: [5, -5, 5], rotate: [10, 14, 10] }
            : undefined
        }
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute translate-x-24 -translate-y-24 w-28 h-28 rounded-3xl bg-gradient-to-br from-[#D9A05B]/85 to-[#D9A05B]/55 backdrop-blur-md border border-white/60 shadow-[0_18px_36px_-12px_rgba(217,160,91,0.4)] z-10"
      />

      {/* Mid Layer: Live-Feeling Frosted Top Match Card (Real Content) */}
      <motion.div
        style={!prefersReducedMotion ? { x: layer2X, y: layer2Y } : undefined}
        animate={
          !prefersReducedMotion
            ? { y: [-5, 5, -5], rotate: [-1, 1.2, -1] }
            : undefined
        }
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="glass-strong relative z-20 w-72 sm:w-80 rounded-[26px] p-5"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-green to-[#0D2E23] text-white flex items-center justify-center shadow-sm shrink-0">
              <Briefcase className="w-5 h-5 text-brand-gold" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-theme-accent">
                Top Match
              </p>
              <p className="text-sm font-bold text-theme-primary truncate">
                Frontend Engineer
              </p>
              <p className="text-xs font-medium text-theme-secondary truncate">
                Vercel Labs • 2h ago
              </p>
            </div>
          </div>
          <MatchRing score={96} size={60} strokeWidth={7} label="" />
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {['React', 'TypeScript', 'Next.js'].map((t) => (
            <span
              key={t}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-green/10 dark:bg-white/10 text-theme-primary"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-brand-green/10 dark:border-white/10">
          <span className="text-xs font-semibold text-theme-secondary flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-brand-orange" /> Remote (Global)
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-green dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" /> Auto-ranked
          </span>
        </div>
      </motion.div>

      {/* Foreground Orbiting Glass Badges */}
      <motion.div
        style={!prefersReducedMotion ? { x: layer3X, y: layer3Y } : undefined}
        animate={!prefersReducedMotion ? { y: [6, -6, 6] } : undefined}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
        className="glass-strong absolute top-5 left-2 sm:left-6 z-30 px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5"
      >
        <div className="w-8 h-8 rounded-full bg-brand-green flex items-center justify-center">
          <Search className="w-4 h-4 text-brand-gold" />
        </div>
        <div className="text-left">
          <p className="text-[11px] font-bold text-theme-primary">100+ Sources</p>
          <p className="text-[10px] text-theme-secondary">Scanning 24/7</p>
        </div>
      </motion.div>

      <motion.div
        style={!prefersReducedMotion ? { x: layer3X, y: layer3Y } : undefined}
        animate={!prefersReducedMotion ? { y: [-5, 5, -5] } : undefined}
        transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut' }}
        className="glass-strong absolute top-4 right-2 sm:right-5 z-30 px-3.5 py-2 rounded-full flex items-center gap-2"
      >
        <Target className="w-4 h-4 text-brand-orange" />
        <span className="text-xs font-bold text-theme-primary">Goal Matched</span>
      </motion.div>

      {/* Live "New match" Notification Pop-in (Pausable) */}
      <AnimatePresence>
        {showPop && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="glass-dark absolute bottom-6 right-2 sm:right-6 z-30 px-4 py-2.5 rounded-2xl flex items-center gap-3 text-white shadow-xl"
          >
            <div className="w-8 h-8 rounded-lg bg-brand-orange/25 border border-brand-orange/50 flex items-center justify-center">
              <Zap className="w-4 h-4 text-brand-gold" />
            </div>
            <div>
              <p className="text-xs font-bold">New 94% match found</p>
              <p className="text-[10px] text-white/75">Linear Dynamics • Just now</p>
            </div>
            <button
              type="button"
              onClick={() => setLivePaused((p) => !p)}
              aria-label={livePaused ? 'Resume live match preview' : 'Pause live match preview'}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              {livePaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Landing() {
  usePageMeta({
    title: 'Job Hunter — Automated Job & Internship Discovery',
    description:
      'Stop checking 15 job boards daily. Job Hunter automatically discovers, deduplicates, and ranks job and internship opportunities across 100+ sources.',
    robots: 'index, follow',
  });

  const prefersReducedMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [ctaEmail, setCtaEmail] = useState('');
  const [ctaSubmitted, setCtaSubmitted] = useState(false);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 40);
    setShowTop(latest > 480);
  });

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  const currentWord = ROTATING_WORDS[wordIndex];

  return (
    <div className="min-h-screen flex flex-col relative">
      <ScrollProgress />

      {/* Sticky True Glass Pill Navbar (compresses via transform only) */}
      <header className="sticky top-0 z-50 px-4 sm:px-6 lg:px-8 pt-4">
        <nav
          aria-label="Landing navigation"
          style={{
            transform: scrolled ? 'scale(0.985) translateY(-2px)' : 'scale(1) translateY(0)',
          }}
          className="mx-auto max-w-6xl glass-nav rounded-full px-5 sm:px-6 py-3 flex items-center justify-between transition-transform duration-300"
        >
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-brand-green/10 group-hover:bg-brand-green/18 transition-colors">
              <Compass className="w-6 h-6 text-brand-green dark:text-brand-gold" strokeWidth={2.4} />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-brand-orange rounded-full ring-2 ring-white" />
            </div>
            <span className="font-heading font-bold text-base sm:text-lg leading-tight text-theme-primary">
              Job Hunter
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6 font-medium text-sm">
            <a
              href="#features"
              className="relative py-1 text-theme-primary/85 hover:text-brand-green dark:hover:text-brand-gold transition-colors after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-brand-orange after:transition-all after:duration-300 hover:after:w-full"
            >
              How It Works
            </a>
            <a
              href="#bento"
              className="relative py-1 text-theme-primary/85 hover:text-brand-green dark:hover:text-brand-gold transition-colors after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-brand-orange after:transition-all after:duration-300 hover:after:w-full"
            >
              Features
            </a>
            <Link
              to="/login"
              className="relative py-1 text-theme-primary/85 hover:text-brand-green dark:hover:text-brand-gold transition-colors after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-brand-orange after:transition-all after:duration-300 hover:after:w-full"
            >
              Sign In
            </Link>
            <ThemeToggle />
            <Link to="/login">
              <GlassButton variant="accent" className="px-5 py-2.5 text-sm rounded-full">
                Get Started
              </GlassButton>
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="p-2.5 rounded-full glass-pill text-theme-primary min-w-[44px] min-h-[44px] flex items-center justify-center"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Nav Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="md:hidden mt-3 mx-auto max-w-6xl glass-strong rounded-3xl p-5 flex flex-col gap-2 font-medium"
            >
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-3 rounded-xl hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
              >
                How It Works
              </a>
              <a
                href="#bento"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-3 rounded-xl hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
              >
                Features
              </a>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-3 rounded-xl hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
              >
                Sign In
              </Link>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <GlassButton variant="accent" className="w-full py-3 rounded-2xl mt-1">
                  Get Started
                </GlassButton>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 md:py-20 grid lg:grid-cols-2 gap-12 lg:gap-10 items-start">
          <div className="max-w-2xl">
            <div className="glass-pill inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full mb-6">
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-green dark:bg-emerald-400" />
              <span className="text-xs font-bold tracking-wide text-brand-green dark:text-emerald-300">
                100+ sources scanned live
              </span>
              <Sparkles className="w-3.5 h-3.5 text-theme-accent" />
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] font-extrabold leading-[1.08] text-theme-primary mb-6 tracking-tight">
              <span className="block">Ditch the Job Board</span>
              <span className="block">Grind. Let Opportunity</span>
              <span className="block text-gradient-brand">Find You.</span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-theme-secondary mb-8 leading-relaxed max-w-xl">
              Stop checking 15 job boards daily. Job Hunter automatically discovers,
              tracks, and ranks{' '}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-brand-green/10 dark:bg-white/10 text-brand-green dark:text-brand-gold font-semibold min-w-[116px] justify-center">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={currentWord}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  >
                    {currentWord}
                  </motion.span>
                </AnimatePresence>
              </span>{' '}
              across 100+ sources, delivering the best-fit roles directly to you.
            </p>

            <div className="flex flex-wrap items-center gap-4 mb-10">
              <Link to="/login" className="group relative">
                <span
                  aria-hidden="true"
                  className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-brand-green/35 via-brand-orange/30 to-brand-gold/35 blur-md opacity-70 group-hover:opacity-100 transition-opacity"
                />
                <GlassButton
                  variant="primary"
                  magnetic
                  className="relative px-7 py-4 text-base sm:text-lg rounded-2xl"
                >
                  <span>Find My First Match</span>
                  <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                </GlassButton>
              </Link>

              <a href="#features">
                <GlassButton variant="ghost" className="px-6 py-4 text-base rounded-2xl">
                  How It Works
                </GlassButton>
              </a>
            </div>

            <div className="flex flex-wrap gap-3">
              <CountUpStat end={100} suffix="+" label="Sources Monitored" />
              <CountUpStat end={6} suffix="h" label="Auto-Sync Cycle" />
              <CountUpStat end={100} suffix="%" label="Personalized Scoring" />
            </div>
          </div>

          <div className="lg:pt-2">
            <HeroVisual />
          </div>
        </section>

        {/* Trusted Sources Strip */}
        <section aria-label="Trusted job sources" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-theme-secondary mb-5">
            Aggregating real opportunities from trusted sources
          </p>
          <div className="marquee-fade overflow-hidden py-2">
            <div
              className={`flex items-center gap-6 w-max ${
                prefersReducedMotion ? 'flex-wrap justify-center w-full' : 'animate-marquee'
              }`}
            >
              {(prefersReducedMotion
                ? TRUSTED_SOURCES
                : [...TRUSTED_SOURCES, ...TRUSTED_SOURCES]
              ).map((name, idx) => (
                <span
                  key={`${name}-${idx}`}
                  className="glass-pill px-5 py-2 rounded-full text-xs sm:text-sm font-bold tracking-wide text-theme-secondary grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="features"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative"
        >
          <SectionHeading
            eyebrow="Automated Pipeline"
            title="How Job Hunter Works"
            subtitle="Set your preferences once. Our collectors, deduplicator, and ranking engine do the daily heavy lifting."
            className="mb-16"
          />

          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-24 left-[16%] right-[16%] h-[2px] z-0 overflow-hidden"
            >
              <motion.div
                initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={VIEWPORT_CONFIG}
                transition={{ duration: 1.1, ease: EASE_OUT_EXPO }}
                style={{ originX: 0 }}
                className="w-full h-full bg-gradient-to-r from-brand-green/40 via-brand-orange/60 to-brand-gold/50"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-7 relative z-10">
              {/* Step 1 */}
              <Reveal delay={0}>
                <GlassCard tilt3d hoverLift className="p-7 md:p-8 h-full">
                  <div className="flex gap-4 mb-7 h-24 items-center">
                    <div className="w-18 h-18 bg-brand-green rounded-2xl flex items-center justify-center shrink-0 shadow-md">
                      <User className="w-8 h-8 text-brand-gold" />
                    </div>
                    <div className="flex-1 rounded-xl border border-brand-orange/35 bg-white/45 dark:bg-white/5 h-full p-3 flex flex-col justify-center gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-brand-green rounded-full shrink-0" />
                        <span className="text-[11px] font-bold text-theme-primary truncate">
                          React • Python • Remote
                        </span>
                      </div>
                      <div className="h-2 rounded-full w-4/5 ml-6 skeleton-shimmer" />
                    </div>
                  </div>
                  <p className="text-theme-accent font-bold text-xs tracking-widest uppercase mb-2">
                    Step 01
                  </p>
                  <h3 className="text-2xl font-bold mb-3 text-theme-primary">
                    Build Your Target Profile
                  </h3>
                  <p className="text-theme-secondary leading-relaxed text-sm md:text-base">
                    Tell us your skills, preferred roles, industry, and ideal company culture.
                  </p>
                </GlassCard>
              </Reveal>

              {/* Step 2 */}
              <Reveal delay={0.1}>
                <GlassCard tilt3d hoverLift className="p-7 md:p-8 h-full">
                  <div className="flex gap-4 mb-7 h-24 items-center justify-center relative">
                    <div className="w-18 h-18 bg-brand-green rounded-2xl flex items-center justify-center z-10 shadow-md">
                      <Radar className="w-8 h-8 text-brand-gold" />
                    </div>
                    {!prefersReducedMotion && (
                      <>
                        <motion.div
                          aria-hidden="true"
                          animate={{ scale: [0.85, 1.55], opacity: [0.5, 0] }}
                          transition={{ duration: 6, repeat: Infinity, ease: 'easeOut' }}
                          className="absolute w-20 h-20 rounded-full border-2 border-brand-orange/55"
                        />
                        <motion.div
                          aria-hidden="true"
                          animate={{ scale: [0.85, 1.55], opacity: [0.4, 0] }}
                          transition={{ duration: 6, delay: 3, repeat: Infinity, ease: 'easeOut' }}
                          className="absolute w-20 h-20 rounded-full border-2 border-brand-green/45"
                        />
                      </>
                    )}
                  </div>
                  <p className="text-theme-accent font-bold text-xs tracking-widest uppercase mb-2">
                    Step 02
                  </p>
                  <h3 className="text-2xl font-bold mb-3 text-theme-primary">
                    Auto-Scan Across Sources
                  </h3>
                  <p className="text-theme-secondary leading-relaxed text-sm md:text-base">
                    Our intelligent agents continuously monitor career pages, major boards, and niche sources 24/7.
                  </p>
                </GlassCard>
              </Reveal>

              {/* Step 3 */}
              <Reveal delay={0.2}>
                <GlassCard tilt3d hoverLift className="p-7 md:p-8 h-full">
                  <div className="flex gap-4 mb-7 h-24 items-center">
                    <div className="w-18 h-18 bg-brand-green rounded-2xl flex items-center justify-center shrink-0 shadow-md">
                      <TrendingUp className="w-8 h-8 text-brand-gold" />
                    </div>
                    <div className="flex-1 h-full flex items-end gap-1.5 pt-3 px-2">
                      {[
                        { h: '34%', color: 'bg-brand-green/70', d: 0.05 },
                        { h: '62%', color: 'bg-brand-green/85', d: 0.15 },
                        { h: '88%', color: 'bg-brand-orange', d: 0.25 },
                        { h: '100%', color: 'bg-brand-green', d: 0.35 },
                      ].map((bar, i) => (
                        <motion.div
                          key={i}
                          initial={{ scaleY: prefersReducedMotion ? 1 : 0 }}
                          whileInView={{ scaleY: 1 }}
                          viewport={VIEWPORT_CONFIG}
                          transition={{ duration: 0.65, delay: bar.d, ease: EASE_OUT_EXPO }}
                          style={{ height: bar.h, originY: 1 }}
                          className={`w-full rounded-t-md ${bar.color}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-theme-accent font-bold text-xs tracking-widest uppercase mb-2">
                    Step 03
                  </p>
                  <h3 className="text-2xl font-bold mb-3 text-theme-primary">
                    Get Ranked Matches
                  </h3>
                  <p className="text-theme-secondary leading-relaxed text-sm md:text-base">
                    Receive a curated feed of openings, each with a calculated match score based on your profile and criteria.
                  </p>
                </GlassCard>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Bento-Grid Features Section */}
        <section id="bento" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <SectionHeading
            eyebrow="Built for Focus"
            title="Everything You Need to Land Faster"
            subtitle="A calm, glassmorphic workspace engineered around signal over noise."
            className="mb-14"
          />

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            <Reveal className="md:col-span-3">
              <GlassCard hoverLift className="p-6 md:p-7 h-full flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-brand-green/12 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-brand-green dark:text-brand-gold" />
                  </div>
                  <MatchRing score={95} size={58} strokeWidth={7} label="" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-theme-primary mb-1.5">Smart Ranking</h3>
                  <p className="text-sm text-theme-secondary">
                    Weighted scoring ranks every role from 0–100% using your stack, keywords, and location rules.
                  </p>
                </div>
              </GlassCard>
            </Reveal>

            <Reveal delay={0.06} className="md:col-span-3">
              <GlassCard hoverLift className="p-6 md:p-7 h-full flex flex-col justify-between">
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-brand-orange/14 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-brand-orange" />
                  </div>
                  <span className="glass-pill px-3 py-1 rounded-full text-xs font-bold text-theme-primary">
                    Every 6h Digest
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-theme-primary mb-1.5">Daily Digests</h3>
                  <p className="text-sm text-theme-secondary">
                    Top un-notified matches bundled into a clean email brief so you never miss early openings.
                  </p>
                </div>
              </GlassCard>
            </Reveal>

            <Reveal delay={0.1} className="md:col-span-2">
              <GlassCard hoverLift className="p-6 h-full">
                <div className="w-10 h-10 rounded-xl bg-brand-gold/18 flex items-center justify-center mb-4">
                  <SlidersHorizontal className="w-5 h-5 text-brand-gold" />
                </div>
                <h3 className="text-lg font-bold text-theme-primary mb-1.5">Instant Filters</h3>
                <p className="text-sm text-theme-secondary">
                  Remote-only, internships, recency, and tech tags applied cleanly.
                </p>
              </GlassCard>
            </Reveal>

            <Reveal delay={0.14} className="md:col-span-2">
              <GlassCard hoverLift className="p-6 h-full">
                <div className="w-10 h-10 rounded-xl bg-brand-green/12 flex items-center justify-center mb-4">
                  <Layers className="w-5 h-5 text-brand-green dark:text-brand-gold" />
                </div>
                <h3 className="text-lg font-bold text-theme-primary mb-1.5">Multi-Source Scanning</h3>
                <p className="text-sm text-theme-secondary">
                  Fuzzy deduplication merges identical roles across boards automatically.
                </p>
              </GlassCard>
            </Reveal>

            <Reveal delay={0.18} className="md:col-span-2">
              <GlassCard hoverLift className="p-6 h-full">
                <div className="w-10 h-10 rounded-xl bg-brand-orange/14 flex items-center justify-center mb-4">
                  <BookmarkCheck className="w-5 h-5 text-brand-orange" />
                </div>
                <h3 className="text-lg font-bold text-theme-primary mb-1.5">Save & Track</h3>
                <p className="text-sm text-theme-secondary">
                  Move roles from Found → Saved → Applied → Interview with one click.
                </p>
              </GlassCard>
            </Reveal>

            <Reveal delay={0.22} className="md:col-span-6">
              <GlassCard hoverLift className="p-6 md:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-green/12 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6 text-brand-green dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-theme-primary">Privacy First</h3>
                    <p className="text-sm text-theme-secondary">
                      Row-level database isolation powered by Supabase Auth &amp; Postgres RLS. Your saved pipeline belongs strictly to you.
                    </p>
                  </div>
                </div>
                <Link to="/login" className="shrink-0">
                  <GlassButton variant="ghost" className="px-5 py-2.5 text-sm rounded-full">
                    Create Free Account
                  </GlassButton>
                </Link>
              </GlassCard>
            </Reveal>
          </div>
        </section>

        {/* Perfect Match Showcase */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <SectionHeading
            eyebrow="Curated For You"
            title="Your Perfect Match is Waiting"
            subtitle="Every opportunity is normalized, deduplicated, and scored from 0–100% against your stack."
            className="mb-12"
          />

          <Reveal className="max-w-2xl mx-auto mb-14">
            <GlassCard variant="strong" hoverLift className="p-6 md:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                <div className="flex gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-brand-green to-[#0D2E23] rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md">
                    <Layers className="w-7 h-7 text-brand-gold" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-theme-secondary mb-1">
                      e.g. Linear Dynamics
                    </p>
                    <h3 className="text-2xl font-bold text-theme-primary mb-1">
                      Senior Product Designer
                    </h3>
                    <p className="text-theme-accent font-semibold mb-3">Linear Dynamics</p>

                    <div className="flex items-center gap-2 text-sm text-theme-secondary mb-4">
                      <MapPin className="w-4 h-4 text-brand-green dark:text-brand-gold" />
                      <span>Remote (USA/Canada)</span>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-5">
                      {['Product Design', 'Figma', 'SaaS'].map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-full text-xs font-semibold bg-white/70 dark:bg-white/10 border border-brand-green/15 dark:border-white/15 text-theme-primary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <ul className="space-y-2 text-sm text-theme-secondary">
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-brand-orange rounded-full" />
                        <span>Design end-to-end product features</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-brand-orange rounded-full" />
                        <span>Collaborate with cross-functional teams</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-brand-orange rounded-full" />
                        <span>Mentor junior designers</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="flex flex-col items-center sm:items-end justify-between self-stretch shrink-0 mt-4 sm:mt-0 gap-4">
                  <MatchRing score={94} size={88} />
                  <Link to="/login" className="w-full sm:w-auto">
                    <GlassButton variant="primary" className="w-full sm:w-auto px-6 py-2.5 text-sm">
                      View Details
                    </GlassButton>
                  </Link>
                </div>
              </div>
            </GlassCard>
          </Reveal>

          {/* Auto-Scrolling Marquee with Edge Fade */}
          <div className="relative marquee-fade overflow-hidden py-3">
            <div
              className={`flex gap-5 w-max ${
                prefersReducedMotion ? 'flex-wrap justify-center w-full' : 'animate-marquee'
              }`}
            >
              {(prefersReducedMotion
                ? SAMPLE_MARQUEE_MATCHES
                : [...SAMPLE_MARQUEE_MATCHES, ...SAMPLE_MARQUEE_MATCHES]
              ).map((item, idx) => (
                <GlassCard
                  key={`${item.title}-${idx}`}
                  hoverLift
                  className="w-76 sm:w-80 p-5 shrink-0"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h4 className="font-bold text-base text-theme-primary leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs font-semibold text-theme-accent mt-0.5">
                        {item.company}
                      </p>
                    </div>
                    <MatchRing score={item.score} size={58} strokeWidth={7} label="" />
                  </div>
                  <p className="text-xs text-theme-secondary flex items-center gap-1.5 mb-3">
                    <MapPin className="w-3.5 h-3.5 text-brand-green dark:text-brand-gold" />
                    {item.location}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-green/8 dark:bg-white/10 text-brand-green dark:text-brand-gold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Carousel + FAQ Accordion */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 grid lg:grid-cols-2 gap-10 items-start">
          {/* Carousel */}
          <Reveal>
            <GlassCard variant="strong" className="p-7 md:p-8 h-full">
              <div className="flex items-center justify-between mb-6">
                <span className="glass-pill px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest text-brand-green dark:text-brand-gold">
                  What You Get
                </span>
                <div className="flex gap-2">
                  {TESTIMONIALS.map((t, i) => (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => setTestimonialIdx(i)}
                      aria-label={`Show quote ${i + 1}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        testimonialIdx === i
                          ? 'w-7 bg-brand-green dark:bg-brand-gold'
                          : 'w-2.5 bg-brand-green/25 dark:bg-white/25'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <Quote className="w-8 h-8 text-brand-orange/60 mb-4" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={testimonialIdx}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                >
                  <p className="text-base md:text-lg font-medium text-theme-primary leading-relaxed mb-6">
                    “{TESTIMONIALS[testimonialIdx].quote}”
                  </p>
                  <div>
                    <p className="font-bold text-sm text-theme-primary">
                      {TESTIMONIALS[testimonialIdx].name}
                    </p>
                    <p className="text-xs text-theme-secondary">
                      {TESTIMONIALS[testimonialIdx].role}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </GlassCard>
          </Reveal>

          {/* FAQ Accordion */}
          <Reveal delay={0.1}>
            <div className="space-y-3">
              {FAQS.map((item, i) => {
                const isOpen = openFaq === i;
                return (
                  <GlassCard key={item.q} className="overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-theme-primary cursor-pointer"
                    >
                      <span>{item.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-brand-orange shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-theme-secondary shrink-0" />
                      )}
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                          className="overflow-hidden"
                        >
                          <p className="px-6 pb-4 text-sm text-theme-secondary leading-relaxed">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                );
              })}
            </div>
          </Reveal>
        </section>

        {/* Final Dark-Green Glass CTA Banner */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 mb-8">
          <Reveal>
            <div className="conic-glow-border rounded-[30px] p-[2px] shadow-[0_24px_60px_-14px_rgba(18,63,48,0.45)]">
              <div className="glass-dark rounded-[28px] p-8 md:p-14 text-center text-white relative overflow-hidden z-10">
                {!prefersReducedMotion && (
                  <>
                    <motion.div
                      aria-hidden="true"
                      animate={{ y: [-8, 8, -8], opacity: [0.35, 0.7, 0.35] }}
                      transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute top-6 left-10 w-16 h-16 rounded-full bg-brand-gold/25 blur-xl"
                    />
                    <motion.div
                      aria-hidden="true"
                      animate={{ y: [8, -8, 8], opacity: [0.3, 0.65, 0.3] }}
                      transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute bottom-6 right-12 w-20 h-20 rounded-full bg-brand-orange/25 blur-xl"
                    />
                  </>
                )}

                <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4 text-white">
                  Stop Searching, Start Applying.
                </h2>
                <p className="text-white/85 mb-8 max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
                  Join ambitious professionals who let the best opportunities come to them. Create your account for free and see what's matched for you.
                </p>

                {ctaSubmitted ? (
                  <div className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white/15 border border-white/25 text-white font-semibold">
                    <CheckCircle2 className="w-5 h-5 text-brand-gold" />
                    <span>Ready! Continue to sign up with {ctaEmail}.</span>
                    <Link to="/login" className="underline font-bold ml-1 text-brand-gold">
                      Open Sign Up →
                    </Link>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (ctaEmail.trim()) setCtaSubmitted(true);
                    }}
                    className="max-w-lg mx-auto flex flex-col sm:flex-row gap-3 relative z-10"
                  >
                    <input
                      type="email"
                      value={ctaEmail}
                      onChange={(e) => setCtaEmail(e.target.value)}
                      placeholder="you@domain.com"
                      aria-label="Email address"
                      className="flex-1 bg-white/18 backdrop-blur-md border border-white/35 rounded-2xl px-4 py-3.5 text-white placeholder:text-white/80 focus:outline-none focus:ring-2 focus:ring-brand-gold"
                      required
                    />
                    <GlassButton
                      type="submit"
                      variant="accent"
                      className="w-full sm:w-auto px-6 py-3.5 rounded-2xl whitespace-nowrap"
                    >
                      Sign Up for Job Hunter
                    </GlassButton>
                  </form>
                )}
                <p className="text-white/75 text-xs mt-4 font-medium">
                  No credit card required.
                </p>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Polished Glass Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="glass rounded-3xl px-6 py-5 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-brand-green dark:text-brand-gold" />
            <span className="font-heading font-bold text-base text-theme-primary">
              Job Hunter
            </span>
          </div>

          <div className="flex items-center gap-6 text-sm font-medium text-theme-secondary">
            <a href="#features" className="hover:text-brand-orange transition-colors">
              How It Works
            </a>
            <a href="#bento" className="hover:text-brand-orange transition-colors">
              Features
            </a>
            <Link to="/login" className="hover:text-brand-orange transition-colors">
              Sign In
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </footer>

      {/* Back to Top Button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="fixed bottom-6 right-6 z-40 glass-strong w-11 h-11 rounded-full flex items-center justify-center text-theme-primary shadow-lg hover:scale-105 transition-transform cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
