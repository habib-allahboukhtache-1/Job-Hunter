import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  User,
  SlidersHorizontal,
  Bell,
  Settings,
  RefreshCw,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { EASE_OUT_EXPO } from './motion';

export default function CommandPalette({ open, onClose, onScanNow }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const actions = useMemo(
    () => [
      { id: 'dash', label: 'Go to Dashboard', icon: LayoutDashboard, run: () => navigate('/dashboard') },
      { id: 'prof', label: 'Go to Profile Setup', icon: User, run: () => navigate('/profile-setup') },
      { id: 'filt', label: 'Go to Filters & Sources', icon: SlidersHorizontal, run: () => navigate('/filters') },
      { id: 'noti', label: 'Go to Digests', icon: Bell, run: () => navigate('/notifications') },
      { id: 'sett', label: 'Go to Account Settings', icon: Settings, run: () => navigate('/settings') },
      ...(onScanNow
        ? [{ id: 'scan', label: 'Trigger Scan Now', icon: RefreshCw, run: () => onScanNow() }]
        : []),
      {
        id: 'theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => toggleTheme(),
      },
    ],
    [navigate, onScanNow, theme, toggleTheme]
  );

  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[14vh] px-4"