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