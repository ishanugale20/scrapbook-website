import { FormEvent, useEffect, useState } from 'react';
import type { PanelTopic } from './Navbar';

interface ActionPanelProps {
  topic: PanelTopic | null;
  onClose: () => void;
}

interface TopicMeta {
  title: string;
  description: string;
  mode: 'form' | 'info';
  items?: Array<{ label: string; detail: string }>;
  submitLabel?: string;
}

const TOPIC_CONTENT: Record<PanelTopic, TopicMeta> = {
  'Pitch us an idea': {
    title: 'Pitch us an idea',
    description:
      'Share the outline, timeline, and ambition. We partner on brand systems, digital products, and experimental interfaces.',
    mode: 'form',
    submitLabel: 'Send pitch',
  },
  'Send a brief hello': {
    title: 'Send a brief hello',
    description:
      'Have a question, collaboration note, or introduction? Drop a line directly to the studio.',
    mode: 'form',
    submitLabel: 'Send message',
  },
  'Get in touch': {
    title: 'Get in touch',
    description:
      'Tell us what you are building and how our team can plug in. Expect a response within one business day.',
    mode: 'form',
    submitLabel: 'Send inquiry',
  },
  'Come work here': {
    title: 'Come work here',
    description:
      'We keep a tight multidisciplinary team across design direction, creative engineering, and motion.',
    mode: 'info',
    items: [
      { label: 'Senior Design Engineer', detail: 'Full-time · Remote / NY' },
      { label: 'Motion & 3D Director', detail: 'Full-time · NY Studio' },
      { label: 'Brand Systems Designer', detail: 'Contract / Full-time' },
    ],
  },
  Openings: {
    title: 'Openings',
    description:
      'Current studio roles open for Q4. Send a portfolio link or work sample to hello@mainframe.co.',
    mode: 'info',
    items: [
      { label: 'Senior Design Engineer', detail: 'Full-time · Remote / NY' },
      { label: 'Motion & 3D Director', detail: 'Full-time · NY Studio' },
      { label: 'Brand Systems Designer', detail: 'Contract / Full-time' },
    ],
  },
  'See how we operate': {
    title: 'How we operate',
    description:
      'Small senior pods, direct founder collaboration, and rapid prototyping from day one.',
    mode: 'info',
    items: [
      {
        label: '01. Framing & Direction',
        detail: 'Define the visual thesis, voice, and interactive territory.',
      },
      {
        label: '02. Prototype in Code',
        detail: 'Test motion, typography, and feel live in the browser early.',
      },
      {
        label: '03. Production Ship',
        detail: 'Deliver hardened design systems, films, and flagship launches.',
      },
    ],
  },
  Labs: {
    title: 'Scrapbook Labs',
    description:
      'Internal R&D explorations in generative motion, real-time web graphics, and adaptive interface agents.',
    mode: 'info',
    items: [
      { label: 'A.R.I.A Interface Studies', detail: 'Adaptive response typography' },
      { label: 'Scrub-Driven Cinema', detail: 'Zero-latency spatial video control' },
      { label: 'Kinetic Type Engine', detail: 'Procedural display tooling' },
    ],
  },
  Studio: {
    title: 'Scrapbook Studio',
    description:
      'An independent creative agency crafting identity systems, digital flagships, and moving-image worlds.',
    mode: 'info',
    items: [
      { label: 'Disciplines', detail: 'Brand, Digital Flagships, Motion, WebGL' },
      { label: 'Locations', detail: 'New York & London' },
      { label: 'Contact', detail: 'hello@mainframe.co' },
    ],
  },
  Shop: {
    title: 'Scrapbook Shop',
    description:
      'Limited studio editions, type specimens, and physical objects. Next drop opens soon.',
    mode: 'info',
    items: [
      { label: 'Edition 01 — Type Monograph', detail: 'Restocking soon' },
      { label: 'Edition 02 — Studio Heavyweight Tee', detail: 'Limited run' },
      { label: 'Edition 03 — Hardware Keycap Set', detail: 'In production' },
    ],
  },
};

export function ActionPanel({ topic, onClose }: ActionPanelProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setSubmitted(false);
    setError('');
    setName('');
    setEmail('');
    setMessage('');
  }, [topic]);

  useEffect(() => {
    if (!topic) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [topic, onClose]);

  if (!topic) return null;

  const meta = TOPIC_CONTENT[topic];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!trimmedMsg) {
      setError('Please include a brief note.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="panel-title"
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/80 backdrop-blur-md px-5 py-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg border border-white/20 bg-black/95 text-white p-6 sm:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <h2
            id="panel-title"
            className="text-[24px] sm:text-[28px] tracking-tight text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {meta.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="text-white/70 hover:text-white transition-colors text-[22px] leading-none px-2 py-1 cursor-pointer"
          >
            ×
          </button>
        </div>

        <p className="text-[15px] sm:text-[16px] leading-relaxed text-white/80 mb-6">
          {meta.description}
        </p>

        {meta.mode === 'info' && meta.items && (
          <div className="divide-y divide-white/15 border-t border-b border-white/15 mb-6">
            {meta.items.map((item) => (
              <div
                key={item.label}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
              >
                <span className="text-[15px] text-white">{item.label}</span>
                <span className="text-[14px] text-white/60">{item.detail}</span>
              </div>
            ))}
          </div>
        )}

        {meta.mode === 'form' && !submitted && (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="mf-name" className="block text-[13px] text-white/70 mb-1.5">
                Name
              </label>
              <input
                id="mf-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Mercer"
                className="w-full bg-transparent border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors"
              />
            </div>

            <div>
              <label htmlFor="mf-email" className="block text-[13px] text-white/70 mb-1.5">
                Email
              </label>
              <input
                id="mf-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full bg-transparent border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors"
              />
            </div>

            <div>
              <label htmlFor="mf-msg" className="block text-[13px] text-white/70 mb-1.5">
                Project or note
              </label>
              <textarea
                id="mf-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What are we building?"
                className="w-full bg-transparent border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors resize-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-[13px] text-white/90 underline underline-offset-2">
                {error}
              </p>
            )}

            <div className="pt-2 flex items-center justify-between gap-4">
              <a
                href="mailto:hello@mainframe.co"
                className="text-[13px] text-white/70 underline underline-offset-2 hover:text-white transition-colors"
              >
                Or email hello@mainframe.co
              </a>
              <button
                type="submit"
                className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] px-5 py-2 hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                {meta.submitLabel || 'Send'}
              </button>
            </div>
          </form>
        )}

        {meta.mode === 'form' && submitted && (
          <div className="border border-white/20 p-5 mb-2">
            <p className="text-[16px] text-white mb-2">
              Received, {name.trim()}.
            </p>
            <p className="text-[14px] text-white/70 mb-4">
              Your note has been logged for the Scrapbook studio team. We will reply to {email.trim()} shortly.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center bg-white text-black rounded-full text-[14px] px-5 py-1.5 hover:bg-black hover:text-white border border-white transition-colors duration-200 cursor-pointer"
            >
              Done
            </button>
          </div>
        )}

        {meta.mode === 'info' && (
          <div className="flex justify-end">
            <a
              href="mailto:hello@mainframe.co"
              className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] px-5 py-2 hover:bg-black hover:text-white transition-colors duration-200 whitespace-nowrap"
            >
              Email hello@mainframe.co
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
