import { useEffect } from 'react';

interface DemoModalProps {
  open: boolean;
  onClose: () => void;
}

export function DemoModal({ open, onClose }: DemoModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/80 backdrop-blur-md px-5 py-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm border border-white/20 bg-black/95 text-white p-6 sm:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2
            id="demo-modal-title"
            className="text-[24px] tracking-tight text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Coming Soon
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="text-white/70 hover:text-white transition-colors text-[22px] leading-none px-2 py-1 cursor-pointer"
          >
            ×
          </button>
        </div>

        <p className="text-[15px] leading-relaxed text-white/75 mb-6">
          The Scrapbook interactive product walkthrough is currently in
          production. Join Early Access or explore the interactive previews
          below.
        </p>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] px-5 py-2 hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
