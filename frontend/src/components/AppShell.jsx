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
          className={`mx-auto ${maxWidth} glass-nav rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3`}
        >
          <Link to="/dashboard" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative w-8 h-8 rounded-xl bg-brand-green/12 flex items-center justify-center group-hover:bg-brand-green/18 transition-colors">
              <Compass className="w-5 h-5 text-brand-green dark:text-brand-gold" strokeWidth={2.5} />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-brand-orange rounded-full ring-2 ring-white" />
            </div>
            <span className="font-heading font-bold text-base sm:text-lg tracking-tight text-theme-primary">
              Job Hunter
            </span>
          </Link>

          {/* Desktop Navigation Pills */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 bg-white/35 dark:bg-white/5 rounded-full p-1 border border-white/50 dark:border-white/10"
          >
            {NAV_ITEMS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative px-4 py-1.5 rounded-full text-xs lg:text-sm font-semibold transition-colors z-10 ${
                    active ? 'text-white' : 'text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="app-nav-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-green to-[#0D2E23] shadow-sm -z-10"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Cmd+K, ThemeToggle, Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="hidden sm:inline-flex items-center gap-1.5 glass-pill px-3 py-1.5 rounded-full text-xs font-semibold text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer"
            >
              <Command className="w-3.5 h-3.5" />
              <span>K</span>
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => navigate('/settings')}
              aria-label="Account settings"
              className="w-10 h-10 rounded-full glass-pill flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shrink-0"
            >
              <UserCircle className="w-5 h-5 text-brand-orange" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-grow px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 mx-auto w-full ${maxWidth}`}>
        {title && (
          <div className="mb-6 md:mb-8">
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl md:text-4xl text-theme-primary tracking-tight">
              {title}
            </h1>
          </div>
        )}
        {children}
      </main>

      {/* Mobile Bottom Glass Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 inset-x-3 z-40 glass-nav rounded-full px-2 py-1.5 flex items-center justify-around shadow-xl"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-label={item.label}
              className={`relative flex flex-col items-center justify-center min-w-[48px] min-h-[44px] px-2.5 py-1 rounded-full transition-colors ${
                active ? 'text-white' : 'text-theme-secondary'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-green to-[#0D2E23] -z-10"
                />
              )}
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
