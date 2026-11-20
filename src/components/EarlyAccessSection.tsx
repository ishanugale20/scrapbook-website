import { FormEvent, useEffect, useState } from 'react';
import {
  isSupabaseConfigured,
  submitEarlyAccess,
  type PlanOption,
  type SupabaseResult,
} from '../lib/supabase';

interface EarlyAccessSectionProps {
  selectedPlan: PlanOption;
  onSelectPlan: (plan: PlanOption) => void;
}

const PLATFORMS = [
  'YouTube',
  'Twitch / Kick',
  'Podcast',
  'Instagram Reels',
  'TikTok',
  'Other',
];

const FEATURE_OPTIONS = [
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

export function EarlyAccessSection({
  selectedPlan,
  onSelectPlan,
}: EarlyAccessSectionProps) {
  const [creatorName, setCreatorName] = useState('');
  const [email, setEmail] = useState('');
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [preferredFeatures, setPreferredFeatures] = useState<string[]>([
    'AI Clip Cutter',
    'AI Captions & Translation',
  ]);
  const [editingChallenge, setEditingChallenge] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SupabaseResult | null>(null);

  useEffect(() => {
    setResult(null);
  }, [selectedPlan]);

  const toggleFeature = (feature: string) => {
    setPreferredFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((item) => item !== feature)
        : [...prev, feature]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResult(null);

    if (!creatorName.trim()) {
      setValidationError('Please enter your creator name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationError('Please enter a valid email address.');
      return;
    }
    if (preferredFeatures.length === 0) {
      setValidationError('Select at least one preferred feature.');
      return;
    }
    if (!editingChallenge.trim()) {
      setValidationError('Please share your biggest editing challenge.');
      return;
    }

    setValidationError('');
    setSubmitting(true);

    const response = await submitEarlyAccess({
      creatorName: creatorName.trim(),
      email: email.trim(),
      platform,
      preferredFeatures,
      preferredPlan: selectedPlan,
      editingChallenge: editingChallenge.trim(),
    });

    setSubmitting(false);
    setResult(response);
    if (response.ok) {
      setCreatorName('');
      setEmail('');
      setEditingChallenge('');
    }
  };

  const supabaseReady = isSupabaseConfigured();

  return (
    <section
      id="early-access"
      className="relative z-[1] bg-black text-white border-t border-white/15 px-5 sm:px-8 md:px-10 py-20 sm:py-28"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5">
          <p className="text-[13px] sm:text-[14px] text-white/60 mb-3">
            Early Access · Creator Waitlist
          </p>
          <h2
            className="text-white tracking-tight text-balance mb-5"
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(32px, 4.5vw, 54px)',
              lineHeight: 1.06,
            }}
          >
            You&apos;re early. That&apos;s a good thing.
          </h2>
          <p className="text-[15px] sm:text-[17px] leading-relaxed text-white/65 mb-6">
            Tell us what you create, which workflows save you the most hours,
            and the editing bottlenecks slowing down your channel.
          </p>
          <p className="text-[13px] text-white/50 border-t border-white/15 pt-4">
            {supabaseReady
              ? 'Supabase connection detected — submissions store directly to your configured project.'
              : 'Prepared for Supabase integration — database is not connected yet, so form entries are validated locally without pretending to save.'}
          </p>
        </div>

        <div className="lg:col-span-7 border border-white/15 bg-neutral-950/90 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ea-name"
                  className="block text-[13px] text-white/70 mb-1.5"
                >
                  Creator name
                </label>
                <input
                  id="ea-name"
                  type="text"
                  value={creatorName}
                  onChange={(e) => setCreatorName(e.target.value)}
                  placeholder="Your name or channel"
                  className="w-full bg-black border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="ea-email"
                  className="block text-[13px] text-white/70 mb-1.5"
                >
                  Email
                </label>
                <input
                  id="ea-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="creator@channel.com"
                  className="w-full bg-black border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ea-platform"
                  className="block text-[13px] text-white/70 mb-1.5"
                >
                  Creator platform
                </label>
                <select
                  id="ea-platform"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full bg-black border border-white/25 px-3.5 py-2.5 text-[15px] text-white focus:outline-none focus:border-white transition-colors"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p} className="bg-black text-white">
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ea-plan"
                  className="block text-[13px] text-white/70 mb-1.5"
                >
                  Preferred subscription plan
                </label>
                <select
                  id="ea-plan"
                  value={selectedPlan}
                  onChange={(e) => onSelectPlan(e.target.value as PlanOption)}
                  className="w-full bg-black border border-white/25 px-3.5 py-2.5 text-[15px] text-white focus:outline-none focus:border-white transition-colors"
                >
                  {PLAN_OPTIONS.map((plan) => (
                    <option key={plan} value={plan} className="bg-black text-white">
                      {plan}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-[13px] text-white/70 mb-2">
                Preferred features
              </span>
              <div className="flex flex-wrap gap-2">
                {FEATURE_OPTIONS.map((feature) => {
                  const selected = preferredFeatures.includes(feature);
                  return (
                    <button
                      key={feature}
                      type="button"
                      onClick={() => toggleFeature(feature)}
                      aria-pressed={selected}
                      className={`rounded-full text-[13px] px-4 py-1.5 border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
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

            <div>
              <label
                htmlFor="ea-challenge"
                className="block text-[13px] text-white/70 mb-1.5"
              >
                Biggest editing challenge
              </label>
              <textarea
                id="ea-challenge"
                rows={3}
                value={editingChallenge}
                onChange={(e) => setEditingChallenge(e.target.value)}
                placeholder="Example: Finding good moments inside 2-hour streams and adding regional captions quickly."
                className="w-full bg-black border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors resize-none"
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

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <span className="text-[12px] text-white/45">
                Coming Soon · No spam, no fake waitlist numbers.
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] sm:text-[15px] px-6 py-2.5 whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Checking...' : 'Join Early Access'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
