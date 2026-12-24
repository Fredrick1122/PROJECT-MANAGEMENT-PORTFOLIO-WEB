export function SummitCoverGraphic() {
  const milestones = Array.from({ length: 10 }, (_, idx) => idx + 1);

  return (
    <div
      className="w-full h-full bg-navy flex flex-col justify-between p-5 sm:p-6 select-none"
      role="img"
      aria-label="SummitWorks Conference 2027 planning graphic illustrating 10 scheduled milestones, 10 risks logged, and 300 planned attendees for March 25, 2027 in Accra"
    >
      <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-wide text-slate-300">
        <span>Conference Plan · Accra</span>
        <span className="text-teal-accent tabular-nums">March 25, 2027</span>
      </div>

      {/* Abstract structural timeline representing 10 milestones without fabricating names */}
      <div className="my-auto py-4">
        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3">
          <span>Project Plan</span>
          <span>10 Milestones Tracked</span>
        </div>
        <div className="relative h-14 flex items-center">
          <div className="absolute left-0 right-0 h-px bg-white/20" />
          <div className="relative w-full grid grid-cols-10 gap-1.5 items-center">
            {milestones.map((num, i) => {
              const offsetClass =
                i % 3 === 0 ? '-translate-y-2.5' : i % 3 === 1 ? 'translate-y-2.5' : 'translate-y-0';
              const isFinal = num === 10;
              return (
                <div
                  key={num}
                  className={`flex flex-col items-center ${offsetClass}`}
                >
                  <div
                    className={`w-full max-w-[20px] aspect-square rounded-md flex items-center justify-center text-[10px] font-semibold tabular-nums border ${
                      isFinal
                        ? 'bg-teal-accent text-navy border-teal-accent'
                        : 'bg-navy-card text-slate-200 border-white/15'
                    }`}
                  >
                    {num}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400">
          <span>Charter &amp; WBS</span>
          <span>Dependencies &amp; Dashboards</span>
          <span>Event Day</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10">
        <div>
          <div className="text-sm sm:text-base font-semibold text-white tabular-nums">300</div>
          <div className="text-[10px] text-slate-400">Attendees</div>
        </div>
        <div>
          <div className="text-sm sm:text-base font-semibold text-white tabular-nums">10</div>
          <div className="text-[10px] text-slate-400">Milestones</div>
        </div>
        <div>
          <div className="text-sm sm:text-base font-semibold text-white tabular-nums">10</div>
          <div className="text-[10px] text-slate-400">Risks logged</div>
        </div>
      </div>
    </div>
  );
}
