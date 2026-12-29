import { Maximize2 } from 'lucide-react';
import type { ScreenshotItem } from '../data/portfolio';

interface ScreenshotFrameProps {
  item: ScreenshotItem;
  onOpen: (item: ScreenshotItem) => void;
  compact?: boolean;
}

export function ScreenshotFrame({ item, onOpen, compact = false }: ScreenshotFrameProps) {
  return (
    <figure className="bg-surface rounded-xl p-3 sm:p-4 border border-border flex flex-col">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="group relative block w-full rounded-[8px] overflow-hidden bg-surface-deep text-left focus-visible:outline-2 focus-visible:outline-secondary cursor-pointer"
        aria-label={`View screenshot full screen: ${item.caption}`}
      >
        <img
          src={item.src}
          alt={item.alt}
          loading="lazy"
          className={`w-full h-auto object-contain block group-hover:opacity-95 ${
            compact ? 'max-h-[420px] mx-auto' : ''
          }`}
        />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-bg/90 text-ink text-xs font-medium border border-border opacity-90 group-hover:opacity-100">
          <Maximize2 className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
          <span>Expand</span>
        </span>
      </button>
      <figcaption className="mt-3 text-xs sm:text-sm text-ink-muted leading-relaxed">
        {item.caption}
      </figcaption>
    </figure>
  );
}
