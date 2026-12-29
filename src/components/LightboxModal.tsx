import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ScreenshotItem } from '../data/portfolio';

interface LightboxModalProps {
  items: ScreenshotItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onNavigate((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + items.length) % items.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeIndex, items.length, onClose, onNavigate]);

  if (!isOpen || activeIndex === null) return null;

  const activeItem = items[activeIndex];
  const hasMultiple = items.length > 1;

  return (
    <div
      className="fixed inset-0 z-50 bg-bg/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Screenshot viewer"
      onClick={onClose}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between gap-4 max-w-[1400px] w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-sm font-medium text-ink-muted tabular-nums">
          {activeIndex + 1} / {items.length}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center w-11 h-11 rounded-[8px] bg-surface text-ink hover:bg-gradient-to-r hover:from-[#5B7CFA] hover:to-[#3DD9EB] hover:text-[#0E1230] border border-border cursor-pointer"
          aria-label="Close screenshot viewer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main image area */}
      <div
        className="flex-1 flex items-center justify-center relative my-4 max-w-[1400px] w-full mx-auto min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {hasMultiple && (
          <button
            type="button"
            onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-[8px] bg-surface text-ink hover:bg-gradient-to-r hover:from-[#5B7CFA] hover:to-[#3DD9EB] hover:text-[#0E1230] border border-border shrink-0 mr-4 cursor-pointer"
            aria-label="Previous screenshot"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="flex-1 flex items-center justify-center min-w-0 max-h-full">
          <img
            src={activeItem.src}
            alt={activeItem.alt}
            className="max-h-[72vh] max-w-full w-auto h-auto object-contain rounded-lg border border-border shadow-2xl"
          />
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={() => onNavigate((activeIndex + 1) % items.length)}
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-[8px] bg-surface text-ink hover:bg-gradient-to-r hover:from-[#5B7CFA] hover:to-[#3DD9EB] hover:text-[#0E1230] border border-border shrink-0 ml-4 cursor-pointer"
            aria-label="Next screenshot"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Caption & mobile arrows */}
      <div
        className="max-w-[960px] w-full mx-auto text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
          {activeItem.caption}
        </p>
        {hasMultiple && (
          <div className="flex sm:hidden items-center justify-center gap-3 mt-4">
            <button
              type="button"
              onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-[10px] bg-surface text-ink border border-border text-sm font-medium"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate((activeIndex + 1) % items.length)}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-[10px] bg-surface text-ink border border-border text-sm font-medium"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
