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