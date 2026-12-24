import { useState } from 'react';
import { TOOL_ITEMS } from '../data/portfolio';

function MarqueeItem({
  name,
  logo,
  fallbackInitials,
  color,
}: {
  name: string;
  logo: string;
  fallbackInitials: string;
  color: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex items-center gap-2.5 px-6 sm:px-8 shrink-0 select-none">
      {failed ? (
        <span
          className="w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold text-white"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        >
          {fallbackInitials}
        </span>
      ) : (
        <img
          src={logo}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
        />
      )}
      <span className="text-sm font-medium text-slate-700 whitespace-nowrap">
        {name}
      </span>
    </div>
  );
}

export function ToolsMarquee() {
  const repeated = [...TOOL_ITEMS, ...TOOL_ITEMS];

  return (
    <section
      aria-label="Core project management tools"
      className="bg-surface-muted border-b border-slate-200/80 py-5 overflow-hidden marquee-wrapper"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 mb-3 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-secondary tracking-wide">
          Core platforms &amp; workflow tools
        </span>
      </div>
      <div className="relative w-full overflow-hidden">
        {/* Soft edge fades */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-surface-muted to-transparent z-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-surface-muted to-transparent z-10"
          aria-hidden="true"
        />

        <div className="marquee-track">
          {repeated.map((tool, idx) => (
            <MarqueeItem
              key={`${tool.name}-${idx}`}
              name={tool.name}
              logo={tool.logo}
              fallbackInitials={tool.fallbackInitials}
              color={tool.color}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
