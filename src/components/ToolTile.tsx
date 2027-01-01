import { useState } from 'react';
import { sanitizeImageSrc } from '../lib/security';

interface ToolTileProps {
  name: string;
  logo: string;
  fallbackInitials: string;
  color: string;
  className?: string;
}

export function ToolTile({ name, logo, fallbackInitials, color, className = '' }: ToolTileProps) {
  const [failed, setFailed] = useState(false);
  const safeLogo = sanitizeImageSrc(logo);

  return (
    <div className={`bg-surface rounded-xl border border-border p-6 flex flex-col items-center justify-center gap-3.5 text-center ${className}`}>
      <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-[#FFFFFF] border border-border/70 p-1">
        {failed || !safeLogo ? (
          <span
            className="w-9 h-9 rounded-md flex items-center justify-center text-xs font-bold text-[#0E1230]"
            style={{ backgroundColor: /^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#5B7CFA' }}
            aria-hidden="true"
          >
            {fallbackInitials}
          </span>
        ) : (
          <img
            src={safeLogo}
            alt={`${name} logo`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-9 h-9 object-contain"
          />
        )}
      </div>
      <span className="text-sm font-semibold text-ink">{name}</span>
    </div>
  );
}
