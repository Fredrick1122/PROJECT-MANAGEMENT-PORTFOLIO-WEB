import { DELIVERY_STEPS } from '../data/portfolio';

export function HowIDeliverSection() {
  return (
    <section id="deliver" className="bg-white dark:bg-[#0b101d] scroll-mt-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy dark:text-white leading-tight text-balance">
            How I deliver
          </h2>
          <p className="mt-3 text-base text-slate-secondary dark:text-slate-300 leading-relaxed">
            A structured five-phase delivery cycle that keeps scope, ownership, risks, and status visible from kickoff to handover.
          </p>
        </div>

        {/* Desktop horizontal timeline (static) */}
        <div className="hidden lg:block mt-12 relative">
          <div
            className="absolute top-[19px] left-[20px] right-[20px] h-[2px] bg-teal-accent/60"
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-5 gap-6">
            {DELIVERY_STEPS.map((item) => (
              <div key={item.title} className="flex flex-col">
                <div className="w-10 h-10 rounded-full bg-navy dark:bg-navy-card text-white border-2 border-white dark:border-[#0b101d] ring-1 ring-teal-accent flex items-center justify-center text-xs font-bold tabular-nums">
                  {item.step}
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-navy dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-secondary dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile / tablet vertical timeline (static) */}
        <div className="lg:hidden mt-10 relative pl-14">
          <div
            className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-teal-accent/60"
            aria-hidden="true"
          />

          <div className="space-y-8">
            {DELIVERY_STEPS.map((item) => (
              <div key={item.title} className="relative">
                <div className="absolute -left-14 top-0 w-10 h-10 rounded-full bg-navy dark:bg-navy-card text-white border-2 border-white dark:border-[#0b101d] ring-1 ring-teal-accent flex items-center justify-center text-xs font-bold tabular-nums">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-navy dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-secondary dark:text-slate-300 leading-relaxed max-w-[60ch]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
