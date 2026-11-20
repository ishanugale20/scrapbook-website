import type { PlanOption } from '../lib/supabase';

interface PricingSectionProps {
  onSelectPlan: (plan: PlanOption) => void;
}

interface PricingTier {
  planKey: PlanOption;
  name: string;
  price: string;
  cadence: string;
  summary: string;
  bullets: string[];
  ctaLabel: string;
  featured?: boolean;
}

const PRICING_TIERS: PricingTier[] = [
  {
    planKey: 'Creator Partnership — $0 Upfront',
    name: 'Creator Partnership',
    price: '$0 Upfront',
    cadence: 'Coming Soon',
    summary:
      'For eligible creators with approximately 1,000+ subscribers under a proposed revenue-sharing model.',
    bullets: [
      'For eligible creators (~1,000+ subscribers)',
      'Proposed revenue-sharing model',
      'Percentage and terms to be finalized',
    ],
    ctaLabel: 'Apply for Partnership',
  },
  {
    planKey: 'Standard — $9.99/month',
    name: 'Standard',
    price: '$9.99',
    cadence: '/month · Coming Soon',
    summary:
      'Essential AI clipping, smart reframing, and multilingual captions for solo creators.',
    bullets: [
      'AI clipping',
      'Smart reframing',
      'Captions and translations',
      'Basic motion graphics',
      '1080p export target',
    ],
    ctaLabel: 'Choose Standard',
  },
  {
    planKey: 'Plus — $29.99/month',
    name: 'Plus',
    price: '$29.99',
    cadence: '/month · Coming Soon',
    summary:
      'Full motion suite, batch clipping, brand kits, and 4K export targets for high-volume channels.',
    bullets: [
      'Everything in Standard',
      'Advanced reframing',
      'Premium motion graphics',
      'Advanced translations',
      'Batch clipping',
      'Brand kits',
      '4K export target',
    ],
    ctaLabel: 'Choose Plus',
    featured: true,
  },
];

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  return (
    <section
      id="pricing"
      className="relative z-[1] bg-black text-white border-t border-white/15 px-5 sm:px-8 md:px-10 py-20 sm:py-28"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 sm:mb-16">
          <div className="max-w-2xl">
            <p className="text-[13px] sm:text-[14px] text-white/60 mb-3">
              Planned Membership · Coming Soon
            </p>
            <h2
              className="text-white tracking-tight text-balance"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(30px, 4.5vw, 52px)',
                lineHeight: 1.08,
              }}
            >
              Transparent pricing built for growing channels.
            </h2>
          </div>
          <p className="text-[14px] sm:text-[15px] text-white/55 max-w-sm">
            All plans are currently Coming Soon. No billing or payments are
            active during early access.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          {PRICING_TIERS.map((tier) => (
            <article
              key={tier.name}
              className={`border p-6 sm:p-8 flex flex-col justify-between bg-neutral-950/90 ${
                tier.featured ? 'border-white/55' : 'border-white/15'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <h3
                    className="text-[20px] sm:text-[22px] text-white tracking-tight"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {tier.name}
                  </h3>
                  <span className="text-[12px] text-white/55">Coming Soon</span>
                </div>

                <div className="flex items-baseline gap-2 mb-4 pb-5 border-b border-white/15">
                  <span
                    className="text-[36px] sm:text-[42px] text-white tracking-tight tabular-nums"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {tier.price}
                  </span>
                  <span className="text-[13px] text-white/55">
                    {tier.cadence}
                  </span>
                </div>

                <p className="text-[14px] sm:text-[15px] leading-relaxed text-white/65 mb-6">
                  {tier.summary}
                </p>

                <ul className="space-y-2.5 mb-8">
                  {tier.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-[14px] sm:text-[15px] text-white/85"
                    >
                      <span aria-hidden="true" className="text-white/45">
                        —
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(tier.planKey)}
                className="w-full inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] sm:text-[15px] px-5 py-2.5 whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer"
              >
                {tier.ctaLabel}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
