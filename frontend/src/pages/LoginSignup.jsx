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
        setError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 relative">
      <div className="fixed top-4 right-4 z-30">
        <ThemeToggle />
      </div>

      {/* Header */}
      <header className="mb-10 text-center">
        <div className="inline-flex items-center gap-2.5 mb-3">
          <div className="w-10 h-10 rounded-2xl glass-strong flex items-center justify-center">
            <Compass className="w-6 h-6 text-brand-green dark:text-brand-gold" strokeWidth={2.4} />
          </div>
          <h1 className="font-heading font-extrabold text-3xl text-theme-primary">
            Job Hunter
          </h1>
        </div>
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-theme-secondary hover:text-theme-primary transition-colors text-sm font-semibold py-2 px-3"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home Page
          </Link>
        </div>
      </header>

      {/* Main Glass Card */}
      <main className="w-full max-w-[450px] relative">
        {/* Glass Segmented Control */}
        <div className="relative mx-auto -mb-6 w-68 z-20 glass-strong rounded-full p-1.5 flex items-center shadow-lg">
          {[
            { id: true, label: 'Log In' },
            { id: false, label: 'Sign Up' },
          ].map((tab) => {
            const active = isLogin === tab.id;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  setIsLogin(tab.id);
                  setError('');
                  setIsNetworkError(false);
                }}
                className={`relative flex-1 rounded-full py-2.5 text-sm font-bold transition-colors z-10 cursor-pointer ${
                  active ? 'text-white' : 'text-theme-secondary hover:text-theme-primary'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="auth-tab-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-green to-[#0D2E23] shadow-[0_6px_18px_-4px_rgba(18,63,48,0.45)] -z-10"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Soft Animated Gradient Border Wrapper */}
        <div className="conic-glow-border rounded-[28px] p-[1.5px] shadow-[0_24px_60px_-16px_rgba(18,63,48,0.25)]">
          <div className="glass-strong rounded-[27px] p-7 sm:p-9 pt-12 relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? 'login-header' : 'signup-header'}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                className="text-center mb-7"
              >
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl mb-1.5 text-theme-primary">
                  {isLogin ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className="text-theme-secondary text-sm">
                  {isLogin
                    ? 'Access your personalized opportunity matching.'
                    : 'Join to let the best opportunities find you.'}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Dismissible Glass Error Alert with Shake + Retry */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -10, x: 0 }}
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }
                  }
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
                  className="mb-6 bg-red-500/12 backdrop-blur-md border border-red-400/45 text-red-800 dark:text-red-200 px-4 py-3 rounded-2xl flex items-start gap-3 text-sm font-medium shadow-sm"
                  role="alert"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                  <div className="flex-1">
                    <p>{error}</p>
                    {isNetworkError && (
                      <button
                        type="button"
                        onClick={performAuth}
                        className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer"
                      >
                        <RotateCw className="w-3 h-3" /> Retry
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setIsNetworkError(false);
                    }}
                    aria-label="Dismiss error"
                    className="p-0.5 rounded-lg hover:bg-red-500/15 text-red-600 dark:text-red-400 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              <GlassInput
                id="auth-email"
                type="email"
                label="Email"
                icon={Mail}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                autoComplete="email"
                rightElement={
                  emailValid ? (
                    <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                  ) : null
                }
              />

              <div>
                <GlassInput
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  label="Password"
                  icon={Lock}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  error={capsLockOn}
                  rightElement={
                    <div className="flex items-center gap-1">
                      {passwordValid && (
                        <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" strokeWidth={3} />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="p-2 rounded-lg text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  }
                />

                {/* Password Strength Meter on Sign Up */}
                {!isLogin && password.length > 0 && (
                  <div className="mt-2.5 px-1">
                    <div className="flex gap-1.5 h-1.5 mb-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`flex-1 rounded-full transition-colors ${
                            strength.score >= level
                              ? strength.color
                              : 'bg-brand-green/12 dark:bg-white/12'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] font-semibold text-theme-secondary">
                      Password strength: <span className="text-theme-primary">{strength.label}</span>
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between mt-2 px-1">
                  {capsLockOn ? (
                    <span className="text-red-600 dark:text-red-400 text-[11px] font-bold uppercase tracking-wider">
                      Caps Lock On
                    </span>
                  ) : (
                    <span />
                  )}
                  {isLogin && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs font-semibold text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
              </div>

              <GlassButton
                type="submit"
                variant="primary"
                disabled={isLoading || isSuccess}
                className="w-full py-3.5 rounded-2xl mt-2 text-base"
              >
                {isSuccess ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Success!</span>
                  </>
                ) : isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <span>{isLogin ? 'Log In' : 'Sign Up'}</span>
                )}
              </GlassButton>
            </form>

            {/* Social Logins */}
            <div className="mt-7">
              <div className="relative flex items-center justify-center mb-5">
                <div className="border-t border-brand-green/12 dark:border-white/12 w-full" />
                <span className="px-3 text-xs font-semibold uppercase tracking-wider text-theme-secondary whitespace-nowrap">
                  Or continue with
                </span>
                <div className="border-t border-brand-green/12 dark:border-white/12 w-full" />
              </div>

              <div className="flex justify-center gap-4">
                <motion.button
                  whileHover={!prefersReducedMotion ? { scale: 1.08, y: -2 } : undefined}
                  whileTap={!prefersReducedMotion ? { scale: 0.95 } : undefined}
                  onClick={() => handleOAuthLogin('google')}
                  type="button"
                  className="w-12 h-12 rounded-full glass-pill flex items-center justify-center hover:shadow-[0_10px_24px_-6px_rgba(18,63,48,0.22)] transition-shadow cursor-pointer"
                  aria-label="Continue with Google"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                </motion.button>

                <motion.button
                  whileHover={!prefersReducedMotion ? { scale: 1.08, y: -2 } : undefined}
                  whileTap={!prefersReducedMotion ? { scale: 0.95 } : undefined}
                  onClick={() => handleOAuthLogin('linkedin')}
                  type="button"
                  className="w-12 h-12 rounded-full glass-pill flex items-center justify-center hover:shadow-[0_10px_24px_-6px_rgba(10,102,194,0.28)] transition-shadow cursor-pointer"
                  aria-label="Continue with LinkedIn"
                >
                  <svg className="w-5 h-5 text-[#0A66C2]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </motion.button>
              </div>
            </div>

            {/* Footer Link */}
            <div className="mt-7 text-center">
              {isLogin ? (
                <p className="text-sm font-medium text-theme-secondary">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLogin(false);
                      setError('');
                      setIsNetworkError(false);
                    }}
                    className="text-brand-green dark:text-brand-gold font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Sign Up <ArrowRight className="w-3 h-3" />
                  </button>
                </p>
              ) : (
                <p className="text-sm font-medium text-theme-secondary">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLogin(true);
                      setError('');
                      setIsNetworkError(false);
                    }}
                    className="text-brand-green dark:text-brand-gold font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Log In <ArrowRight className="w-3 h-3" />
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
