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
      </div>

      {/* Job List */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            <JobCardSkeleton />
            <JobCardSkeleton />
            <JobCardSkeleton />
          </div>
        ) : visibleJobs.length === 0 ? (
          <GlassCard variant="strong" className="text-center py-14 px-6">
            <motion.div
              animate={!prefersReducedMotion ? { y: [-4, 4, -4] } : undefined}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="w-16 h-16 rounded-2xl bg-brand-orange/12 border border-brand-orange/25 flex items-center justify-center mx-auto mb-5"
            >
              <Compass className="w-8 h-8 text-brand-orange" />
            </motion.div>
            <h3 className="text-xl font-bold text-theme-primary mb-2">
              {searchQuery || quickFilter.remote || quickFilter.internship
                ? 'No matches for those filters'
                : activeTab === 'New'
                  ? "We're scanning for jobs..."
                  : `No ${activeTab.toLowerCase()} jobs yet`}
            </h3>
            <p className="text-theme-secondary max-w-md mx-auto text-sm md:text-base mb-6">
              {searchQuery || quickFilter.remote || quickFilter.internship
                ? 'Try clearing your search or quick filter chips.'
                : activeTab === 'New'
                  ? 'Your profile is set up! Trigger Scan Now or check back after the next scheduled cycle.'
                  : `You haven't marked any jobs as ${activeTab.toLowerCase()} yet.`}
            </p>
            {activeTab === 'New' ? (
              <GlassButton variant="primary" onClick={() => scanMutation.mutate()} className="px-6 py-2.5 text-sm rounded-full">
                Scan Now
              </GlassButton>
            ) : (
              <GlassButton variant="ghost" onClick={() => setActiveTab('New')} className="px-6 py-2.5 text-sm rounded-full">
                Browse New Matches
              </GlassButton>
            )}
          </GlassCard>
        ) : (
          <AnimatePresence mode="popLayout">
            {visibleJobs.map((match, idx) => {
              const job = match.job || {};
              const postedAgo = formatPostedAgo(job.date_posted);
              const isExpanded = expandedId === match.job_id;
              const isFocused = focusedIdx === idx;
              const isApplied = appliedIds[match.job_id] || activeTab === 'Applied';
              const techs = Array.isArray(job.technologies) ? job.technologies.slice(0, 4) : [];

              return (
                <motion.div
                  key={match.job_id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, x: -24, height: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(idx * 0.035, 0.2),
                    ease: EASE_OUT_EXPO,
                  }}
                >
                  <GlassCard
                    variant="strong"
                    hoverLift
                    className={`p-5 md:p-6 transition-all ${
                      isFocused ? 'ring-2 ring-brand-gold' : ''
                    }`}
                  >
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-5 md:gap-6">
                      <MatchRing score={match.match_score} size={80} />

                      {/* Job Details */}
                      <div className="flex-grow flex flex-col items-center md:items-start text-center md:text-left w-full min-w-0">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-1">
                          <Link
                            to={`/opportunity/${match.job_id}`}
                            className="text-lg md:text-xl font-bold text-theme-primary hover:text-brand-green dark:hover:text-brand-gold transition-colors"
                          >
                            {job.title}
                          </Link>
                          {job.source && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-green/10 dark:bg-white/10 text-brand-green dark:text-brand-gold">
                              {job.source}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 text-sm mb-3">
                          {job.company && (
                            <a
                              href={job.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-brand-green dark:text-emerald-300 font-semibold underline decoration-brand-green/30 underline-offset-4"
                            >
                              {job.company}
                            </a>
                          )}
                          {job.location && (
                            <span className="text-theme-secondary font-medium inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                              {job.location}
                            </span>
                          )}
                          {postedAgo && (
                            <span className="text-theme-secondary text-xs font-medium">
                              • {postedAgo}
                            </span>
                          )}
                        </div>

                        {techs.length > 0 && (
                          <div className="flex flex-wrap justify-center md:justify-start gap-1.5 mb-2">
                            {techs.map((tech) => (
                              <span
                                key={tech}
                                className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/70 dark:bg-white/10 border border-brand-green/12 dark:border-white/15 text-theme-primary"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}

                        {job.description && (
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : match.job_id)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-theme-secondary hover:text-theme-primary mt-1 cursor-pointer"
                          >
                            {isExpanded ? (
                              <>
                                Hide preview <ChevronUp className="w-3.5 h-3.5" />
                              </>
                            ) : (
                              <>
                                Quick preview <ChevronDown className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0 pt-4 md:pt-0 border-t border-brand-green/10 dark:border-white/10 md:border-none shrink-0">
                        <GlassButton
                          variant="ghost"
                          onClick={() => handleAction(match, 'saved', 'Saved')}
                          className="flex-1 md:flex-none px-3.5 py-2.5 text-sm"
                        >
                          <Bookmark className="w-4 h-4 text-brand-green dark:text-brand-gold" /> Save
                        </GlassButton>
                        <GlassButton
                          variant="ghost"
                          onClick={() => handleAction(match, 'ignored')}
                          className="flex-1 md:flex-none px-3.5 py-2.5 text-sm"
                        >
                          <Ban className="w-4 h-4 text-theme-secondary" /> Ignore
                        </GlassButton>
                        <GlassButton
                          variant={isApplied ? 'primary' : 'accent'}
                          onClick={() => {
                            window.open(job.url, '_blank');
                            handleAction(match, 'applied', 'Applied');
                          }}
                          className="flex-1 md:flex-none px-4 py-2.5 text-sm"
                        >
                          {isApplied ? (
                            <>
                              <Check className="w-4 h-4" /> Applied
                            </>
                          ) : (
                            <>
                              <Rocket className="w-4 h-4" /> Apply
                            </>
                          )}
                        </GlassButton>
                      </div>
                    </div>

                    {/* Smooth Expand-on-Click Details */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 pt-4 border-t border-brand-green/10 dark:border-white/10 text-sm text-theme-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <p className="line-clamp-3 leading-relaxed">
                              {job.description}
                            </p>
                            <Link
                              to={`/opportunity/${match.job_id}`}
                              className="inline-flex items-center gap-1.5 font-bold text-brand-green dark:text-brand-gold shrink-0 hover:underline"
                            >
                              Full details <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Keyboard Shortcuts Modal */}
      <AnimatePresence>
        {showShortcuts && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard shortcuts"
          >
            <div
              onClick={() => setShowShortcuts(false)}
              className="fixed inset-0 bg-black/35 backdrop-blur-xs"
            />
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-sm glass-strong rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading font-bold text-lg text-theme-primary">
                  Keyboard Shortcuts
                </h3>
                <button
                  type="button"
                  onClick={() => setShowShortcuts(false)}
                  aria-label="Close shortcuts"
                  className="p-1 rounded-lg text-theme-secondary hover:text-theme-primary cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5 text-sm">
                {[
                  ['J / K', 'Move between cards'],
                  ['S', 'Save focused job'],
                  ['I', 'Ignore focused job'],
                  ['A', 'Apply to focused job'],
                  ['/', 'Focus search bar'],
                  ['Cmd / Ctrl + K', 'Open command palette'],
                ].map(([key, desc]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-theme-secondary">{desc}</span>
                    <kbd className="glass-pill px-2.5 py-0.5 rounded-lg text-xs font-bold text-theme-primary">
                      {key}
                    </kbd>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
