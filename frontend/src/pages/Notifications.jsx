import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, ChevronDown, ChevronUp, Layers, Mail, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { fetchDigests } from '../api/queries';
import AppShell from '../components/AppShell';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import MatchRing from '../components/MatchRing';
import { EASE_OUT_EXPO } from '../components/motion';

const formatDate = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

const generateDateLabel = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  const now = new Date();

  const dDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffTime = Math.abs(nowDay - dDay);
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'TODAY';
  if (diffDays === 1) return 'YESTERDAY';

  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
};

export default function Notifications() {
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const [expandedMap, setExpandedMap] = useState({});

  const { data: rawDigests, isLoading, isError } = useQuery({
    queryKey: ['digests'],
    queryFn: fetchDigests,
  });

  const toggleExpand = (id) => {
    setExpandedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const digests = rawDigests
    ? rawDigests.map((d, index) => ({
        id: d.id,
        date_label: generateDateLabel(d.date),
        date: formatDate(d.date),
        match_count: d.match_count,
        summary: `${d.match_count} new opportunities found in this digest.`,
        isExpanded: expandedMap[d.id] !== undefined ? expandedMap[d.id] : index === 0,
        jobs: d.jobs,
      }))
    : [];

  return (
    <AppShell maxWidth="max-w-5xl">
      {/* Top Banner */}
      <GlassCard variant="strong" className="p-5 md:p-6 mb-7">
        <h1 className="text-xl md:text-2xl font-extrabold font-heading text-brand-green uppercase tracking-wide">
          Your Recent Opportunities | Digest Feed
        </h1>
      </GlassCard>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-24 rounded-3xl skeleton-shimmer" />
          <div className="h-24 rounded-3xl skeleton-shimmer" />
        </div>
      ) : isError ? (
        <GlassCard variant="strong" className="py-16 text-center px-6">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-brand-text font-heading mb-2">
            Error loading digests
          </h2>
          <p className="text-brand-gray">Please try again later.</p>
        </GlassCard>
      ) : digests.length === 0 ? (
        <GlassCard variant="strong" className="py-16 text-center px-6">
          <motion.div
            animate={!prefersReducedMotion ? { y: [-4, 4, -4] } : undefined}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 rounded-2xl bg-brand-gold/15 border border-brand-gold/30 flex items-center justify-center mx-auto mb-5"
          >
            <Mail className="w-8 h-8 text-brand-gold" />
          </motion.div>
          <h2 className="text-2xl font-bold text-brand-text font-heading mb-2">
            No Digests Yet
          </h2>
          <p className="text-brand-gray max-w-md mx-auto">
            We haven't sent you any match digests yet. Check back after your next scheduled pipeline run!
          </p>
        </GlassCard>
      ) : (
        <div className="flex flex-col gap-4">
          {digests.map((digest) => (
            <GlassCard
              key={digest.id}
              variant="strong"
              className={`overflow-hidden transition-colors ${
                digest.isExpanded ? 'border-brand-green/40' : ''
              }`}
            >
              <button
                type="button"
                className="w-full flex items-center justify-between p-5 cursor-pointer hover:bg-white/45 transition-colors text-left"
                onClick={() => toggleExpand(digest.id)}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="min-w-[110px]">
                    <h3 className="font-bold text-brand-text text-lg uppercase leading-tight">
                      {digest.date_label}
                    </h3>
                    <p className="text-brand-gray text-xs sm:text-sm font-medium">
                      {digest.date}
                    </p>
                  </div>

                  <div className="hidden sm:flex items-center gap-3 flex-1 border-l border-brand-green/15 pl-4 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-brand-gold flex items-center justify-center shrink-0 shadow-sm">
                      <Compass className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-brand-text font-medium text-sm truncate">
                      {digest.summary}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {!digest.isExpanded && (
                    <span className="bg-brand-gold text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                      <Layers className="w-3 h-3" />
                      {digest.match_count} Match{digest.match_count !== 1 && 'es'}
                    </span>
                  )}
                  {digest.isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-brand-gray" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-brand-gray" />
                  )}
                </div>
              </button>

              <AnimatePresence initial={false}>
                {digest.isExpanded && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                    className="border-t border-brand-green/10 overflow-hidden"
                  >
                    {digest.jobs.map((job, jobIdx) => (
                      <div
                        key={job.id}
                        className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          jobIdx !== 0 ? 'border-t border-brand-green/10' : ''
                        }`}
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <MatchRing score={job.match} size={66} strokeWidth={7} />
                          <div>
                            <h4 className="font-bold text-brand-text text-lg leading-tight mb-1">
                              {job.title}
                            </h4>
                            <p className="text-brand-gray text-sm font-medium">
                              {job.company} | {job.location}
                            </p>
                          </div>
                        </div>

                        <GlassButton
                          variant="primary"
                          onClick={() => navigate(`/opportunity/${job.id}`)}
                          className="px-4 py-2 text-sm shrink-0"
                        >
                          View Details
                        </GlassButton>
                      </div>
                    ))}

                    <div className="p-4 border-t border-brand-green/10 text-center bg-white/30">
                      <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="text-brand-green font-bold text-sm underline decoration-brand-green/40 hover:decoration-brand-green underline-offset-4 cursor-pointer"
                      >
                        See all {digest.match_count} jobs in this digest
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassCard>
          ))}
        </div>
      )}
    </AppShell>
  );
}
