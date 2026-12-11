import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, LogOut, Bell, User } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { updateProfile } from '../api/queries';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/AppShell';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import { SPRING_SNAPPY } from '../components/motion';

const Toggle = ({ checked, onChange, onText = 'ON', offText = 'OFF' }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    aria-pressed={checked}
    className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
      checked ? 'bg-brand-green' : 'bg-brand-gray/40 dark:bg-white/20'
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

export default function AccountSettings() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { signOut } = useAuth();
  const { showToast } = useToast();

  const [emailNotifs, setEmailNotifs] = useState(true);
  const [digestEmails, setDigestEmails] = useState(false);
  const [frequency, setFrequency] = useState('Daily Digest');

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      showToast({ type: 'success', message: 'Notification preferences updated.' });
    },
    onError: () => {
      showToast({ type: 'error', message: 'Could not update settings.' });
    },
  });

  const handleToggleEmailNotifs = (checked) => {
    setEmailNotifs(checked);
    mutation.mutate({ notifications_enabled: checked });
  };

  const handleToggleDigest = (checked) => {
    setDigestEmails(checked);
    showToast({ type: 'info', message: `Digest emails ${checked ? 'enabled' : 'paused'}.` });
  };

  return (
    <AppShell title="Account Settings" maxWidth="max-w-4xl">
      <GlassCard variant="strong" className="p-7 md:p-11">
        <section className="mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-brand-green/12 flex items-center justify-center">
              <Bell className="w-5 h-5 text-brand-green dark:text-brand-gold" />
            </div>
            <h2 className="text-2xl font-bold font-heading text-theme-primary">
              Notifications
            </h2>
          </div>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="glass rounded-full p-1.5 flex flex-wrap max-w-fit gap-1">
              {['Instant Alerts', 'Daily Digest', 'Weekly Summary'].map((option) => {
                const active = frequency === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFrequency(option)}
                    className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-colors z-10 cursor-pointer ${
                      active ? 'text-white' : 'text-theme-secondary hover:text-theme-primary'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="settings-freq-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-orange to-brand-orange-hover shadow-sm -z-10"
                      />
                    )}
                    {option}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-6 md:min-w-[320px]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-theme-primary font-semibold text-base md:text-lg">
                    Email Notifications
                  </h3>
                  <p className="text-theme-secondary text-sm leading-snug mt-1 max-w-[230px]">
                    Receive new opportunity matches and rank updates via email
                  </p>
                </div>
                <Toggle checked={emailNotifs} onChange={handleToggleEmailNotifs} />
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-theme-primary font-semibold text-base md:text-lg">
                    Digest Emails
                  </h3>
                  <p className="text-theme-secondary text-sm leading-snug mt-1 max-w-[230px]">
                    Opt-in for summary digests
                  </p>
                </div>
                <Toggle checked={digestEmails} onChange={handleToggleDigest} />
              </div>
            </div>
          </div>
        </section>

        <section className="pt-8 border-t border-brand-green/10 dark:border-white/10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-brand-orange/14 flex items-center justify-center">
              <User className="w-5 h-5 text-brand-orange" />
            </div>
            <h2 className="text-2xl font-bold font-heading text-theme-primary">
              Profile
            </h2>
          </div>

          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="flex flex-col gap-3 shrink-0 w-full sm:w-auto">
              <GlassButton
                variant="accent"
                onClick={() => navigate('/profile-setup')}
                className="px-6 py-2.5 rounded-full"
              >
                <Edit2 className="w-4 h-4" /> Edit Profile
              </GlassButton>

              <GlassButton
                variant="ghost"
                onClick={async () => {
                  await signOut();
                  navigate('/');
                }}
                className="px-6 py-2.5 rounded-full"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </GlassButton>
            </div>

            <div className="text-theme-primary text-base leading-relaxed font-medium max-w-[500px]">
              Review and update your skills, state, job preferences, and technologies.
              <br />
              Return to profile setup flow.
              <br />
              <button
                type="button"
                onClick={() => navigate('/profile-setup')}
                className="text-brand-green dark:text-brand-gold font-semibold hover:underline mt-1.5 cursor-pointer"
              >
                Go to Profile Setup Flow
              </button>
            </div>
          </div>
        </section>
      </GlassCard>
    </AppShell>
  );
}
