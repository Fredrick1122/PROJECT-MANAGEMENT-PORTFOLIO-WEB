import { useState } from 'react';

interface ToolTileProps {
  name: string;
  logo: string;
  fallbackInitials: string;
  color: string;
}

export function ToolTile({ name, logo, fallbackInitials, color }: ToolTileProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_3px_rgba(14,20,36,0.04)] p-6 flex flex-col items-center justify-center gap-3.5 text-center transition-shadow duration-200 hover:shadow-[0_6px_18px_rgba(14,20,36,0.06)]">
      <div className="w-11 h-11 flex items-center justify-center">
        {failed ? (
          <span
            className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold text-white"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          >
            {fallbackInitials}
          </span>
        ) : (
          <img
            src={logo}
            alt={`${name} logo`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-9 h-9 object-contain"
          />
        )}
      </div>
      <span className="text-sm font-semibold text-navy">{name}</span>
    </div>
  );
}
