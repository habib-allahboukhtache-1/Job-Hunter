import React, { useState } from 'react';
import {
  Compass,
  Settings,
  Rss,
  Globe,
  Check,
  Loader2,
  GraduationCap,
  GripVertical,
  RotateCcw,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { fetchFilters, updateFilters } from '../api/queries';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/AppShell';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import GlassInput from '../components/GlassInput';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/motion';

const COMMON_TECHS = ['Python', 'React', 'AWS', 'Docker', 'Rust'];

const INITIAL_SOURCES = [
  { id: 1, name: 'LinkedIn', type: 'API', typeColor: 'bg-brand-gold', active: true },
  { id: 2, name: 'Indeed', type: 'Scrape', typeColor: 'bg-brand-orange', active: true },
  { id: 3, name: 'Tech Jobs Niche', type: 'RSS', typeColor: 'bg-brand-green', active: true },
  { id: 4, name: 'Local Career Boards', type: 'Scrape', typeColor: 'bg-brand-orange', active: false },
  { id: 5, name: 'Specific Company Pages', type: 'Scrape', typeColor: 'bg-brand-orange', active: true },
];

const Toggle = ({ checked, onChange, onText = 'ON', offText = 'OFF' }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    aria-pressed={checked}
    className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
      checked ? 'bg-brand-green' : 'bg-brand-gray/35 dark:bg-white/20'
    }`}
  >
    <span className="sr-only">Toggle</span>
    <span
      className={`absolute left-2 text-[10px] font-bold text-white transition-opacity ${
        checked ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {onText}
    </span>
    <span
      className={`absolute right-2 text-[10px] font-bold text-white transition-opacity ${
        !checked ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {offText}
    </span>
    <motion.span
      layout
      transition={SPRING_SNAPPY}
      className={`inline-block h-6 w-6 rounded-full bg-white shadow-sm ${
        checked ? 'ml-9' : 'ml-1'
      }`}
    />
  </button>
);

export default function FiltersSettings() {
  const prefersReducedMotion = useReducedMotion();
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const { showToast } = useToast();

  const [remoteOnly, setRemoteOnly] = useState(true);
  const [internshipsOnly, setInternshipsOnly] = useState(false);
  const [technologies, setTechnologies] = useState(['Python', 'React', 'AWS']);
  const [otherTech, setOtherTech] = useState('');
  const [maxDays, setMaxDays] = useState('30');
  const [sources, setSources] = useState(INITIAL_SOURCES);
  const [isDirty, setIsDirty] = useState(false);

  const { isLoading: loading } = useQuery({
    queryKey: ['filters'],
    queryFn: async () => {
      try {
        return await fetchFilters();
      } catch {
        return null;
      }
    },
    enabled: !!session,
  });

  const mutation = useMutation({
    mutationFn: updateFilters,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['filters'] });
      setIsDirty(false);
      showToast({ type: 'success', message: 'Filter rules saved for future scans.' });
    },
    onError: () => {
      showToast({ type: 'error', message: 'Could not save filters. Please try again.' });
    },
  });

  const markDirty = () => setIsDirty(true);

  const toggleTech = (tech) => {
    markDirty();
    if (technologies.includes(tech)) {
      setTechnologies(technologies.filter((t) => t !== tech));
    } else {
      setTechnologies([...technologies, tech]);
    }
  };

  const handleAddOtherTech = (e) => {
    if (e.key === 'Enter' && otherTech.trim() !== '') {
      e.preventDefault();
      if (!technologies.includes(otherTech.trim())) {
        setTechnologies([...technologies, otherTech.trim()]);
        markDirty();
      }
      setOtherTech('');
    }
  };

  const handleSourceToggle = (id) => {
    markDirty();
    setSources(sources.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  };

  const handleReset = () => {
    setRemoteOnly(true);
    setInternshipsOnly(false);
    setTechnologies(['Python', 'React', 'AWS']);
    setMaxDays('30');
    setSources(INITIAL_SOURCES);
    setIsDirty(false);
  };

  const handleSave = () => {
    mutation.mutate({
      remote_only: remoteOnly,
      internship_only: internshipsOnly,
      technologies,
      max_days_since_posted: parseInt(maxDays, 10) || 30,
    });
  };

  const isSaving = mutation.isPending;

  if (loading) {
    return (
      <AppShell title="Filters & Sources Settings" maxWidth="max-w-5xl">
        <GlassCard variant="strong" className="p-8 md:p-12">
          <div className="space-y-4">
            <div className="h-8 w-1/3 rounded-xl skeleton-shimmer" />
            <div className="h-24 w-full rounded-2xl skeleton-shimmer" />
            <div className="h-24 w-full rounded-2xl skeleton-shimmer" />
          </div>
        </GlassCard>
      </AppShell>
    );
  }

  return (
    <AppShell title="Filters & Sources Settings" maxWidth="max-w-5xl">
      <GlassCard variant="strong" className="p-7 md:p-11">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16">
          {/* Left Column: Filter Rules */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/14 flex items-center justify-center">
                <Settings className="w-5 h-5 text-brand-orange" />
              </div>
              <h2 className="text-xl font-bold font-heading uppercase tracking-wide text-theme-primary">
                Filter Rules
              </h2>
            </div>

            <div className="flex justify-between items-center border-b border-brand-green/10 dark:border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-brand-green dark:text-brand-gold" />
                <span className="text-theme-primary font-medium text-base md:text-lg">
                  Remote opportunities only
                </span>
              </div>
              <Toggle
                checked={remoteOnly}
                onChange={(v) => {
                  setRemoteOnly(v);
                  markDirty();
                }}
              />
            </div>

            <div className="flex justify-between items-center border-b border-brand-green/10 dark:border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-4 h-4 text-brand-orange" />
                <span className="text-theme-primary font-medium text-base md:text-lg">
                  Internships only
                </span>
              </div>
              <Toggle
                checked={internshipsOnly}
                onChange={(v) => {
                  setInternshipsOnly(v);
                  markDirty();
                }}
              />
            </div>

            <div>
              <span className="text-theme-primary font-medium text-base md:text-lg block mb-3.5">
                Required Technologies
              </span>
              <div className="flex flex-wrap gap-2.5">
                <AnimatePresence>
                  {Array.from(new Set([...COMMON_TECHS, ...technologies])).map((tech) => {
                    const isSelected = technologies.includes(tech);
                    return (
                      <motion.button
                        key={tech}
                        type="button"
                        layout
                        whileTap={!prefersReducedMotion ? { scale: 0.94 } : undefined}
                        onClick={() => toggleTech(tech)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all border cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-br from-brand-green to-[#0D2E23] text-white border-brand-green shadow-sm'
                            : 'glass-pill text-theme-primary hover:bg-white/80 dark:hover:bg-white/15'
                        }`}
                      >
                        <span>{tech}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-brand-gold" strokeWidth={3} />}
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
              <div className="mt-3.5">
                <GlassInput
                  id="filter-other-tech"
                  type="text"
                  value={otherTech}
                  onChange={(e) => setOtherTech(e.target.value)}
                  onKeyDown={handleAddOtherTech}
                  placeholder="Add custom tag..."
                  rightElement={
                    otherTech.trim() ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-brand-green/12 text-brand-green dark:text-brand-gold">
                        Press Enter
                      </span>
                    ) : null
                  }
                />
              </div>
            </div>

            {/* Days Slider + Number Input */}
            <div className="pt-2 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-theme-primary font-medium text-base md:text-lg">
                  Maximum Days Since Posted
                </span>
                <div className="flex items-center glass-pill rounded-xl px-3 py-1.5">
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={maxDays}
                    onChange={(e) => {
                      setMaxDays(e.target.value);
                      markDirty();
                    }}
                    aria-label="Maximum days since posted"
                    className="w-12 text-center bg-transparent font-bold text-theme-primary outline-none tabular-nums"
                  />
                  <span className="text-theme-secondary text-sm font-medium pl-1">days</span>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="90"
                value={parseInt(maxDays, 10) || 30}
                onChange={(e) => {
                  setMaxDays(e.target.value);
                  markDirty();
                }}
                aria-label="Maximum days slider"
                className="w-full accent-brand-green cursor-pointer"
              />
            </div>
          </div>

          {/* Right Column: Sources */}
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/14 flex items-center justify-center">
                <Compass className="w-5 h-5 text-brand-orange" />
              </div>
              <h2 className="text-xl font-bold font-heading uppercase tracking-wide text-theme-primary">
                Sources
              </h2>
            </div>

            <div className="flex flex-col gap-3">
              {sources.map((source) => (
                <div
                  key={source.id}
                  className={`glass rounded-2xl flex items-center justify-between px-4 py-3.5 transition-all ${
                    !source.active ? 'opacity-55 grayscale' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <GripVertical className="w-4 h-4 text-theme-secondary/50 shrink-0" />
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        source.active
                          ? 'bg-emerald-500 animate-pulse'
                          : 'bg-gray-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-theme-primary truncate">{source.name}</p>
                      <p className="text-[11px] text-theme-secondary">
                        {source.active ? 'Active • 6h cycle' : 'Paused'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-[10px] uppercase font-bold tracking-wider text-white px-2.5 py-1 rounded-full ${source.typeColor}`}
                    >
                      {source.type}
                    </span>
                    <Toggle checked={source.active} onChange={() => handleSourceToggle(source.id)} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Sticky Glass Save Bar (only shown when unsaved changes exist) */}
      <AnimatePresence>
        {isDirty && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 24 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-lg"
          >
            <div className="glass-strong rounded-full px-5 py-3 flex items-center justify-between gap-3 shadow-2xl border border-brand-gold/40">
              <span className="text-xs sm:text-sm font-bold text-theme-primary flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-orange" />
                Unsaved changes
              </span>
              <div className="flex items-center gap-2">
                <GlassButton
                  variant="ghost"
                  onClick={handleReset}
                  className="px-3.5 py-2 text-xs rounded-full"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </GlassButton>
                <GlassButton
                  variant="accent"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-5 py-2 text-xs sm:text-sm rounded-full"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </GlassButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
