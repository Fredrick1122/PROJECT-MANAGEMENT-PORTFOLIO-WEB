import { DELIVERY_STEPS } from '../data/portfolio';

export function HowIDeliverSection() {
  return (
    <section id="deliver" className="border-t border-divider scroll-mt-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight text-balance">
            How I deliver
          </h2>
          <p className="mt-3 text-base text-ink-muted leading-relaxed">
            A structured five-phase delivery cycle that keeps scope, ownership, risks, and status visible from kickoff to handover.
          </p>
        </div>

        {/* Desktop horizontal timeline (static) */}
        <div className="hidden lg:block mt-12 relative">
          <div
            className="absolute top-[19px] left-[20px] right-[20px] h-[2px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB]"
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-5 gap-6">
            {DELIVERY_STEPS.map((item) => (
              <div key={item.title} className="flex flex-col">
                <div className="w-10 h-10 rounded-full bg-surface text-ink border-2 border-[#0E1230] ring-2 ring-[#3DD9EB] flex items-center justify-center text-xs font-bold tabular-nums">
                  {item.step}
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile / tablet vertical timeline (static) */}
        <div className="lg:hidden mt-10 relative pl-14">
          <div
            className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-[#5B7CFA] to-[#3DD9EB]"
            aria-hidden="true"
          />

          <div className="space-y-8">
            {DELIVERY_STEPS.map((item) => (
              <div key={item.title} className="relative">
                <div className="absolute -left-14 top-0 w-10 h-10 rounded-full bg-surface text-ink border-2 border-[#0E1230] ring-2 ring-[#3DD9EB] flex items-center justify-center text-xs font-bold tabular-nums">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-ink leading-snug">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-ink-muted leading-relaxed max-w-[60ch]">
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
