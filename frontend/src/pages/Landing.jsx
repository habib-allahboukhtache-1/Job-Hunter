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