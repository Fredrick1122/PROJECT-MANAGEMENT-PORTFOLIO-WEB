import { useState } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import {
  PROFILE,
  PROJECTS,
  PROJECT_FILTERS,
  EXPERIENCE_ITEMS,
  TOOL_ITEMS,
  CV_ASSET_PATH,
  CV_DOWNLOAD_FILENAME,
  type ProjectCategory,
} from '../data/portfolio';
import type { RoutePath } from '../hooks/useHashRoute';
import { SummitCoverGraphic } from './SummitCoverGraphic';
import { ToolTile } from './ToolTile';
import { HowIDeliverSection } from './HowIDeliverSection';
import { DownloadPortfolioButton } from './DownloadPortfolioButton';

interface LandingPageProps {
  onNavigate: (path: RoutePath, section?: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('All');

  const filteredProjects =
    activeFilter === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.categories.includes(activeFilter));

  return (
    <main>
      {/* 1. Hero (Navy #0E1424) */}
      <section className="bg-navy text-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-white leading-[1.12] text-balance">
                {PROFILE.fullName}
              </h1>

              <p className="mt-3.5 text-sm sm:text-base font-medium text-teal-accent tracking-wide">
                {PROFILE.title}
              </p>

              <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-[58ch]">
                {PROFILE.tagline}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm text-slate-300">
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
              </div>

              <div className="mt-8 flex flex-wrap items-start gap-3">
                <a
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'projects');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6] whitespace-nowrap"
                >
                  <span>View projects</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'contact');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] bg-transparent text-white text-sm font-semibold border border-white/25 hover:border-teal-accent hover:text-teal-accent whitespace-nowrap"
                >
                  Contact me
                </a>

                <DownloadPortfolioButton variant="hero" />

                {CV_ASSET_PATH && (
                  <a
                    href={CV_ASSET_PATH}
                    download={CV_DOWNLOAD_FILENAME}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] bg-transparent text-white text-sm font-semibold border border-white/25 hover:border-teal-accent hover:text-teal-accent whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Download CV</span>
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end">
              <div className="w-full max-w-[260px] sm:max-w-[320px] lg:max-w-[360px] aspect-[4/5] rounded-xl overflow-hidden bg-navy-card border border-white/10">
                <img
                  src={PROFILE.heroImage}
                  alt="Portrait of Gabriel Nii Lante Lamptey wearing a dark suit and light blue tie"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Projects (White #FFFFFF) */}
      <section id="projects" className="bg-white scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy leading-tight text-balance">
                Selected Portfolio Projects
              </h2>
              <p className="mt-3 text-base text-slate-secondary leading-relaxed">
                Structured ClickUp implementations and project planning case studies. Each project is clearly labeled as self-directed portfolio work rather than commissioned client delivery.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-surface-muted border border-slate-200 rounded-[10px] self-start md:self-auto"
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
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-[8px] whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                      isActive
                        ? 'bg-navy text-white'
                        : 'text-slate-secondary hover:text-navy'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredProjects.map((project) => (
              <a
                key={project.id}
                href={`#${project.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(project.route);
                }}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col h-full hover:border-teal-text focus-visible:outline-2 focus-visible:outline-teal-accent"
              >
                <div className="aspect-[16/10] bg-navy overflow-hidden border-b border-slate-200 shrink-0">
                  {project.coverImage ? (
                    <img
                      src={project.coverImage}
                      alt={project.coverAlt ?? project.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <SummitCoverGraphic />
                  )}
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="text-xs font-medium text-teal-text">
                    {project.label}
                    <span className="mx-1.5 text-slate-300" aria-hidden="true">
                      ·
                    </span>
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

                  <div className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-text group-hover:text-navy">
                    <span>View case study</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 3. About (Light gray #F4F6FB) */}
      <section id="about" className="bg-surface-muted scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 flex justify-center lg:justify-start">
              <div className="w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[360px] aspect-[4/5] rounded-xl overflow-hidden bg-navy border border-slate-200">
                {/* Static scale trims the thin white margin around the studio portrait without altering the original file */}
                <img
                  src={PROFILE.aboutImage}
                  alt="Studio portrait of Gabriel Nii Lante Lamptey in a navy suit and red tie"
                  loading="lazy"
                  className="w-full h-full object-cover object-top scale-[1.12]"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy leading-tight text-balance">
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
            </div>
          </div>
        </div>
      </section>

      {/* 4. How I deliver (White #FFFFFF) */}
      <HowIDeliverSection />

      {/* 5. Experience (Light gray #F4F6FB) */}
      <section id="experience" className="bg-surface-muted scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy leading-tight text-balance">
              Experience Summary
            </h2>
            <p className="mt-3 text-base text-slate-secondary leading-relaxed">
              Overview of delivery background, methodologies, budget coordination, and core project management capabilities.
            </p>
          </div>

          <div className="mt-10 bg-white rounded-xl border border-slate-200 divide-y divide-slate-200 overflow-hidden">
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
        </div>
      </section>

      {/* 6. Tools (White #FFFFFF) */}
      <section id="tools" className="bg-white scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy leading-tight text-balance">
              Tools &amp; Platforms
            </h2>
            <p className="mt-3 text-base text-slate-secondary leading-relaxed">
              Project delivery, Agile tracking, documentation, and collaboration platforms used across planning and execution workflows.
            </p>
          </div>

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
        </div>
      </section>
    </main>
  );
}
