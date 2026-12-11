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
        {/* Top Pipeline Status Bar */}
        <div className="glass-dark rounded-2xl py-3.5 px-4 md:px-8 flex items-center justify-between overflow-x-auto no-scrollbar text-white text-sm md:text-base font-bold mb-10">
          {PIPELINE_STAGES.map((s, index) => {
            const isActive = s === stage;
            const isPast = index < currentStageIndex;

            return (
              <React.Fragment key={s}>
                <div
                  className={`relative flex items-center justify-center px-4 py-1.5 rounded-full whitespace-nowrap transition-all ${
                    isActive
                      ? 'text-brand-gold border border-brand-gold/80 bg-white/10 shadow-[0_0_18px_rgba(217,160,91,0.3)]'
                      : isPast
                        ? 'text-white/70'
                        : 'text-white/90'
                  }`}
                >
                  {s}
                </div>
                {index < PIPELINE_STAGES.length - 1 && (
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 mx-2 ${
                      index === currentStageIndex ? 'text-brand-gold' : 'text-white/40'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Top Content Split */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-brand-green/10">
          {/* Left Column: Match Score */}
          <div className="lg:col-span-3 flex items-center lg:items-start gap-6 lg:gap-4 lg:flex-col">
            <MatchRing score={match_score} size={112} strokeWidth={8} />

            <div className="text-sm font-semibold text-brand-text space-y-1">
              {score_breakdown.map((item, i) => (
                <div key={i} className="text-brand-gray">
                  <span className="text-brand-green font-bold">+{item.points}</span> {item.label}
                </div>
              ))}
              <div className="border-t border-brand-green/15 mt-2 pt-1.5 font-extrabold text-brand-text">
                = {match_score}% Match
              </div>
            </div>
          </div>

          {/* Center Column: Job Info */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-brand-text mb-2">
              {job.title}
            </h1>
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-green font-semibold underline decoration-brand-green/30 hover:decoration-brand-green underline-offset-4 text-lg mb-2 inline-flex items-center gap-1.5 w-max"
            >
              {job.company}
              <ExternalLink className="w-4 h-4" />
            </a>
            <p className="text-brand-gray font-medium mb-6 text-sm md:text-base">
              {job.location} | Deadline: {job.deadline} | {job.preferred_location}
            </p>

            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => updateStage('Applied')}
              className="w-full"
            >
              <GlassButton variant="accent" className="w-full py-3.5 text-lg rounded-2xl">
                Apply Now
              </GlassButton>
            </a>
          </div>

          {/* Right Column: Status Control */}
          <div className="lg:col-span-3 flex flex-col items-center lg:items-end justify-center">
            <div className="w-full max-w-[210px]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-gray mb-3 ml-1">
                Status control
              </h4>

              <div className="flex flex-col items-center gap-1.5 w-full">
                {['Applied', 'Interview', 'Rejected/Accepted'].map((targetStage, idx) => (
                  <React.Fragment key={targetStage}>
                    {idx > 0 && <ArrowDown className="w-4 h-4 text-brand-gold" />}
                    <button
                      type="button"
                      onClick={() => updateStage(targetStage)}
                      className={`w-full py-2.5 px-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                        stage === targetStage
                          ? 'bg-gradient-to-br from-brand-green to-[#0D2E23] text-white shadow-md'
                          : 'glass-pill text-brand-gray hover:text-brand-text hover:bg-white/80'
                      }`}
                    >
                      {targetStage}
                    </button>
                  </React.Fragment>
                ))}
              </div>
              <p className="text-xs text-center text-brand-gray font-medium mt-3">
                Click to advance status
              </p>
            </div>
          </div>
        </div>

        {/* Middle Section: Technologies Required */}
        <div className="py-9 border-b border-brand-green/10">
          <h3 className="text-2xl font-bold font-heading text-brand-text mb-5">
            Technologies Required
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {job.technologies.map((tech) => (
              <span
                key={tech}
                className="glass-pill px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2 text-brand-text"
              >
                <span className="w-5 h-5 rounded-full bg-brand-orange/20 text-brand-orange text-[10px] font-extrabold flex items-center justify-center">
                  {tech.charAt(0)}
                </span>
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Section: Full Job Description */}
        <div className="pt-9 pb-2">
          <h3 className="text-2xl font-bold font-heading text-brand-text mb-4">
            Full Job Description
          </h3>
          <div className="glass rounded-2xl p-6 text-brand-gray text-sm md:text-base leading-relaxed whitespace-pre-line">
            {job.description || 'No detailed description provided.'}
          </div>
        </div>
      </GlassCard>
    </AppShell>
  );
}
