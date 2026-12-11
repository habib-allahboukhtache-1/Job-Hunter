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