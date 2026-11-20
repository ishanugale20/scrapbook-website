import { useState } from 'react';

type AspectRatio = '9:16' | '16:9' | '1:1' | '4:5';
type CaptionStyle = 'Minimal' | 'Bold Cut' | 'Kinetic Line';
type MotionEffect =
  | 'Animated text'
  | 'Zoom effects'
  | 'Transitions'
  | 'Motion graphics'
  | 'Dynamic subtitles';

interface ClipSuggestion {
  id: string;
  label: string;
  range: string;
  leftPct: number;
  widthPct: number;
  hook: string;
}

const CLIP_SUGGESTIONS: ClipSuggestion[] = [
  {
    id: 'clip-1',
    label: 'Hook 01',
    range: '04:12 – 04:58',
    leftPct: 10,
    widthPct: 18,
    hook: 'Why most solo creators burn out before upload ten',
  },
  {
    id: 'clip-2',
    label: 'Hook 02',
    range: '18:40 – 19:15',
    leftPct: 41,
    widthPct: 16,
    hook: 'The two-light desk setup that changed stream retention',
  },
  {
    id: 'clip-3',
    label: 'Hook 03',
    range: '34:05 – 34:52',
    leftPct: 68,
    widthPct: 21,
    hook: 'Turning a three-hour podcast into twelve tight shorts',
  },
];

const ASPECT_RATIO_CONFIG: Record<
  AspectRatio,
  { widthClass: string; heightClass: string; note: string }
> = {
  '9:16': {
    widthClass: 'w-[104px]',
    heightClass: 'h-[184px]',
    note: 'Vertical Shorts, Reels & TikTok subject lock',
  },
  '16:9': {
    widthClass: 'w-[216px]',
    heightClass: 'h-[122px]',
    note: 'Widescreen YouTube & landscape stream framing',
  },
  '1:1': {
    widthClass: 'w-[148px]',
    heightClass: 'h-[148px]',
    note: 'Square social feed & podcast audiogram frame',
  },
  '4:5': {
    widthClass: 'w-[132px]',
    heightClass: 'h-[165px]',
    note: 'Portrait feed frame maximizing vertical screen area',
  },
};

const LANGUAGE_PREVIEWS: Array<{
  language: string;
  line: string;
}> = [
  { language: 'English', line: 'Stop editing for six hours. Ship the moment.' },
  { language: 'Hindi', line: 'छह घंटे की एडिटिंग छोड़ें, सीधे क्लिप तैयार करें।' },
  { language: 'Kannada', line: 'ಆರು ಗಂಟೆಗಳ ಎಡಿಟಿಂಗ್ ನಿಲ್ಲಿಸಿ, ತಕ್ಷಣ ಕ್ಲಿಪ್ ಹಂಚಿಕೊಳ್ಳಿ.' },
  { language: 'Tamil', line: 'மணிநேர எடிட்டிங்கை நிறுத்துங்கள், உடனே உருவாக்குங்கள்.' },
  { language: 'Telugu', line: 'గంటల తరబడి ఎడిటింగ్ ఆపి, వెంటనే క్రియేట్ చేయండి.' },
  { language: 'Malayalam', line: 'മണിക്കൂറുകൾ എഡിറ്റ് ചെയ്യാതെ നിമിഷങ്ങൾ പങ്കിടൂ.' },
  { language: 'Marathi', line: 'तासन्तास एडिटिंग थांबवा, थेट क्लिप तयार करा.' },
  { language: 'Bengali', line: 'ঘণ্টার পর ঘণ্টা এডিটিং নয়, সরাসরি তৈরি করুন।' },
  { language: 'Gujarati', line: 'કલાકોનું એડિટિંગ બંધ કરો, તરત જ શેર કરો.' },
  { language: 'Punjabi', line: 'ਘੰਟਿਆਂ ਦੀ ਐਡੀਟਿੰਗ ਛੱਡੋ, ਤੁਰੰਤ ਕਲਿੱਪ ਬਣਾਓ।' },
  { language: 'Other languages', line: 'Planned expansion across regional & global scripts.' },
];

const MOTION_PREVIEWS: Record<
  MotionEffect,
  { headline: string; caption: string; badge: string }
> = {
  'Animated text': {
    headline: 'WORD-BY-WORD REVEAL',
    caption: 'Timed typographic entrances matched to vocal cadence.',
    badge: 'Slide & fade keyframes',
  },
  'Zoom effects': {
    headline: 'DYNAMIC PUNCH-IN',
    caption: 'Subtle 1.08x optical emphasis on key punchlines.',
    badge: 'Smooth ease-out scale',
  },
  Transitions: {
    headline: 'CLEAN CUT WIPE',
    caption: 'Monochrome directional wipes bridging multi-cam angles.',
    badge: '160ms frame dissolve',
  },
  'Motion graphics': {
    headline: 'LOWER-THIRD CALLOUT',
    caption: 'Minimal hairline title plates & speaker chapter markers.',
    badge: 'Vector overlay preset',
  },
  'Dynamic subtitles': {
    headline: 'ACTIVE WORD FOCUS',
    caption: 'High-contrast word highlighting synced to spoken rhythm.',
    badge: 'Auto beat alignment',
  },
};

const TRANSCRIPT_LINES = [
  {
    time: '04:18',
    speaker: 'Host',
    text: 'Once we fixed our camera framing and cut dead air, watch time doubled.',
  },
  {
    time: '12:04',
    speaker: 'Guest',
    text: 'A fast creator workflow matters way more than buying another lens.',
  },
  {
    time: '19:42',
    speaker: 'Host',
    text: 'Before launch week, we clipped forty short highlights from one stream.',
  },
  {
    time: '27:15',
    speaker: 'Guest',
    text: 'Multilingual captions let regional viewers catch every joke cleanly.',
  },
];

const WAVEFORM_BARS = [
  32, 64, 82, 22, 14, 12, 74, 92, 58, 18, 14, 88, 70, 44, 12, 16, 86, 94, 62,
  20, 76, 52, 14, 12, 84, 66, 38, 90,
];

const SILENCE_INDICES = new Set([4, 5, 10, 14, 15, 22, 23]);
const FILLER_INDICES = new Set([3, 9, 19]);

export function FeaturesSection() {
  // 1. AI Clip Cutter
  const [selectedClipId, setSelectedClipId] = useState(CLIP_SUGGESTIONS[0].id);

  // 2. Smart Reframing
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');

  // 3. AI Captions & Translation
  const [selectedLang, setSelectedLang] = useState(LANGUAGE_PREVIEWS[0].language);
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>('Minimal');

  // 4. Motion Design
  const [motionEffect, setMotionEffect] =
    useState<MotionEffect>('Animated text');

  // 5. AI Video Cleanup
  const [removeSilence, setRemoveSilence] = useState(true);
  const [reduceNoise, setReduceNoise] = useState(true);
  const [detectFillers, setDetectFillers] = useState(true);

  // 6. Transcript Search
  const [searchQuery, setSearchQuery] = useState('camera');

  // 7. Browser Editing mockup state
  const [mockPlayhead, setMockPlayhead] = useState(38);
  const [mockShowCaptions, setMockShowCaptions] = useState(true);
  const [mockShowEffects, setMockShowEffects] = useState(true);

  const activeClip =
    CLIP_SUGGESTIONS.find((c) => c.id === selectedClipId) ??
    CLIP_SUGGESTIONS[0];

  const activeLangObj =
    LANGUAGE_PREVIEWS.find((l) => l.language === selectedLang) ??
    LANGUAGE_PREVIEWS[0];

  const filteredTranscript = TRANSCRIPT_LINES.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.text.toLowerCase().includes(q) ||
      item.speaker.toLowerCase().includes(q) ||
      item.time.includes(q)
    );
  });

  const activeRatioMeta = ASPECT_RATIO_CONFIG[aspectRatio];
  const activeMotion = MOTION_PREVIEWS[motionEffect];

  return (
    <section
      id="features"
      className="relative z-[1] bg-black text-white border-t border-white/15 px-5 sm:px-8 md:px-10 py-20 sm:py-28"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 sm:mb-18">
          <div className="max-w-2xl">
            <p className="text-[13px] sm:text-[14px] text-white/60 mb-3">
              Product Previews · Planned Capabilities
            </p>
            <h2
              className="text-white tracking-tight text-balance"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(30px, 4.5vw, 52px)',
                lineHeight: 1.08,
              }}
            >
              Seven AI workflows built for independent creators.
            </h2>
          </div>
          <p className="text-[14px] sm:text-[15px] text-white/55 max-w-sm">
            Interactive monochrome product previews illustrating how Scrapbook
            will turn long recordings into short-form cuts.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* 1. AI Clip Cutter */}
          <article className="border border-white/15 bg-neutral-950/90 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-[13px] text-white/50 tabular-nums">
                  01 · AI Clip Cutter
                </span>
                <span className="text-[12px] text-white/45">
                  Highlight Discovery Preview
                </span>
              </div>
              <h3
                className="text-[22px] sm:text-[26px] text-white tracking-tight mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Automatically discover highlights from long videos.
              </h3>
              <p className="text-[15px] text-white/65 mb-6">
                Inspect an animated long-form timeline where Scrapbook isolates
                high-energy hooks and suggested clip boundaries.
              </p>
            </div>

            <div className="border border-white/15 bg-black p-4 sm:p-5">
              {/* Timeline ruler */}
              <div className="flex justify-between text-[11px] text-white/40 tabular-nums mb-2">
                <span>00:00</span>
                <span>15:00</span>
                <span>30:00</span>
                <span>45:00</span>
              </div>

              {/* Animated Timeline Bar */}
              <div className="relative h-14 border border-white/15 bg-neutral-950 overflow-hidden mb-4">
                {/* Subtle animated scanline sweep */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none"
                  style={{ animation: 'scanline 3.4s linear infinite' }}
                />

                {/* Background waveform ticks */}
                <div className="absolute inset-0 flex items-end gap-[3px] px-2 pb-1.5 opacity-35">
                  {WAVEFORM_BARS.map((height, idx) => (
                    <span
                      key={idx}
                      className="flex-1 bg-white/50"
                      style={{ height: `${Math.max(18, height * 0.55)}%` }}
                    />
                  ))}
                </div>

                {/* Suggested clip blocks */}
                {CLIP_SUGGESTIONS.map((clip) => {
                  const isActive = clip.id === activeClip.id;
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => setSelectedClipId(clip.id)}
                      aria-label={`Select ${clip.label} (${clip.range})`}
                      style={{
                        left: `${clip.leftPct}%`,
                        width: `${clip.widthPct}%`,
                      }}
                      className={`absolute top-2 bottom-2 border transition-colors duration-200 cursor-pointer flex items-center justify-center text-[11px] tabular-nums ${
                        isActive
                          ? 'bg-white text-black border-white'
                          : 'bg-white/10 text-white/80 border-white/40 hover:bg-white/25'
                      }`}
                    >
                      {clip.label}
                    </button>
                  );
                })}
              </div>

              {/* Clip selector & preview output */}
              <div className="flex flex-wrap gap-2 mb-3">
                {CLIP_SUGGESTIONS.map((clip) => {
                  const isActive = clip.id === activeClip.id;
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => setSelectedClipId(clip.id)}
                      className={`rounded-full text-[12px] sm:text-[13px] px-3.5 py-1 border transition-colors duration-200 cursor-pointer tabular-nums whitespace-nowrap ${
                        isActive
                          ? 'bg-white text-black border-white'
                          : 'bg-transparent text-white/75 border-white/25 hover:border-white hover:text-white'
                      }`}
                    >
                      {clip.range}
                    </button>
                  );
                })}
              </div>
              <p className="text-[13px] text-white/80 border-t border-white/10 pt-3">
                Suggested moment: &ldquo;{activeClip.hook}&rdquo;
              </p>
            </div>
          </article>

          {/* 2. Smart Reframing */}
          <article className="border border-white/15 bg-neutral-950/90 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-[13px] text-white/50 tabular-nums">
                  02 · Smart Reframing
                </span>
                <span className="text-[12px] text-white/45 tabular-nums">
                  Active: {aspectRatio}
                </span>
              </div>
              <h3
                className="text-[22px] sm:text-[26px] text-white tracking-tight mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Instant crop framing across 9:16, 16:9, 1:1, and 4:5.
              </h3>
              <p className="text-[15px] text-white/65 mb-6">
                Switch aspect ratios to preview how active speaker tracking
                re-centers subjects for every feed.
              </p>
            </div>

            <div className="border border-white/15 bg-black p-4 sm:p-5">
              <div className="flex flex-wrap gap-2 mb-5">
                {(['9:16', '16:9', '1:1', '4:5'] as AspectRatio[]).map(
                  (ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      className={`rounded-full text-[13px] px-4 py-1 border transition-colors duration-200 cursor-pointer tabular-nums whitespace-nowrap ${
                        aspectRatio === ratio
                          ? 'bg-white text-black border-white'
                          : 'bg-transparent text-white/75 border-white/25 hover:border-white hover:text-white'
                      }`}
                    >
                      {ratio}
                    </button>
                  )
                )}
              </div>

              <div className="h-[206px] flex items-center justify-center border border-white/10 bg-neutral-950">
                <div
                  className={`${activeRatioMeta.widthClass} ${activeRatioMeta.heightClass} border border-white bg-black relative flex flex-col items-center justify-center transition-all duration-300`}
                >
                  {/* Minimal monochrome subject reticle */}
                  <div className="w-8 h-8 rounded-full border border-white/70 mb-1.5" />
                  <div className="w-12 h-5 rounded-t-full border-t border-l border-r border-white/50" />
                  <span className="absolute top-2 left-2 text-[10px] text-white/60 tabular-nums">
                    {aspectRatio}
                  </span>
                </div>
              </div>
              <p className="text-[13px] text-white/65 mt-3">
                {activeRatioMeta.note}
              </p>
            </div>
          </article>

          {/* 3. AI Captions & Translation */}
          <article className="border border-white/15 bg-neutral-950/90 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-[13px] text-white/50 tabular-nums">
                  03 · AI Captions &amp; Translation
                </span>
                <span className="text-[12px] text-white/45">
                  Planned Multilingual Support
                </span>
              </div>
              <h3
                className="text-[22px] sm:text-[26px] text-white tracking-tight mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Regional &amp; global captions built for Indian and global
                creators.
              </h3>
              <p className="text-[15px] text-white/65 mb-5">
                Planned support for Hindi, Kannada, Tamil, Telugu, Malayalam,
                Marathi, Bengali, Gujarati, Punjabi, English, and other
                languages.
              </p>
            </div>

            <div className="border border-white/15 bg-black p-4 sm:p-5">
              <div className="flex flex-wrap gap-1.5 mb-4">
                {LANGUAGE_PREVIEWS.map((item) => {
                  const active = item.language === selectedLang;
                  return (
                    <button
                      key={item.language}
                      type="button"
                      onClick={() => setSelectedLang(item.language)}
                      className={`rounded-full text-[12px] px-3 py-1 border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-black border-white'
                          : 'bg-transparent text-white/70 border-white/20 hover:border-white hover:text-white'
                      }`}
                    >
                      {item.language}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 mb-4">
                <span className="text-[12px] text-white/45 mr-1">
                  Caption style:
                </span>
                {(['Minimal', 'Bold Cut', 'Kinetic Line'] as CaptionStyle[]).map(
                  (styleName) => (
                    <button
                      key={styleName}
                      type="button"
                      onClick={() => setCaptionStyle(styleName)}
                      className={`rounded-full text-[12px] px-3 py-0.5 border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        captionStyle === styleName
                          ? 'bg-white text-black border-white'
                          : 'bg-transparent text-white/70 border-white/25 hover:text-white'
                      }`}
                    >
                      {styleName}
                    </button>
                  )
                )}
              </div>

              <div className="min-h-[82px] border border-white/10 bg-neutral-950 px-4 py-5 flex items-center justify-center text-center">
                <p
                  className={
                    captionStyle === 'Bold Cut'
                      ? 'text-[17px] sm:text-[19px] bg-white text-black px-3 py-1 tracking-tight'
                      : captionStyle === 'Kinetic Line'
                      ? 'text-[17px] sm:text-[19px] text-white underline underline-offset-4'
                      : 'text-[16px] sm:text-[18px] text-white/90'
                  }
                >
                  {activeLangObj.line}
                </p>
              </div>
            </div>
          </article>

          {/* 4. Motion Design */}
          <article className="border border-white/15 bg-neutral-950/90 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-[13px] text-white/50 tabular-nums">
                  04 · Motion Design
                </span>
                <span className="text-[12px] text-white/45">
                  Monochrome Kinetics
                </span>
              </div>
              <h3
                className="text-[22px] sm:text-[26px] text-white tracking-tight mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Animated text, zoom effects, transitions, and dynamic subtitles.
              </h3>
              <p className="text-[15px] text-white/65 mb-5">
                Preview studio-grade motion graphics and rhythmic subtitle
                presets designed without cluttered templates.
              </p>
            </div>

            <div className="border border-white/15 bg-black p-4 sm:p-5">
              <div className="flex flex-wrap gap-1.5 mb-4">
                {(
                  [
                    'Animated text',
                    'Zoom effects',
                    'Transitions',
                    'Motion graphics',
                    'Dynamic subtitles',
                  ] as MotionEffect[]
                ).map((effect) => (
                  <button
                    key={effect}
                    type="button"
                    onClick={() => setMotionEffect(effect)}
                    className={`rounded-full text-[12px] px-3 py-1 border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                      motionEffect === effect
                        ? 'bg-white text-black border-white'
                        : 'bg-transparent text-white/70 border-white/25 hover:border-white hover:text-white'
                    }`}
                  >
                    {effect}
                  </button>
                ))}
              </div>

              <div className="h-[154px] border border-white/10 bg-neutral-950 px-5 flex flex-col items-center justify-center text-center overflow-hidden relative">
                <div
                  key={motionEffect}
                  style={{
                    animation:
                      motionEffect === 'Zoom effects'
                        ? 'kineticZoom 2.8s ease-in-out infinite'
                        : motionEffect === 'Animated text' ||
                          motionEffect === 'Dynamic subtitles'
                        ? 'kineticSlide 2.6s ease-in-out infinite'
                        : undefined,
                  }}
                >
                  <p
                    className="text-[20px] sm:text-[24px] tracking-tight text-white mb-1.5"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {activeMotion.headline}
                  </p>
                  <p className="text-[13px] text-white/65 max-w-xs mx-auto">
                    {activeMotion.caption}
                  </p>
                </div>
                <span className="mt-3 text-[11px] text-white/45 border-t border-white/10 pt-2">
                  Preset: {activeMotion.badge}
                </span>
              </div>
            </div>
          </article>

          {/* 5. AI Video Cleanup */}
          <article className="border border-white/15 bg-neutral-950/90 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-[13px] text-white/50 tabular-nums">
                  05 · AI Video Cleanup
                </span>
                <span className="text-[12px] text-white/45">
                  Audio &amp; Pacing Pass
                </span>
              </div>
              <h3
                className="text-[22px] sm:text-[26px] text-white tracking-tight mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Silence removal, noise reduction, and filler-word detection.
              </h3>
              <p className="text-[15px] text-white/65 mb-5">
                Toggle cleanup passes below to inspect how dead air, room hum,
                and verbal fillers collapse out of your audio strip.
              </p>
            </div>

            <div className="border border-white/15 bg-black p-4 sm:p-5">
              <div className="flex flex-wrap gap-2 mb-5">
                <button
                  type="button"
                  onClick={() => setRemoveSilence((v) => !v)}
                  className={`rounded-full text-[12px] sm:text-[13px] px-3.5 py-1 border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    removeSilence
                      ? 'bg-white text-black border-white'
                      : 'bg-transparent text-white/70 border-white/25 hover:border-white'
                  }`}
                >
                  Silence removal: {removeSilence ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => setReduceNoise((v) => !v)}
                  className={`rounded-full text-[12px] sm:text-[13px] px-3.5 py-1 border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    reduceNoise
                      ? 'bg-white text-black border-white'
                      : 'bg-transparent text-white/70 border-white/25 hover:border-white'
                  }`}
                >
                  Background noise reduction: {reduceNoise ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => setDetectFillers((v) => !v)}
                  className={`rounded-full text-[12px] sm:text-[13px] px-3.5 py-1 border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    detectFillers
                      ? 'bg-white text-black border-white'
                      : 'bg-transparent text-white/70 border-white/25 hover:border-white'
                  }`}
                >
                  Filler-word detection: {detectFillers ? 'On' : 'Off'}
                </button>
              </div>

              <div className="h-20 border border-white/10 bg-neutral-950 px-3 flex items-center gap-1">
                {WAVEFORM_BARS.map((height, idx) => {
                  const isSilence = SILENCE_INDICES.has(idx);
                  const isFiller = FILLER_INDICES.has(idx);
                  const collapsed =
                    (isSilence && removeSilence) ||
                    (isFiller && detectFillers);

                  return (
                    <span
                      key={idx}
                      title={
                        isSilence
                          ? 'Detected silence'
                          : isFiller
                          ? 'Detected filler ("um" / "uh")'
                          : 'Spoken audio'
                      }
                      className={`flex-1 transition-all duration-300 ${
                        collapsed
                          ? 'opacity-15 scale-y-[0.15] bg-white/40'
                          : isFiller
                          ? 'bg-white/50'
                          : reduceNoise
                          ? 'bg-white'
                          : 'bg-white/70'
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  );
                })}
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-[12px] text-white/55 mt-3">
                <span>
                  {removeSilence
                    ? 'Silent gaps trimmed'
                    : 'Silent gaps preserved'}
                </span>
                <span>
                  {detectFillers
                    ? 'Fillers flagged ("um", "uh", "like")'
                    : 'Fillers unflagged'}
                </span>
              </div>
            </div>
          </article>

          {/* 6. Transcript Search */}
          <article className="border border-white/15 bg-neutral-950/90 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-[13px] text-white/50 tabular-nums">
                  06 · Transcript Search
                </span>
                <span className="text-[12px] text-white/45">
                  Keyword Jump Preview
                </span>
              </div>
              <h3
                className="text-[22px] sm:text-[26px] text-white tracking-tight mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Search long recordings using spoken keywords.
              </h3>
              <p className="text-[15px] text-white/65 mb-5">
                Type or select a keyword to locate exact moments across hours of
                dialogue without scrubbing manually.
              </p>
            </div>

            <div className="border border-white/15 bg-black p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row gap-2 mb-3">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search sample transcript"
                  placeholder="Search spoken keywords (e.g. camera, workflow, launch)"
                  className="flex-1 bg-neutral-950 border border-white/25 px-3.5 py-2 text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors"
                />
                <div className="flex items-center gap-1.5">
                  {['camera', 'workflow', 'launch', ''].map((kw) => (
                    <button
                      key={kw || 'all'}
                      type="button"
                      onClick={() => setSearchQuery(kw)}
                      className={`rounded-full text-[12px] px-3 py-1 border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        searchQuery.toLowerCase() === kw
                          ? 'bg-white text-black border-white'
                          : 'bg-transparent text-white/70 border-white/25 hover:border-white'
                      }`}
                    >
                      {kw || 'All'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-white/10 border-t border-white/10 max-h-[152px] overflow-y-auto">
                {filteredTranscript.length > 0 ? (
                  filteredTranscript.map((line) => (
                    <div
                      key={line.time}
                      className="py-2.5 flex items-baseline gap-3 text-[13px]"
                    >
                      <span className="text-white/50 tabular-nums shrink-0">
                        {line.time}
                      </span>
                      <span className="text-white/85">{line.text}</span>
                    </div>
                  ))
                ) : (
                  <p className="py-5 text-[13px] text-white/50 text-center">
                    No matching phrases in preview transcript. Try &ldquo;camera&rdquo;
                    or &ldquo;launch&rdquo;.
                  </p>
                )}
              </div>
            </div>
          </article>

          {/* 7. Browser Editing (Full Width Mockup) */}
          <article className="lg:col-span-2 border border-white/15 bg-neutral-950/90 p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-[13px] text-white/50 tabular-nums">
                    07 · Browser Editing
                  </span>
                  <span className="text-[12px] text-white/45">
                    Interface Concept Mockup
                  </span>
                </div>
                <h3
                  className="text-[22px] sm:text-[28px] text-white tracking-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  A focused browser workspace with timeline, captions, and
                  effects.
                </h3>
              </div>
              <p className="text-[13px] text-white/50">
                Visual preview only — not a live video editor.
              </p>
            </div>

            <div className="border border-white/20 bg-black">
              {/* Top mockup toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/15 text-[12px] text-white/65">
                <div className="flex items-center gap-4">
                  <span className="text-white">episode_14_raw.mp4</span>
                  <span className="tabular-nums text-white/45">
                    Target: 9:16 · 1080p
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMockShowCaptions((v) => !v)}
                    className={`rounded-full px-3 py-0.5 border text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
                      mockShowCaptions
                        ? 'bg-white text-black border-white'
                        : 'border-white/25 text-white/70'
                    }`}
                  >
                    Captions: {mockShowCaptions ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMockShowEffects((v) => !v)}
                    className={`rounded-full px-3 py-0.5 border text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
                      mockShowEffects
                        ? 'bg-white text-black border-white'
                        : 'border-white/25 text-white/70'
                    }`}
                  >
                    Motion FX: {mockShowEffects ? 'Active' : 'Off'}
                  </button>
                </div>
              </div>

              {/* Workspace grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 border-b border-white/15">
                {/* Left: Transcript & Effect Inspector */}
                <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-white/15 p-4 space-y-3">
                  <p className="text-[12px] text-white/50">Clip Inspector</p>
                  <div className="border border-white/10 p-3 text-[13px] text-white/80">
                    &ldquo;You don&apos;t need a bigger team to publish
                    consistently—you need faster rough cuts.&rdquo;
                  </div>
                  <div className="flex items-center justify-between text-[12px] text-white/60 border-t border-white/10 pt-3">
                    <span>Playhead</span>
                    <span className="tabular-nums text-white">
                      00:{String(Math.round(mockPlayhead * 0.45)).padStart(2, '0')}
                      / 00:45
                    </span>
                  </div>
                </div>

                {/* Center: Video Monitor Mockup */}
                <div className="md:col-span-8 p-6 flex items-center justify-center bg-neutral-950/60">
                  <div className="w-[156px] h-[230px] border border-white/40 bg-black relative flex flex-col items-center justify-center p-3">
                    <div
                      className={`w-10 h-10 rounded-full border border-white/70 mb-2 transition-transform duration-300 ${
                        mockShowEffects ? 'scale-105' : 'scale-100'
                      }`}
                    />
                    <div className="w-16 h-6 rounded-t-full border-t border-l border-r border-white/45" />

                    {mockShowEffects && (
                      <span className="absolute top-2.5 right-2.5 text-[10px] text-white/60 border border-white/25 px-1.5 py-0.5">
                        1.08x Zoom
                      </span>
                    )}

                    {mockShowCaptions && (
                      <div className="mt-5 bg-white text-black px-2.5 py-1 text-[11px] text-center leading-tight">
                        Faster rough cuts.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Multi-Track Timeline */}
              <div className="p-4 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-white/45">
                  <span>Click or drag scrubber to preview timeline position</span>
                  <span className="tabular-nums">{mockPlayhead}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={mockPlayhead}
                  onChange={(e) => setMockPlayhead(Number(e.target.value))}
                  aria-label="Mock timeline playhead"
                  className="w-full accent-white cursor-pointer"
                />

                <div className="space-y-1.5 text-[11px] text-white/60">
                  <div className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-3 sm:col-span-2 text-white/45">
                      Video
                    </span>
                    <div className="col-span-9 sm:col-span-10 h-6 border border-white/20 bg-white/10 relative">
                      <span
                        className="absolute top-0 bottom-0 w-[2px] bg-white"
                        style={{ left: `${mockPlayhead}%` }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-3 sm:col-span-2 text-white/45">
                      Captions
                    </span>
                    <div className="col-span-9 sm:col-span-10 h-5 flex gap-1.5">
                      <span
                        className={`h-full w-1/3 border border-white/25 ${
                          mockShowCaptions ? 'bg-white/20' : 'opacity-25'
                        }`}
                      />
                      <span
                        className={`h-full w-1/2 border border-white/25 ${
                          mockShowCaptions ? 'bg-white/20' : 'opacity-25'
                        }`}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-3 sm:col-span-2 text-white/45">
                      Effects
                    </span>
                    <div className="col-span-9 sm:col-span-10 h-5 flex gap-3">
                      <span
                        className={`h-full w-1/4 border border-white/25 ${
                          mockShowEffects ? 'bg-white/15' : 'opacity-25'
                        }`}
                      />
                      <span
                        className={`h-full w-1/5 border border-white/25 ${
                          mockShowEffects ? 'bg-white/15' : 'opacity-25'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
