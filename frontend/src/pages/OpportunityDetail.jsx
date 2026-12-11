import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Compass, ArrowRight, ArrowDown, ExternalLink } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchJobById, updateJobStatus } from '../api/queries';
import { useAuth } from '../context/AuthContext';
import AppShell from '../components/AppShell';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import MatchRing from '../components/MatchRing';

const PIPELINE_STAGES = ['Found', 'Saved', 'Applied', 'Interview', 'Rejected/Accepted'];

export default function OpportunityDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const { data: jobData, isLoading: loading, isError } = useQuery({
    queryKey: ['job', id],
    queryFn: async () => await fetchJobById(id),
    enabled: !!session && !!id,
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: updateJobStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', id] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  const updateStage = (newStage) => {
    mutation.mutate({ id, stage: newStage, status: 'applied' });
  };

  if (loading) {
    return (
      <AppShell maxWidth="max-w-6xl">
        <GlassCard variant="strong" className="p-8 md:p-10 space-y-6">
          <div className="h-12 rounded-2xl skeleton-shimmer" />
          <div className="h-40 rounded-2xl skeleton-shimmer" />
          <div className="h-32 rounded-2xl skeleton-shimmer" />
        </GlassCard>
      </AppShell>
    );
  }

  if (isError || !jobData) {
    return (
      <AppShell maxWidth="max-w-4xl">
        <GlassCard variant="strong" className="py-16 px-6 text-center">
          <Compass className="w-16 h-16 text-brand-orange mx-auto mb-5 opacity-60" />
          <h2 className="text-3xl font-bold text-brand-text mb-3">Job Not Found</h2>
          <p className="text-brand-gray max-w-md mx-auto mb-8">
            The opportunity you're looking for doesn't exist or has been removed.
          </p>
          <Link to="/dashboard">
            <GlassButton variant="primary" className="px-8 py-3">
              Back to Dashboard
            </GlassButton>
          </Link>
        </GlassCard>
      </AppShell>
    );
  }

  const { job, match_score, score_breakdown, stage } = jobData;
  const currentStageIndex = PIPELINE_STAGES.indexOf(stage);

  return (
    <AppShell maxWidth="max-w-6xl">
      <GlassCard variant="strong" className="p-6 md:p-10">