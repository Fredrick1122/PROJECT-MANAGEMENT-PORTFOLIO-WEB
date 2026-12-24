import { useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Download } from 'lucide-react';
import {
  PROFILE,
  PROJECTS,
  PROJECT_FILTERS,
  EXPERIENCE_ITEMS,
  TOOL_ITEMS,
  HERO_FIGURES,
  CV_ASSET_PATH,
  CV_DOWNLOAD_FILENAME,
  type ProjectCategory,
} from '../data/portfolio';
import type { RoutePath } from '../hooks/useHashRoute';
import { SummitCoverGraphic } from './SummitCoverGraphic';
import { ToolTile } from './ToolTile';
import { ToolsMarquee } from './ToolsMarquee';
import { HowIDeliverSection } from './HowIDeliverSection';
import {
  ScrollReveal,
  CountUpNumber,
  DownloadPortfolioButton,
} from './MotionPrimitives';

interface LandingPageProps {
  onNavigate: (path: RoutePath, section?: string) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function LandingPage({ onNavigate }: LandingPageProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('All');
  const prefersReduced = useReducedMotion();

  const filteredProjects =
    activeFilter === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.categories.includes(activeFilter));

  const heroItemVariants = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: EASE_OUT },
        };

  return (
    <main>
      {/* 1. Hero (Navy #0E1424) */}
      <section className="relative bg-navy text-white overflow-hidden">
        {/* Slow-moving ambient navy and teal glow */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="hero-glow-primary absolute -top-28 -right-24 w-[480px] h-[480px] rounded-full bg-[#3fc1c9]/20 blur-[110px]" />
          <div className="hero-glow-secondary absolute -bottom-32 -left-20 w-[440px] h-[440px] rounded-full bg-[#24437a]/45 blur-[110px]" />

          {/* Faint project-timeline SVG line that draws itself across */}
          <svg
            className="absolute bottom-8 left-0 w-full h-14 opacity-25"
            viewBox="0 0 1440 56"
            fill="none"
            preserveAspectRatio="none"
          >
            <motion.path
              d="M0 32 H320 L356 20 H760 L796 36 H1120 L1156 24 H1440"
              stroke="#3FC1C9"
              strokeWidth="1.25"
              initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, delay: 0.35, ease: EASE_OUT }}
            />
            {[320, 760, 1120].map((cx, i) => {
              const cy = i === 0 ? 32 : i === 1 ? 20 : 36;
              return (
                <motion.circle
                  key={cx}
                  cx={cx}
                  cy={cy}
                  r="3.5"
                  fill="#0E1424"
                  stroke="#3FC1C9"
                  strokeWidth="1.5"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, delay: 0.55 + i * 0.12, ease: EASE_OUT }}
                />
              );
            })}
          </svg>
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <motion.h1
                {...heroItemVariants(0.05)}
                className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-white leading-[1.12] text-balance"
              >
                {PROFILE.fullName}
              </motion.h1>

              <motion.p
                {...heroItemVariants(0.15)}
                className="mt-3.5 text-sm sm:text-base font-medium text-teal-accent tracking-wide"
              >
                {PROFILE.title}
              </motion.p>

              <motion.p
                {...heroItemVariants(0.24)}
                className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-[58ch]"
              >
                {PROFILE.tagline}
              </motion.p>

              {/* Clean unboxed metadata row */}
              <motion.div
                {...heroItemVariants(0.32)}
                className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm text-slate-300"
              >
                {PROFILE.badges.map((badge, idx) => (
                  <span key={badge} className="inline-flex items-center gap-2.5">
                    {idx > 0 && (
                      <span className="text-slate-500" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <span>{badge}</span>
                  </span>
                ))}
              </motion.div>

              <motion.div
                {...heroItemVariants(0.42)}
                className="mt-8 flex flex-wrap items-start gap-3"
              >
                <a
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'projects');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6] transition-colors whitespace-nowrap"
                >
                  <span>View projects</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'contact');
                  }}
                  className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-[10px] bg-transparent text-white text-sm font-semibold border border-white/25 hover:border-teal-accent hover:text-teal-accent transition-colors whitespace-nowrap"
                >
                  Contact me
                </a>

                <DownloadPortfolioButton variant="hero" />

                {CV_ASSET_PATH && (
                  <a
                    href={CV_ASSET_PATH}
                    download={CV_DOWNLOAD_FILENAME}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-[10px] bg-transparent text-white text-sm font-semibold border border-white/25 hover:border-teal-accent hover:text-teal-accent transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download CV</span>
                  </a>
                )}
              </motion.div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end">
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.18, ease: EASE_OUT }}
                className="w-full max-w-[340px] sm:max-w-[360px] lg:max-w-[380px] aspect-[4/5] rounded-xl overflow-hidden bg-navy-card border border-white/10 shadow-xl"
              >
                <img
                  src={PROFILE.heroImage}
                  alt="Portrait of Gabriel Nii Lante Lamptey wearing a dark suit and light blue tie"
                  className="w-full h-full object-cover object-top"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Slow continuous tool logo marquee strip under the hero */}
      <ToolsMarquee />

      {/* Count-up key figures strip */}
      <section aria-label="Career summary figures" className="bg-white border-b border-slate-200/70">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80">
            {HERO_FIGURES.map((stat) => (
              <div
                key={stat.label}
                className="pt-5 first:pt-0 sm:pt-0 sm:px-6 sm:first:pl-0 sm:last:pr-0"
              >
                <div className="text-3xl sm:text-4xl font-bold tracking-tight text-navy tabular-nums">
                  <CountUpNumber
                    value={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    durationMs={700}
                  />
                </div>
                <p className="mt-1.5 text-sm text-slate-secondary">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Projects (White #FFFFFF — directly after hero strip) */}
      <section id="projects" className="bg-white scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy text-balance">
                Selected Portfolio Projects
              </h2>
              <p className="mt-3 text-base text-slate-secondary leading-relaxed">
                Structured ClickUp implementations and project planning case studies. Each project is clearly labeled as self-directed portfolio work rather than commissioned client delivery.
              </p>
            </div>

            {/* Interactive filter chips */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-surface-muted border border-slate-200/80 rounded-[10px] self-start md:self-auto"
            >
              {PROJECT_FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                      isActive
                        ? 'bg-navy text-white shadow-sm'
                        : 'text-slate-secondary hover:text-navy'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          <motion.div
            layout={!prefersReduced}
            className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, idx) => (
                <motion.a
                  key={project.id}
                  layout={!prefersReduced}
                  href={`#${project.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(project.route);
                  }}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, amount: 0.1 }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.07,
                    ease: EASE_OUT,
                  }}
                  className="group bg-white rounded-xl border border-slate-200 shadow-[0_2px_8px_rgba(14,20,36,0.04)] overflow-hidden flex flex-col transition-colors duration-200 hover:border-teal-text/50 hover:shadow-[0_12px_28px_rgba(14,20,36,0.09)] focus-visible:outline-2 focus-visible:outline-teal-accent"
                >
                  <div className="aspect-[16/10] bg-navy overflow-hidden border-b border-slate-200/80 shrink-0">
                    {project.coverImage ? (
                      <img
                        src={project.coverImage}
                        alt={project.coverAlt ?? project.title}
                        loading="lazy"
                        className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                        <SummitCoverGraphic />
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="text-xs font-medium text-teal-text">
                      {project.label}
                      <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                      <span className="text-slate-secondary">{project.dateLabel}</span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-navy leading-snug">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-secondary leading-relaxed">
                      {project.oneLineSummary}
                    </p>

                    <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-secondary flex flex-wrap items-center gap-x-2 gap-y-1">
                      {project.toolTags.map((tag, i) => (
                        <span key={tag} className="inline-flex items-center gap-2">
                          {i > 0 && (
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                          )}
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-text group-hover:text-navy transition-colors">
                      <span>View case study</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </motion.a>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 3. About (Light gray #F4F6FB) */}
      <section id="about" className="bg-surface-muted border-y border-slate-200/70 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <ScrollReveal className="lg:col-span-5 flex justify-center lg:justify-start">
              <div className="w-full max-w-[360px] aspect-[4/5] rounded-xl overflow-hidden bg-navy shadow-[0_6px_20px_rgba(14,20,36,0.08)]">
                {/* Slight CSS scale trims the thin white margin around the studio portrait without altering the original file */}
                <img
                  src={PROFILE.aboutImage}
                  alt="Studio portrait of Gabriel Nii Lante Lamptey in a navy suit and red tie"
                  loading="lazy"
                  className="w-full h-full object-cover object-top scale-[1.12]"
                />
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.08} className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy text-balance">
                About
              </h2>
              <div className="mt-5 space-y-4 text-base text-slate-700 leading-relaxed max-w-[65ch]">
                {PROFILE.aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200">
                <div className="text-xs font-semibold text-teal-text">
                  Target roles
                </div>
                <p className="mt-2 text-sm font-medium text-navy leading-relaxed">
                  {PROFILE.targetRoles.join(' · ')}
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* New Feature: How I Deliver scroll-drawn timeline between About and Experience */}
      <HowIDeliverSection />

      {/* 4. Experience (White #FFFFFF — summary panel, not a job-history timeline) */}
      <section id="experience" className="bg-white scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <ScrollReveal className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy text-balance">
              Experience Summary
            </h2>
            <p className="mt-3 text-base text-slate-secondary leading-relaxed">
              Overview of delivery background, methodologies, budget coordination, and core project management capabilities.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.08}>
            <div className="mt-10 bg-surface-muted/70 rounded-xl border border-slate-200/80 divide-y divide-slate-200/80 overflow-hidden">
              {EXPERIENCE_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-8 px-6 py-5 sm:px-8 sm:py-6"
                >
                  <div className="md:col-span-4 text-sm font-semibold text-navy">
                    {item.label}
                  </div>
                  <div className="md:col-span-8 text-sm sm:text-[15px] text-slate-700 leading-relaxed tabular-nums">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 5. Tools (Light gray #F4F6FB — full tool grid retained) */}
      <section id="tools" className="bg-surface-muted border-t border-slate-200/70 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <ScrollReveal className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy text-balance">
              Tools &amp; Platforms
            </h2>
            <p className="mt-3 text-base text-slate-secondary leading-relaxed">
              Project delivery, Agile tracking, documentation, and collaboration platforms used across planning and execution workflows.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.08}>
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
              {TOOL_ITEMS.map((tool) => (
                <ToolTile
                  key={tool.name}
                  name={tool.name}
                  logo={tool.logo}
                  fallbackInitials={tool.fallbackInitials}
                  color={tool.color}
                />
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
