import { FormEvent, useEffect, useState } from 'react';
import {
  submitFeedback,
  type PlanOption,
  type SupabaseResult,
} from '../lib/supabase';

interface PostLoginFeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

const REQUESTED_FEATURES = [
  'AI Clip Cutter',
  'Smart Reframing',
  'AI Captions & Translation',
  'Motion Design',
  'AI Video Cleanup',
  'Transcript Search',
  'Browser Editing',
];

const PLAN_OPTIONS: PlanOption[] = [
  'Creator Partnership — $0 Upfront',
  'Standard — $9.99/month',
  'Plus — $29.99/month',
];

export function PostLoginFeedbackModal({
  open,
  onClose,
}: PostLoginFeedbackModalProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [requestedFeatures, setRequestedFeatures] = useState<string[]>([
    'AI Clip Cutter',
  ]);
  const [preferredPlan, setPreferredPlan] = useState<PlanOption>(
    'Standard — $9.99/month'
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SupabaseResult | null>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    setResult(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toggleFeature = (feature: string) => {
    setRequestedFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((item) => item !== feature)
        : [...prev, feature]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResult(null);

    if (rating < 1 || rating > 5) {
      setError('Please choose a 1 to 5 star concept rating.');
      return;
    }
    if (requestedFeatures.length === 0) {
      setError('Please select at least one requested feature.');
      return;
    }

    setError('');
    setSubmitting(true);

    const feedbackText = notes.trim()
      ? `Preferred plan: ${preferredPlan}. Notes: ${notes.trim()}`
      : `Preferred plan: ${preferredPlan}.`;

    const response = await submitFeedback({
      rating,
      category: 'Coming Soon Feedback',
      feedback: feedbackText,
      featureSuggestion: requestedFeatures.join(', '),
    });

    setSubmitting(false);
    setResult(response);
    if (response.ok) {
      setRating(0);
      setNotes('');
    }
  };

  const displayRating = hoveredRating || rating;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-feedback-title"
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/80 backdrop-blur-md px-5 py-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg border border-white/20 bg-black/95 text-white p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-[12px] text-white/50 mb-1">
              Scrapbook · Coming Soon Feedback
            </p>
            <h2
              id="coming-soon-feedback-title"
              className="text-[24px] sm:text-[28px] tracking-tight text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Tell us what to prioritize
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback modal"
            className="text-white/70 hover:text-white transition-colors text-[22px] leading-none px-2 py-1 cursor-pointer"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Concept Rating */}
          <div>
            <div className="flex items-center justify-between gap-4 mb-2">
              <span className="text-[13px] text-white/70">Concept rating</span>
              <span className="text-[13px] text-white/55 tabular-nums">
                {rating > 0 ? `${rating} / 5` : 'Select rating'}
              </span>
            </div>
            <div
              className="flex items-center gap-2"
              onMouseLeave={() => setHoveredRating(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= displayRating;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    aria-label={`Rate ${star} out of 5 stars`}
                    className="p-1.5 border border-white/20 hover:border-white transition-colors cursor-pointer bg-black"
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill={active ? '#ffffff' : 'none'}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M12 2.75L14.85 8.53L21.23 9.46L16.61 13.96L17.7 20.31L12 17.31L6.3 20.31L7.39 13.96L2.77 9.46L9.15 8.53L12 2.75Z" />
                    </svg>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Requested Features */}
          <div>
            <span className="block text-[13px] text-white/70 mb-2">
              Requested features
            </span>
            <div className="flex flex-wrap gap-2">
              {REQUESTED_FEATURES.map((feature) => {
                const selected = requestedFeatures.includes(feature);
                return (
                  <button
                    key={feature}
                    type="button"
                    onClick={() => toggleFeature(feature)}
                    aria-pressed={selected}
                    className={`rounded-full text-[12px] sm:text-[13px] px-3.5 py-1 border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-white text-black border-white'
                        : 'bg-transparent text-white/75 border-white/25 hover:border-white hover:text-white'
                    }`}
                  >
                    {feature}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred Subscription Plan */}
          <div>
            <label
              htmlFor="pl-plan"
              className="block text-[13px] text-white/70 mb-1.5"
            >
              Preferred subscription plan
            </label>
            <select
              id="pl-plan"
              value={preferredPlan}
              onChange={(e) => setPreferredPlan(e.target.value as PlanOption)}
              className="w-full bg-black border border-white/25 px-3.5 py-2.5 text-[14px] text-white focus:outline-none focus:border-white transition-colors"
            >
              {PLAN_OPTIONS.map((plan) => (
                <option key={plan} value={plan} className="bg-black text-white">
                  {plan}
                </option>
              ))}
            </select>
          </div>

          {/* Optional Note */}
          <div>
            <label
              htmlFor="pl-notes"
              className="block text-[13px] text-white/70 mb-1.5"
            >
              Additional notes (optional)
            </label>
            <textarea
              id="pl-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything specific you want Scrapbook to automate?"
              className="w-full bg-black border border-white/25 px-3.5 py-2 text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors resize-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-[13px] text-white underline underline-offset-2"
            >
              {error}
            </p>
          )}

          {result && (
            <div
              role="status"
              className="border border-white/30 bg-neutral-950 p-3.5 text-[13px] text-white/85"
            >
              {result.message}
            </div>
          )}

          <div className="pt-1 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center text-white/75 border border-white/25 rounded-full text-[14px] px-4 py-2 hover:border-white hover:text-white transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] px-5 py-2 hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
