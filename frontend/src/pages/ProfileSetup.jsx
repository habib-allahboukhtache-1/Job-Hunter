import React, { useMemo, useState } from 'react';
import { Check, Plus, Briefcase, MapPin, Tag, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { updateProfile } from '../api/queries';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/AppShell';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import GlassInput from '../components/GlassInput';
import MatchRing from '../components/MatchRing';
import { EASE_OUT_EXPO } from '../components/motion';

const POPULAR_TECHS = ['React', 'Node.js', 'Python', 'TypeScript', 'AWS', 'Docker', 'GraphQL', 'Figma', 'PostgreSQL'];

export default function ProfileSetup() {
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [currentStep, setCurrentStep] = useState(2);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [role, setRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Junior');
  const [technologies, setTechnologies] = useState(['Python', 'React', 'C++', 'Node.js']);
  const [otherTech, setOtherTech] = useState('');
  const [locationPref, setLocationPref] = useState('');
  const [keywords, setKeywords] = useState('');

  const completeness = useMemo(() => {
    let score = 20; // base experienceLevel
    if (role.trim()) score += 20;
    if (technologies.length > 0) score += 25;
    if (locationPref) score += 15;
    if (keywords.trim()) score += 20;
    return score;
  }, [role, technologies, locationPref, keywords]);

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setIsSubmitting(false);
      showToast({ type: 'success', message: 'Profile saved! Matching opportunities now.' });
      navigate('/dashboard');
    },
    onError: (err) => {
      console.error('Failed to save profile:', err);
      setError('Failed to save profile. Please try again.');
      setIsSubmitting(false);
    },
  });

  const toggleTech = (tech) => {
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
      }
      setOtherTech('');
    }
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    setError('');
    const keywordsArray = keywords
      ? keywords.split(',').map((k) => k.trim()).filter((k) => k)
      : [];

    mutation.mutate({
      role: role || 'Software Engineer',
      experience_level: experienceLevel,
      technologies,
      location_pref: locationPref,
      keywords: keywordsArray,
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div
            key="step-1"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          >
            <div className="text-center mb-8">
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl mb-2 text-theme-primary">
                Define Your Role
              </h2>
              <p className="text-theme-secondary text-sm">
                Tell us what you're looking for so we can match you accurately.
              </p>
            </div>

            <div className="space-y-5">
              <GlassInput
                id="target-role"
                type="text"
                label="Target Role"
                icon={Briefcase}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Full Stack Developer, Product Manager"
              />

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-green dark:text-brand-gold mb-2 ml-1">
                  Experience Level
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-2xl glass text-sm font-medium text-theme-primary outline-none focus:ring-2 focus:ring-brand-green/40"
                >
                  <option value="Internship">Internship</option>
                  <option value="Junior">Junior (0-2 years)</option>
                  <option value="Mid-Level">Mid-Level (3-5 years)</option>
                  <option value="Senior">Senior (5+ years)</option>
                </select>
              </div>
            </div>

            <div className="mt-10 flex justify-end">
              <GlassButton
                variant="primary"
                onClick={() => setCurrentStep(2)}
                className="px-8 py-3.5 rounded-full w-full sm:w-auto"
              >
                Next: Tech Stack
              </GlassButton>
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div
            key="step-2"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          >
            <div className="text-center mb-8">
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl mb-2 text-theme-primary">
                Select Your Key Technologies
              </h2>
              <p className="text-theme-secondary text-sm max-w-sm mx-auto leading-relaxed">
                Tell us about your primary tools and frameworks. This helps us prioritize the most relevant opportunities.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 justify-center mb-6">
              {Array.from(new Set([...POPULAR_TECHS, ...technologies])).map((tech) => {
                const isSelected = technologies.includes(tech);
                return (
                  <motion.button
                    key={tech}
                    type="button"
                    whileTap={!prefersReducedMotion ? { scale: 0.95 } : undefined}
                    onClick={() => toggleTech(tech)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-br from-brand-green to-[#0D2E23] text-white border-brand-green shadow-md'
                        : 'glass-pill text-theme-primary hover:bg-white/80 dark:hover:bg-white/15'
                    }`}
                  >
                    {tech} {isSelected && <Check className="w-3.5 h-3.5 text-brand-gold" strokeWidth={3} />}
                  </motion.button>
                );
              })}
            </div>

            <div className="mb-10">
              <GlassInput
                id="other-tech"
                type="text"
                icon={Plus}
                value={otherTech}
                onChange={(e) => setOtherTech(e.target.value)}
                onKeyDown={handleAddOtherTech}
                placeholder="Other tags (press Enter to add)"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="text-theme-accent font-semibold underline-offset-4 hover:underline transition-all text-sm sm:text-base cursor-pointer"
              >
                Previous: Define Your Role
              </button>
              <GlassButton
                variant="primary"
                onClick={() => setCurrentStep(3)}
                className="px-8 py-3.5 rounded-full w-full sm:w-auto"
              >
                Next: Location & Keywords
              </GlassButton>
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div
            key="step-3"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          >
            <div className="text-center mb-8">
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl mb-2 text-theme-primary">
                Preferences & Keywords
              </h2>
              <p className="text-theme-secondary text-sm">Fine-tune your matching algorithm.</p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-green dark:text-brand-gold mb-2 ml-1">
                  <MapPin className="w-3.5 h-3.5" /> Location Preference
                </label>
                <select
                  value={locationPref}
                  onChange={(e) => setLocationPref(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-2xl glass text-sm font-medium text-theme-primary outline-none focus:ring-2 focus:ring-brand-green/40"
                >
                  <option value="">Anywhere</option>
                  <option value="Remote">Remote Only</option>
                  <option value="Hybrid">Hybrid / On-site</option>
                </select>
              </div>

              <GlassInput
                id="required-keywords"
                type="text"
                label="Required Keywords (comma separated)"
                icon={Tag}
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="e.g. startup, machine learning, B2B"
              />
            </div>

            {error && (
              <div className="mt-4 bg-red-500/12 border border-red-400/45 text-red-700 dark:text-red-300 px-4 py-2.5 rounded-xl text-sm text-center font-medium">
                {error}
              </div>
            )}

            <div className="mt-10 flex flex-col-reverse sm:flex-row justify-between items-center gap-4">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="text-theme-accent font-semibold underline-offset-4 hover:underline transition-all text-sm sm:text-base cursor-pointer"
              >
                Previous: Tech Stack
              </button>
              <GlassButton
                variant="accent"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-8 py-3.5 rounded-full w-full sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  'Find My Opportunities'
                )}
              </GlassButton>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <AppShell maxWidth="max-w-4xl">
      <div className="flex flex-col items-center pt-2 md:pt-6">
        <div className="flex items-center gap-4 mb-8">
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-theme-primary">
            Profile Setup
          </h1>
          <MatchRing score={completeness} size={66} strokeWidth={7} label="READY" />
        </div>

        {/* Glass Progress Stepper */}
        <div className="w-full max-w-2xl mb-10">
          <div className="flex items-center justify-between relative px-2 md:px-12">
            <div className="absolute left-[15%] right-[50%] top-4 md:top-5 h-0.5 bg-brand-green/60 z-0" />
            <div
              className={`absolute left-[50%] right-[15%] top-4 md:top-5 h-0.5 z-0 transition-colors duration-300 ${
                currentStep === 3 ? 'bg-brand-green/60' : 'bg-brand-green/15 dark:bg-white/15'
              }`}
            />

            {[
              { step: 1, label: 'Role & Experience' },
              { step: 2, label: 'Tech Stack' },
              { step: 3, label: 'Preferences & Keywords' },
            ].map((item) => {
              const active = currentStep === item.step;
              const done = currentStep > item.step;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setCurrentStep(item.step)}
                  className="relative z-10 flex flex-col items-center gap-2 cursor-pointer group"
                >
                  <div
                    className={`w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center transition-all duration-300 ${
                      done || active
                        ? 'bg-gradient-to-br from-brand-green to-[#0D2E23] text-white shadow-md ring-4 ring-white/50 dark:ring-white/15'
                        : 'glass-pill text-theme-secondary'
                    }`}
                  >
                    {done ? (
                      <Check className="w-5 h-5" strokeWidth={3} />
                    ) : (
                      <span className="font-bold text-sm md:text-base">{item.step}</span>
                    )}
                  </div>
                  <span
                    className={`text-xs md:text-sm text-center leading-tight max-w-[90px] md:max-w-none ${
                      active || done
                        ? 'text-theme-primary font-bold'
                        : 'text-theme-secondary font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <GlassCard variant="strong" className="w-full max-w-[660px] p-6 md:p-11 min-h-[400px]">
          <AnimatePresence mode="wait">{renderStepContent()}</AnimatePresence>
        </GlassCard>
      </div>
    </AppShell>
  );
}
