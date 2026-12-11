import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  Lock,
  Loader2,
  Check,
  X,
  Compass,
  RotateCw,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { supabase } from '../api/supabase';
import { useAuth } from '../context/AuthContext';
import GlassInput from '../components/GlassInput';
import GlassButton from '../components/GlassButton';
import ThemeToggle from '../components/ThemeToggle';
import usePageMeta from '../hooks/usePageMeta';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/motion';

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: 'bg-gray-300' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-brand-orange' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-brand-gold' };
  return { score: 4, label: 'Strong', color: 'bg-emerald-500' };
}

export default function LoginSignup() {
  usePageMeta({
    title: 'Sign In — Job Hunter',
    description:
      'Log in or create your Job Hunter account to access personalized job and internship matches.',
    robots: 'noindex, nofollow',
  });

  const prefersReducedMotion = useReducedMotion();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [isNetworkError, setIsNetworkError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { session } = useAuth();

  const emailValid = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), [email]);
  const passwordValid = password.length >= 6;
  const strength = useMemo(() => getPasswordStrength(password), [password]);

  useEffect(() => {
    if (session && !isSubmitting) {
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [session, navigate, location, isSubmitting]);

  useEffect(() => {
    const checkCaps = (e) => {
      setCapsLockOn(Boolean(e.getModifierState && e.getModifierState('CapsLock')));
    };
    window.addEventListener('keydown', checkCaps);
    window.addEventListener('keyup', checkCaps);
    return () => {
      window.removeEventListener('keydown', checkCaps);
      window.removeEventListener('keyup', checkCaps);
    };
  }, []);

  const performAuth = async () => {
    setError('');
    setIsNetworkError(false);
    setIsLoading(true);
    setIsSubmitting(true);

    try {
      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        setIsSuccess(true);
        setTimeout(() => navigate('/dashboard'), 350);
      } else {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;
        setIsSuccess(true);
        setTimeout(() => navigate('/profile-setup'), 350);
      }
    } catch (err) {
      setIsSubmitting(false);
      const msg = err?.message || '';
      if (msg.includes('Invalid login credentials')) {
        setError('Invalid email or password. Please try again.');
      } else if (msg.toLowerCase().includes('failed to fetch')) {
        setIsNetworkError(true);
        setError("Can't reach the server. Check your connection and try again.");
      } else {
        setError(msg || 'Something went wrong. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performAuth();
  };

  const handleOAuthLogin = async (provider) => {
    try {
      setIsSubmitting(true);
      setIsNetworkError(false);
      const { error: oauthError } = await supabase.auth.signInWithOAuth({ provider });
      if (oauthError) throw oauthError;
    } catch (err) {
      setIsSubmitting(false);
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('failed to fetch')) {
        setIsNetworkError(true);
        setError("Can't reach the server. Check your connection and try again.");
      } else {
        setError(msg);
      }
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email to reset your password.');
      return;
    }
    setIsLoading(true);
    setError('');
    setIsNetworkError(false);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email);
      if (resetError) throw resetError;
      setError('Password reset link sent to your email. Check your inbox.');
    } catch (err) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('failed to fetch')) {
        setIsNetworkError(true);
        setError("Can't reach the server. Check your connection and try again.");
      } else {