import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Compass,
  Bookmark,
  Ban,
  Rocket,
  Clock,
  Sparkles,
  MapPin,
  Radar,
  Search,
  ChevronDown,
  ChevronUp,
  Check,
  Keyboard,
  X,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { fetchJobs, updateJobStatus, fetchJobSummary, triggerManualScan } from '../api/queries';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/AppShell';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import MatchRing from '../components/MatchRing';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/motion';

const TABS = ['New', 'Saved', 'Applied', 'Ignored', 'Expired'];

function formatPostedAgo(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const diffHours = Math.max(0, Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60)));
  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '1d ago';
  if (diffDays < 30) return `${diffDays}d ago`;
  return `${Math.floor(diffDays / 30)}mo ago`;
}

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const currentHour = now.getUTCHours();
      const nextHour = Math.ceil((currentHour + 1) / 6) * 6;

      const nextRun = new Date(now);
      nextRun.setUTCHours(nextHour, 0, 0, 0);

      if (nextHour >= 24) {
        nextRun.setUTCDate(nextRun.getUTCDate() + 1);
        nextRun.setUTCHours(0, 0, 0, 0);
      }

      const diff = nextRun - now;
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);

      setTimeLeft(`${h}h ${m}m ${s}s`);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="glass-pill inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-theme-accent px-3.5 py-1.5 rounded-full">
      <Clock className="w-3.5 h-3.5" />
      <span className="tabular-nums">Next Scan: {timeLeft}</span>
    </div>
  );
}

function JobCardSkeleton() {
  return (
    <GlassCard className="p-5 md:p-6">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-5">
        <div className="w-20 h-20 rounded-full skeleton-shimmer shrink-0" />
        <div className="flex-1 w-full space-y-3">
          <div className="h-6 w-2/3 rounded-lg skeleton-shimmer" />
          <div className="h-4 w-1/3 rounded-lg skeleton-shimmer" />
          <div className="flex gap-2 pt-1">
            <div className="h-6 w-16 rounded-full skeleton-shimmer" />
            <div className="h-6 w-20 rounded-full skeleton-shimmer" />
            <div className="h-6 w-14 rounded-full skeleton-shimmer" />
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="h-10 w-24 rounded-xl skeleton-shimmer" />
          <div className="h-10 w-24 rounded-xl skeleton-shimmer" />
        </div>
      </div>
    </GlassCard>
  );
}

export default function Dashboard() {
  const prefersReducedMotion = useReducedMotion();
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('New');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('best'); // 'best' | 'newest'
  const [quickFilter, setQuickFilter] = useState({ remote: false, internship: false });
  const [expandedId, setExpandedId] = useState(null);
  const [focusedIdx, setFocusedIdx] = useState(-1);
  const [appliedIds, setAppliedIds] = useState({});
  const [showShortcuts, setShowShortcuts] = useState(false);

  const searchInputRef = useRef(null);

  const { data: jobs = [], isLoading: loading } = useQuery({
    queryKey: ['jobs', activeTab],
    queryFn: () => fetchJobs(activeTab.toLowerCase()),
    enabled: !!session,
  });

  const {
    data: summary = { new: 0, saved: 0, applied: 0, ignored: 0, expired: 0 },
  } = useQuery({
    queryKey: ['jobSummary'],
    queryFn: fetchJobSummary,
    enabled: !!session,
    refetchInterval: 10000,
  });

  const statusMutation = useMutation({
    mutationFn: updateJobStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['jobSummary'] });
    },
  });

  const scanMutation = useMutation({
    mutationFn: triggerManualScan,
    onSuccess: (data) => {
      showToast({
        type: 'success',
        message: data?.message || 'Scan started! Checking for new matches...',
      });
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['jobs'] });
        queryClient.invalidateQueries({ queryKey: ['jobSummary'] });
      }, 6000);
    },
    onError: (err) => {
      const msg =
        err?.response?.data?.error ||
        'Could not start scan right now. Please try again shortly.';
      showToast({ type: 'info', message: msg });
    },
  });

  const handleAction = (match, newStatus, newStage) => {
    const prevStatus = activeTab.toLowerCase();
    statusMutation.mutate({ id: match.job_id, status: newStatus, stage: newStage });

    if (newStatus === 'applied') {
      setAppliedIds((prev) => ({ ...prev, [match.job_id]: true }));
      if (!prefersReducedMotion) {
        confetti({
          particleCount: 38,
          spread: 55,
          origin: { y: 0.7 },
          colors: ['#123F30', '#D9A05B', '#C8664A'],
        });
      }
    }

    const labelMap = { saved: 'Saved', ignored: 'Ignored', applied: 'Marked as Applied' };
    showToast({
      type: 'success',
      message: `${labelMap[newStatus] || 'Updated'}: ${match.job.title}`,
      duration: 5000,
      onUndo: () => {
        statusMutation.mutate({ id: match.job_id, status: prevStatus });
        if (newStatus === 'applied') {
          setAppliedIds((prev) => ({ ...prev, [match.job_id]: false }));
        }
      },
    });
  };

  // Client-side filter + sort on loaded jobs
  const visibleJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = jobs.filter((m) => {
      const j = m.job || {};
      if (q) {
        const hay = `${j.title || ''} ${j.company || ''} ${j.location || ''} ${(j.technologies || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (quickFilter.remote) {
        const loc = (j.location || '').toLowerCase();
        const title = (j.title || '').toLowerCase();
        if (!loc.includes('remote') && !title.includes('remote')) return false;
      }
      if (quickFilter.internship) {
        const title = (j.title || '').toLowerCase();
        if (!title.includes('intern')) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.job?.date_posted || 0) - new Date(a.job?.date_posted || 0);
      }
      return (b.match_score || 0) - (a.match_score || 0);
    });
  }, [jobs, searchQuery, quickFilter, sortBy]);

  // Keyboard shortcuts: J/K navigate, S save, I ignore, A apply, / search, ? help
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        if (e.key === 'Escape') document.activeElement.blur();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === '?') {
        e.preventDefault();
        setShowShortcuts((s) => !s);
      } else if (e.key === 'Escape') {
        setShowShortcuts(false);
      } else if (e.key.toLowerCase() === 'j' && visibleJobs.length > 0) {
        setFocusedIdx((prev) => Math.min(visibleJobs.length - 1, prev + 1));
      } else if (e.key.toLowerCase() === 'k' && visibleJobs.length > 0) {
        setFocusedIdx((prev) => Math.max(0, prev - 1));
      } else if (focusedIdx >= 0 && visibleJobs[focusedIdx]) {
        const current = visibleJobs[focusedIdx];
        if (e.key.toLowerCase() === 's') handleAction(current, 'saved', 'Saved');
        if (e.key.toLowerCase() === 'i') handleAction(current, 'ignored');
        if (e.key.toLowerCase() === 'a') {
          window.open(current.job.url, '_blank');
          handleAction(current, 'applied', 'Applied');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const tabCount = (tab) => summary[tab.toLowerCase()] ?? 0;

  return (
    <AppShell maxWidth="max-w-5xl" onScanNow={() => scanMutation.mutate()}>
      {/* Daily Brief Header Card */}
      <GlassCard variant="strong" className="p-6 md:p-8 mb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-theme-secondary uppercase">
                <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
                Job Hunter | Daily Brief
              </span>
              <CountdownTimer />
            </div>
            <div className="flex items-center gap-4">
              <h1 className="text-3xl md:text-4xl font-heading font-extrabold text-brand-green dark:text-emerald-300 tracking-tight uppercase tabular-nums">
                {summary.new} New Matches
              </h1>
              {/* Subtle Sparkline */}
              <svg
                aria-hidden="true"
                className="hidden sm:block w-20 h-7 text-brand-green/60 dark:text-brand-gold/70"
                viewBox="0 0 80 28"
                fill="none"
              >
                <polyline
                  points="2,24 18,18 32,20 46,10 62,13 78,4"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="glass-pill px-3.5 py-1.5 rounded-full text-sm font-semibold text-theme-secondary tabular-nums">
              <strong className="text-theme-primary">{summary.saved}</strong> Saved
            </span>
            <span className="glass-pill px-3.5 py-1.5 rounded-full text-sm font-semibold text-theme-secondary tabular-nums">
              <strong className="text-theme-primary">{summary.applied}</strong> Applied
            </span>

            <GlassButton
              variant="primary"
              onClick={() => scanMutation.mutate()}
              disabled={scanMutation.isPending}
              className="px-4 py-2 text-sm rounded-full"
            >
              <Radar className={`w-4 h-4 ${scanMutation.isPending ? 'animate-spin' : ''}`} />
              <span>{scanMutation.isPending ? 'Scanning...' : 'Scan Now'}</span>
            </GlassButton>

            <button
              type="button"
              onClick={() => setShowShortcuts(true)}
              aria-label="Keyboard shortcuts"
              className="glass-pill w-9 h-9 rounded-full hidden md:flex items-center justify-center text-theme-secondary hover:text-theme-primary cursor-pointer"
            >
              <Keyboard className="w-4 h-4" />
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Glass Segmented Tabs with Count Badges */}
      <div className="glass rounded-2xl p-1.5 mb-5 flex overflow-x-auto no-scrollbar gap-1">
        {TABS.map((tab) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setFocusedIdx(-1);
              }}
              className={`relative flex-1 min-w-[92px] py-2.5 px-3 rounded-xl text-sm font-bold transition-colors z-10 cursor-pointer flex items-center justify-center gap-2 ${
                active ? 'text-white' : 'text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="dashboard-tab-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-brand-green to-[#0D2E23] shadow-md -z-10"
                />
              )}
              <span>{tab}</span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full tabular-nums ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-brand-green/10 dark:bg-white/10 text-theme-secondary'
                }`}
              >
                {tabCount(tab)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + Sort + Quick Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-theme-secondary absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title, company, or skill (press /)"
            aria-label="Filter opportunities"
            className="w-full glass rounded-2xl pl-10 pr-4 py-2.5 text-sm font-medium text-theme-primary placeholder:text-theme-secondary/65 outline-none focus:ring-2 focus:ring-brand-green/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'remote', label: 'Remote' },
            { key: 'internship', label: 'Internship' },
          ].map((chip) => {
            const on = quickFilter[chip.key];
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => setQuickFilter((p) => ({ ...p, [chip.key]: !p[chip.key] }))}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  on
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'glass-pill text-theme-secondary hover:text-theme-primary'
                }`}
              >
                {chip.label}
              </button>
            );
          })}

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort opportunities"
            className="glass-pill px-3.5 py-2 rounded-xl text-xs font-bold text-theme-primary outline-none cursor-pointer"
          >
            <option value="best">Best match</option>
            <option value="newest">Newest</option>
          </select>
        </div>