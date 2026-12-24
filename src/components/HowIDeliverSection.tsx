import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { DELIVERY_STEPS } from '../data/portfolio';
import { ScrollReveal } from './MotionPrimitives';

export function HowIDeliverSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.8', 'end 0.55'],
  });

  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="deliver"
      ref={sectionRef}
      className="bg-white border-b border-slate-200/70 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <ScrollReveal className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy text-balance">
            How I deliver
          </h2>
          <p className="mt-3 text-base text-slate-secondary leading-relaxed">
            A structured five-phase delivery cycle that keeps scope, ownership, risks, and status visible from kickoff to handover.
          </p>
        </ScrollReveal>

        {/* Desktop horizontal scroll-drawn timeline */}
        <div className="hidden lg:block mt-14 relative">
          {/* Track line */}
          <div
            className="absolute top-[19px] left-[20px] right-[20px] h-[2px] bg-slate-200"
            aria-hidden="true"
          />
          <motion.div
            className="absolute top-[19px] left-[20px] right-[20px] h-[2px] bg-teal-accent origin-left"
            style={prefersReduced ? { scaleX: 1 } : { scaleX: lineScale }}
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-5 gap-6">
            {DELIVERY_STEPS.map((item, idx) => (
              <ScrollReveal key={item.title} delay={idx * 0.06} y={16}>
                <div className="flex flex-col">
                  <div className="w-10 h-10 rounded-full bg-navy text-white border-2 border-white ring-1 ring-teal-accent/60 flex items-center justify-center text-xs font-bold tabular-nums shadow-sm">
                    {item.step}
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-secondary leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Mobile / tablet vertical scroll-drawn timeline */}
        <div className="lg:hidden mt-10 relative pl-14">
          <div
            className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-slate-200"
            aria-hidden="true"
          />
          <motion.div
            className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-teal-accent origin-top"
            style={prefersReduced ? { scaleY: 1 } : { scaleY: lineScale }}
            aria-hidden="true"
          />

          <div className="space-y-8">
            {DELIVERY_STEPS.map((item, idx) => (
              <ScrollReveal key={item.title} delay={idx * 0.05} y={14}>
                <div className="relative">
                  <div className="absolute -left-14 top-0 w-10 h-10 rounded-full bg-navy text-white border-2 border-white ring-1 ring-teal-accent/60 flex items-center justify-center text-xs font-bold tabular-nums shadow-sm">
                    {item.step}
                  </div>
                  <h3 className="text-base font-semibold text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-secondary leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
