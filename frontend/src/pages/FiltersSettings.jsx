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
