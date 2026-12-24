import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Info, Download } from 'lucide-react';
import type { KeyFigure, ProjectSummary } from '../data/portfolio';
import { sanitizeHref } from '../lib/security';

interface ProjectShellProps {
  project: ProjectSummary;
  role: string;
  tools: string[];
  keyFigures: KeyFigure[];
  keyFiguresNote?: string;
  objective: string;
  responsibilities: string[];
  challenge: string;
  biggestChallengeOvercome?: string;
  approach: string;
  walkthroughTitle?: string;
  walkthroughSubtitle?: string;
  children: ReactNode;
  deliverablesHeading: string;
  deliverables: string[];
  limits: string[];
  prevProject: ProjectSummary;
  nextProject: ProjectSummary;
  onNavigate: (path: string, section?: string) => void;
}

export function ProjectShell({
  project,
  role,
  tools,
  keyFigures,
  keyFiguresNote,
  objective,
  responsibilities,
  challenge,
  biggestChallengeOvercome,
  approach,
  walkthroughTitle = 'Visual walkthrough',
  walkthroughSubtitle,
  children,
  deliverablesHeading,
  deliverables,
  limits,
  prevProject,
  nextProject,
  onNavigate,
}: ProjectShellProps) {
  return (
    <main>
      {/* Project Header (Navy #0E1424) */}
      <section className="bg-navy text-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-14 sm:pt-12 sm:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <a
              href="/#projects"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/', 'projects');
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-teal-accent hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to projects</span>
            </a>

            {project.caseStudyPdf && (
              <a
                href={sanitizeHref(project.caseStudyPdf.url)}
                download={project.caseStudyPdf.filename}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6] whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download case study (PDF)</span>
              </a>
            )}
          </div>

          <div className="mt-8 max-w-3xl">
            <div className="text-xs sm:text-sm font-medium text-purple-accent tracking-wide">
              <span className="text-[#a599f5]">{project.label}</span>
              <span className="mx-2 text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-300">{project.dateLabel}</span>
            </div>

            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.14] text-balance">
              {project.title}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-[62ch]">
              {project.oneLineSummary}
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-6 text-sm">
            <div className="sm:col-span-6">
              <div className="text-xs text-slate-400">Role</div>
              <div className="mt-1 font-medium text-white">{role}</div>
            </div>
            <div className="sm:col-span-6">
              <div className="text-xs text-slate-400">Tools &amp; methods</div>
              <div className="mt-1 font-medium text-slate-200 leading-relaxed">
                {tools.join(' · ')}
              </div>
            </div>
          </div>

          {/* Key Figures Band */}
          <div
            className={`mt-10 grid grid-cols-2 gap-3 sm:gap-4 ${
              keyFigures.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5'
            }`}
          >
            {keyFigures.map((fig) => (
              <div
                key={fig.label}
                className="bg-navy-card border border-white/10 rounded-xl p-4 sm:p-5 flex flex-col justify-between"
              >
                <div className="text-2xl sm:text-[26px] font-bold tracking-tight text-amber-accent tabular-nums">
                  {fig.value}
                </div>
                <div className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-snug">
                  {fig.label}
                </div>
                {fig.sampleNote && (
                  <div className="mt-2 text-[11px] font-medium text-slate-400">
                    {fig.sampleNote}
                  </div>
                )}
              </div>
            ))}
          </div>

          {keyFiguresNote && (
            <p className="mt-4 text-xs sm:text-sm text-slate-300 flex items-start gap-2 max-w-3xl">
              <Info className="w-4 h-4 text-amber-accent shrink-0 mt-0.5" aria-hidden="true" />
              <span>{keyFiguresNote}</span>
            </p>
          )}
        </div>
      </section>

      {/* Core Case Study Sections */}
      <section className="bg-white dark:bg-[#0b101d] border-b border-slate-200/80 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
            <div className="md:col-span-6">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-navy dark:text-white">
                Objective
              </h2>
              <p className="mt-3 text-base text-slate-700 dark:text-slate-200 leading-relaxed max-w-[60ch]">
                {objective}
              </p>
            </div>
            <div className="md:col-span-6">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-navy dark:text-white">
                Challenge
              </h2>
              <p className="mt-3 text-base text-slate-700 dark:text-slate-200 leading-relaxed max-w-[60ch]">
                {challenge}
              </p>
              {biggestChallengeOvercome && (
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/10">
                  <div className="text-xs font-semibold text-teal-text dark:text-teal-accent">
                    Biggest challenge overcome
                  </div>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {biggestChallengeOvercome}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-10 border-t border-slate-200/80 dark:border-white/10 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
            <div className="md:col-span-7">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-navy dark:text-white">
                My responsibilities
              </h2>
              <ul className="mt-4 space-y-3 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
                {responsibilities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span
                      className="w-6 h-6 rounded-md bg-purple-accent text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums"
                      aria-hidden="true"
                    >
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-5">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-navy dark:text-white">
                Approach
              </h2>
              <p className="mt-3 text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                {approach}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Walkthrough Slot */}
      <section className="bg-surface-muted dark:bg-[#11182b] border-b border-slate-200/80 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy dark:text-white text-balance">
              {walkthroughTitle}
            </h2>
            {walkthroughSubtitle && (
              <p className="mt-3 text-base text-slate-secondary dark:text-slate-300 leading-relaxed">
                {walkthroughSubtitle}
              </p>
            )}
          </div>
          {children}
        </div>
      </section>

      {/* Deliverables & Limits */}
      <section className="bg-white dark:bg-[#0b101d]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-bold tracking-tight text-navy dark:text-white">
                {deliverablesHeading}
              </h2>
              <ul className="mt-5 space-y-3.5 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
                {deliverables.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-5 h-5 text-teal-text dark:text-teal-accent shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-surface-muted dark:bg-navy-card rounded-xl border border-slate-200/90 dark:border-white/10 p-6 sm:p-7">
                <h2 className="text-lg font-bold tracking-tight text-navy dark:text-white">
                  What this does not claim
                </h2>
                <ul className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {limits.map((limit, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Info
                        className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{limit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Previous / Next project navigation */}
          <nav
            aria-label="Project navigation"
            className="mt-16 pt-8 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <a
              href={prevProject.route}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(prevProject.route);
              }}
              className="group bg-surface-muted/60 dark:bg-navy-card/70 hover:bg-surface-muted dark:hover:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl p-5 flex items-center gap-4"
            >
              <ArrowLeft
                className="w-5 h-5 text-teal-text dark:text-teal-accent shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="text-xs text-slate-secondary dark:text-slate-300">Previous project</div>
                <div className="mt-0.5 text-sm sm:text-base font-semibold text-navy dark:text-white truncate">
                  {prevProject.shortTitle}
                </div>
              </div>
            </a>

            <a
              href={nextProject.route}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(nextProject.route);
              }}
              className="group bg-surface-muted/60 dark:bg-navy-card/70 hover:bg-surface-muted dark:hover:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl p-5 flex items-center justify-end gap-4 text-right"
            >
              <div className="min-w-0">
                <div className="text-xs text-slate-secondary dark:text-slate-300">Next project</div>
                <div className="mt-0.5 text-sm sm:text-base font-semibold text-navy dark:text-white truncate">
                  {nextProject.shortTitle}
                </div>
              </div>
              <ArrowRight
                className="w-5 h-5 text-teal-text dark:text-teal-accent shrink-0"
                aria-hidden="true"
              />
            </a>
          </nav>
        </div>
      </section>
    </main>
  );
}
