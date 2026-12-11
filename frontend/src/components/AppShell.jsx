import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  User,
  SlidersHorizontal,
  Bell,
  Settings,
  UserCircle,
  Command,
} from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from './ThemeToggle';
import CommandPalette from './CommandPalette';
import { SPRING_SNAPPY } from './motion';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Profile', to: '/profile-setup', icon: User },
  { label: 'Filters', to: '/filters', icon: SlidersHorizontal },
  { label: 'Digests', to: '/notifications', icon: Bell },
  { label: 'Settings', to: '/settings', icon: Settings },
];

/**
 * Shared glassmorphic shell for authenticated app pages with:
 * - True glass sticky topbar + ThemeToggle + Cmd/Ctrl+K palette
 * - Mobile bottom glass tab bar
 */
export default function AppShell({ children, title, maxWidth = 'max-w-6xl', onScanNow }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative pb-24 md:pb-14">
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onScanNow={onScanNow}
      />

      {/* Floating True Glass Topbar */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-8 pt-3.5">
        <div