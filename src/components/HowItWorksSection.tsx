interface HowItWorksSectionProps {
  onJumpToEarlyAccess: () => void;
}

const WORKFLOW_STEPS = [
  {
    number: '01.',
    title: 'Drop your long recording',
    detail:
      'Upload streams, podcasts, interviews, or raw YouTube sessions. Scrapbook maps audio peaks, pauses, and spoken topics in one pass.',
  },
  {
    number: '02.',
    title: 'Surface highlights & reframe',
    detail:
      'AI Clip Cutter flags high-retention moments, reframes subjects across 9:16, 16:9, 1:1, or 4:5, and generates multilingual captions.',
  },
  {
    number: '03.',
    title: 'Refine in browser & publish',
    detail:
      'Strip silences and filler words, layer clean monochrome motion typography, and target crisp 1080p or 4K exports without heavy desktop timelines.',
  },
];

export function HowItWorksSection({
  onJumpToEarlyAccess,
}: HowItWorksSectionProps) {
  return (
    <section
      id="how-it-works"
      className="relative z-[1] bg-black text-white border-t border-white/15 px-5 sm:px-8 md:px-10 py-20 sm:py-28"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mb-16 sm:mb-20">
          <div className="lg:col-span-7">
            <p className="text-[13px] sm:text-[14px] text-white/60 mb-4 tracking-wide">
              Scrapbook · AI Video Clipping Platform
            </p>
            <h2
              className="text-white tracking-tight text-balance"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(34px, 5vw, 60px)',
                lineHeight: 1.06,
              }}
            >
              Stop Editing. Start Creating.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pt-8">
            <p className="text-[16px] sm:text-[18px] leading-relaxed text-white/70 mb-7">
              Scrapbook is an upcoming AI-powered video clipping platform built
              for small YouTubers, streamers, podcasters, and independent
              creators—turning long, unedited recordings into sharp, ready-to-share
              short videos.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onJumpToEarlyAccess}
                className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] sm:text-[15px] px-5 py-2 whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer"
              >
                Request Early Access
              </button>
              <a
                href="#features"
                className="inline-flex items-center justify-center text-white bg-transparent border border-white/40 rounded-full text-[14px] sm:text-[15px] px-5 py-2 whitespace-nowrap hover:border-white hover:bg-white hover:text-black transition-colors duration-200"
              >
                Explore Previews
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-white/15">
          {WORKFLOW_STEPS.map((step, index) => (
            <div
              key={step.number}
              className={`py-8 sm:py-10 ${
                index < WORKFLOW_STEPS.length - 1
                  ? 'border-b md:border-b-0 md:border-r border-white/15 md:pr-8'
                  : ''
              } ${index > 0 ? 'md:pl-8' : ''}`}
            >
              <p className="text-[14px] text-white/50 tabular-nums mb-4">
                {step.number}
              </p>
              <h3
                className="text-[20px] sm:text-[22px] text-white tracking-tight mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {step.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-white/65">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
