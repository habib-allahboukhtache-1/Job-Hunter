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