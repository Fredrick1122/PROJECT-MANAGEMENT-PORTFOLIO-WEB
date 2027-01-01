import { useState } from 'react';
import { ArrowRight, Download, Maximize2, FileText, Award } from 'lucide-react';
import {
  PROJECT_FILTERS,
  PMP_CERTIFICATE_ITEM,
  type ProjectCategory,
  type ScreenshotItem,
} from '../data/portfolio';
import { usePortfolioContent } from '../context/ContentContext';
import { sanitizeHref, sanitizeImageSrc } from '../lib/security';
import { SummitCoverGraphic } from './SummitCoverGraphic';
import { ToolTile } from './ToolTile';
import { HowIDeliverSection } from './HowIDeliverSection';
import { DownloadPortfolioButton } from './DownloadPortfolioButton';
import { LightboxModal } from './LightboxModal';

interface LandingPageProps {
  onNavigate: (path: string, section?: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const { content } = usePortfolioContent();
  const { profile, projects, experience, tools, documents } = content;

  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('All');
  const [certLightboxIndex, setCertLightboxIndex] = useState<number | null>(null);

  const primaryCv = documents.find((d) => d.docKey === 'cv-scrum-master');
  const certDoc = documents.find((d) => d.docKey === 'cert-pmp');
  const downloadableDocs = documents.filter((d) => d.docKey !== 'cert-pmp');

  const certificateItem: ScreenshotItem = certDoc
    ? {
        id: certDoc.id,
        src: sanitizeImageSrc(certDoc.fileUrl) ?? PMP_CERTIFICATE_ITEM.src,
        alt: certDoc.title || PMP_CERTIFICATE_ITEM.alt,
        caption: certDoc.description || PMP_CERTIFICATE_ITEM.caption,
      }
    : PMP_CERTIFICATE_ITEM;

  const filteredProjects =
    activeFilter === 'All'
      ? projects
      : projects.filter((project) => project.categories.includes(activeFilter));

  const heroSrc = sanitizeImageSrc(profile.heroImageUrl) ?? '';
  const aboutSrc = sanitizeImageSrc(profile.aboutImageUrl) ?? '';

  return (
    <main>
      {/* 1. Hero (Refined Navy #0E1230 -> #171D4D) */}
      <section className="relative text-ink">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-ink leading-[1.12] text-balance">
                {profile.fullName}
              </h1>

              <p className="mt-3.5 text-sm sm:text-base font-medium text-link tracking-wide">
                {profile.title}
              </p>

              <p className="mt-5 text-base sm:text-lg text-ink-muted leading-relaxed max-w-[58ch]">
                {profile.tagline}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm text-ink-muted">
                {profile.badges.map((badge, idx) => (
                  <span key={badge} className="inline-flex items-center gap-2.5">
                    {idx > 0 && (
                      <span className="text-border" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <span>{badge}</span>
                  </span>
                ))}
              </div>

              {/* Key facts: two side-by-side gold stat cards */}
              <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 max-w-[440px]">
                <div className="bg-surface border border-border rounded-xl p-4 sm:p-5">
                  <div className="text-2xl sm:text-[28px] font-bold tracking-tight text-highlight leading-none">
                    PMP
                  </div>
                  <div className="mt-1.5 text-xs sm:text-sm text-ink-muted">
                    Certified
                  </div>
                </div>
                <div className="bg-surface border border-border rounded-xl p-4 sm:p-5">
                  <div className="text-2xl sm:text-[28px] font-bold tracking-tight text-highlight leading-none tabular-nums">
                    5 years
                  </div>
                  <div className="mt-1.5 text-xs sm:text-sm text-ink-muted">
                    Project management
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-start gap-3">
                <a
                  href="/#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'projects');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 whitespace-nowrap"
                >
                  <span>View projects</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href="/#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'contact');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[8px] bg-transparent text-ink text-sm font-semibold border border-[#5B7CFA] hover:border-link hover:text-link whitespace-nowrap"
                >
                  Contact me
                </a>

                <DownloadPortfolioButton variant="hero" />

                {primaryCv && (
                  <a
                    href={sanitizeHref(primaryCv.fileUrl)}
                    download={primaryCv.downloadFilename}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[8px] bg-transparent text-ink text-sm font-semibold border border-[#5B7CFA] hover:border-link hover:text-link whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Download CV</span>
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end">
              <div className="w-full max-w-[260px] sm:max-w-[320px] lg:max-w-[360px] p-[3px] rounded-[16px] bg-gradient-to-br from-[#5B7CFA] to-[#3DD9EB] shadow-[0_0_32px_rgba(91,124,250,0.35)]">
                <div className="w-full aspect-[4/5] rounded-[13px] overflow-hidden bg-[#FFFFFF]">
                  {heroSrc && (
                    <img
                      src={heroSrc}
                      alt={profile.heroImageAlt}
                      className="w-full h-full object-cover object-top"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[1px] bg-divider"
          aria-hidden="true"
        />
      </section>

      {/* 2. Projects */}
      <section id="projects" className="scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight text-balance">
                Selected Portfolio Projects
              </h2>
              <p className="mt-3 text-base text-ink-muted leading-relaxed">
                Structured ClickUp implementations, event planning case studies, and volunteer programme delivery. Each project clearly states whether it is self-directed portfolio work, a planning case study, or volunteer event delivery.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-surface border border-border rounded-[10px] self-start md:self-auto"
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
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-[8px] whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                      isActive
                        ? 'bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230]'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch ${
              filteredProjects.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
            }`}
          >
            {filteredProjects.map((project) => {
              const coverSrc = sanitizeImageSrc(project.coverImageUrl);
              const projectPath = `/projects/${project.slug}`;
              return (
                <a
                  key={project.id}
                  href={projectPath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(projectPath);
                  }}
                  className="group bg-surface rounded-xl border border-border overflow-hidden flex flex-col h-full hover:border-link focus-visible:outline-2 focus-visible:outline-secondary"
                >
                  <div className="aspect-[16/10] bg-surface-deep overflow-hidden border-b border-border shrink-0">
                    {project.coverVariant !== 'summit-graphic' && coverSrc ? (
                      <img
                        src={coverSrc}
                        alt={project.coverImageAlt || project.title}
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <SummitCoverGraphic />
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="text-xs font-medium text-link">
                      {project.label}
                      <span className="mx-1.5 text-border" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-ink-muted">{project.dateLabel}</span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-ink leading-snug">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                      {project.oneLineSummary}
                    </p>

                    <div className="mt-4 pt-4 border-t border-border text-xs text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
                      {project.toolTags.map((tag, i) => (
                        <span key={tag} className="inline-flex items-center gap-2">
                          {i > 0 && (
                            <span className="text-border" aria-hidden="true">
                              ·
                            </span>
                          )}
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-link group-hover:text-ink">
                      <span>View case study</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. About */}
      <section id="about" className="border-t border-divider scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 flex justify-center lg:justify-start">
              <div className="w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[360px] aspect-[4/5] rounded-xl overflow-hidden bg-[#FFFFFF] border border-border">
                {aboutSrc && (
                  <img
                    src={aboutSrc}
                    alt={profile.aboutImageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight text-balance">
                About
              </h2>
              <div className="mt-5 space-y-4 text-base text-ink/90 leading-relaxed max-w-[65ch]">
                {profile.aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-border">
                <div className="text-xs font-semibold text-link">
                  Target roles
                </div>
                <p className="mt-2 text-sm font-medium text-ink leading-relaxed">
                  {profile.targetRoles.join(' · ')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How I deliver */}
      <HowIDeliverSection />

      {/* 5. Experience */}
      <section id="experience" className="border-t border-divider scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight text-balance">
              Experience Summary
            </h2>
            <p className="mt-3 text-base text-ink-muted leading-relaxed">
              Overview of delivery background, methodologies, budget coordination, and core project management capabilities.
            </p>
          </div>

          <div className="mt-10 bg-surface rounded-xl border border-border divide-y divide-border overflow-hidden">
            {experience.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-8 px-6 py-5 sm:px-8 sm:py-6"
              >
                <div className="md:col-span-4 text-sm font-semibold text-ink">
                  {item.label}
                </div>
                <div className="md:col-span-8 text-sm sm:text-[15px] text-ink-muted leading-relaxed tabular-nums">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {/* Certifications & Uploaded Documents */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 bg-surface rounded-xl border border-border p-5 sm:p-6 flex flex-col">
              <div className="flex items-center gap-2 text-xs font-semibold text-link">
                <Award className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span>Verified Certification</span>
              </div>
              <button
                type="button"
                onClick={() => setCertLightboxIndex(0)}
                className="group relative mt-4 block w-full rounded-[8px] overflow-hidden bg-[#FFFFFF] border border-border cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-secondary"
                aria-label="View PMP certificate full screen"
              >
                <img
                  src={certificateItem.src}
                  alt={certificateItem.alt}
                  loading="lazy"
                  className="w-full h-auto block object-contain"
                />
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-bg/90 text-ink text-xs font-medium border border-border opacity-90 group-hover:opacity-100">
                  <Maximize2 className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
                  <span>Expand</span>
                </span>
              </button>
              <div className="mt-4">
                <h3 className="text-lg font-semibold tracking-tight text-ink leading-snug">
                  {certDoc?.title || 'Project Management Professional (PMP®)'}
                </h3>
                <p className="mt-1 text-sm text-ink-muted tabular-nums">
                  {certDoc?.description || 'PMI #4372425 · Valid May 6, 2026 – May 6, 2029'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4">
              {downloadableDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-surface rounded-xl border border-border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-1"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-link">
                      <FileText className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                      <span>{doc.format}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-ink leading-snug">
                      {doc.title}
                    </h3>
                    <p className="mt-1 text-sm text-ink-muted leading-relaxed">
                      {doc.description}
                    </p>
                  </div>
                  <a
                    href={sanitizeHref(doc.fileUrl)}
                    download={doc.downloadFilename}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Download</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Tools */}
      <section id="tools" className="border-t border-divider scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight text-balance">
              Tools &amp; Platforms
            </h2>
            <p className="mt-3 text-base text-ink-muted leading-relaxed">
              Project delivery, Agile tracking, documentation, and collaboration platforms used across planning and execution workflows.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {tools.map((tool) => (
              <ToolTile
                key={tool.id}
                name={tool.name}
                logo={tool.logoUrl}
                fallbackInitials={tool.fallbackInitials}
                color={tool.color}
              />
            ))}
          </div>
        </div>
      </section>

      <LightboxModal
        items={[certificateItem]}
        activeIndex={certLightboxIndex}
        onClose={() => setCertLightboxIndex(null)}
        onNavigate={(next) => setCertLightboxIndex(next)}
      />
    </main>
  );
}
