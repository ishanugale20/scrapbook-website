import { FormEvent, useState } from 'react';
import {
  isSupabaseConfigured,
  submitFeedback,
  type SupabaseResult,
} from '../lib/supabase';

const FEATURE_CATEGORIES = [
  'AI Clip Cutter',
  'Smart Reframing',
  'AI Captions & Translation',
  'Motion Design',
  'AI Video Cleanup',
  'Transcript Search',
  'Browser Editing',
  'Pricing & Creator Partnership',
  'General',
];

export function FeedbackSection() {
  const [rating, setRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [category, setCategory] = useState(FEATURE_CATEGORIES[0]);
  const [feedback, setFeedback] = useState('');
  const [featureSuggestion, setFeatureSuggestion] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SupabaseResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResult(null);

    if (rating < 1 || rating > 5) {
      setValidationError('Please select a 1 to 5 star concept rating.');
      return;
    }
    if (!feedback.trim()) {
      setValidationError('Please write your feedback about Scrapbook.');
      return;
    }

    setValidationError('');
    setSubmitting(true);

    const response = await submitFeedback({
      rating,
      category,
      feedback: feedback.trim(),
      featureSuggestion: featureSuggestion.trim(),
    });

    setSubmitting(false);
    setResult(response);
    if (response.ok) {
      setRating(0);
      setFeedback('');
      setFeatureSuggestion('');
    }
  };

  const displayRating = hoveredRating || rating;
  const supabaseReady = isSupabaseConfigured();

  return (
    <section
      id="feedback"
      className="relative z-[1] bg-black text-white border-t border-white/15 px-5 sm:px-8 md:px-10 py-20 sm:py-28"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5">
          <p className="text-[13px] sm:text-[14px] text-white/60 mb-3">
            Creator Feedback
          </p>
          <h2
            className="text-white tracking-tight text-balance mb-5"
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(32px, 4.5vw, 54px)',
              lineHeight: 1.06,
            }}
          >
            Built With Creators, For Creators.
          </h2>
          <p className="text-[15px] sm:text-[17px] leading-relaxed text-white/65 mb-6">
            Rate the Scrapbook concept, tell us what feels missing from your
            current workflow, and suggest features before our first release.
          </p>
          <p className="text-[13px] text-white/50 border-t border-white/15 pt-4">
            {supabaseReady
              ? 'Supabase connected — feedback entries persist directly.'
              : 'Prepared for Supabase integration — database is not connected yet, so responses are validated locally without storing fake entries.'}
          </p>
        </div>

        <div className="lg:col-span-7 border border-white/15 bg-neutral-950/90 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* 1-5 Star Concept Rating */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2.5">
                <span className="text-[13px] text-white/70">
                  1–5 star concept rating
                </span>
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
                      aria-pressed={rating === star}
                      className="p-1.5 border border-white/20 hover:border-white transition-colors cursor-pointer bg-black"
                    >
                      <svg
                        width="22"
                        height="22"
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

            {/* Feature Category */}
            <div>
              <label
                htmlFor="fb-category"
                className="block text-[13px] text-white/70 mb-1.5"
              >
                Feature category
              </label>
              <select
                id="fb-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-black border border-white/25 px-3.5 py-2.5 text-[15px] text-white focus:outline-none focus:border-white transition-colors"
              >
                {FEATURE_CATEGORIES.map((item) => (
                  <option key={item} value={item} className="bg-black text-white">
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Feedback Text */}
            <div>
              <label
                htmlFor="fb-text"
                className="block text-[13px] text-white/70 mb-1.5"
              >
                Feedback about Scrapbook
              </label>
              <textarea
                id="fb-text"
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="What stands out, and what would make Scrapbook indispensable for your channel?"
                className="w-full bg-black border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors resize-none"
              />
            </div>

            {/* Suggest New Features */}
            <div>
              <label
                htmlFor="fb-suggest"
                className="block text-[13px] text-white/70 mb-1.5"
              >
                Suggest new features (optional)
              </label>
              <input
                id="fb-suggest"
                type="text"
                value={featureSuggestion}
                onChange={(e) => setFeatureSuggestion(e.target.value)}
                placeholder="Example: Auto chapter markers for YouTube descriptions"
                className="w-full bg-black border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors"
              />
            </div>

            {validationError && (
              <p
                role="alert"
                className="text-[13px] text-white underline underline-offset-2"
              >
                {validationError}
              </p>
            )}

            {result && (
              <div
                role="status"
                className="border border-white/30 bg-black p-4 text-[14px] text-white/85"
              >
                {result.message}
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] sm:text-[15px] px-6 py-2.5 whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Checking...' : 'Submit Feedback'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
