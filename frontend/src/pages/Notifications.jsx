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