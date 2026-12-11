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
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/35 backdrop-blur-xs"
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="relative z-10 w-full max-w-lg glass-strong rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-brand-green/10 dark:border-white/10">
              <Search className="w-4 h-4 text-theme-secondary shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or page..."
                className="w-full bg-transparent text-sm font-medium text-theme-primary placeholder:text-theme-secondary/60 outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="p-1 rounded-lg text-theme-secondary hover:text-theme-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto p-2.5 space-y-1">
              {filtered.length === 0 ? (
                <p className="text-center py-6 text-sm text-theme-secondary">No matching commands.</p>
              ) : (
                filtered.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        item.run();
                        onClose();
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-theme-primary hover:bg-brand-green/10 dark:hover:bg-white/10 transition-colors text-left cursor-pointer"
                    >
                      <Icon className="w-4 h-4 text-brand-orange shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
