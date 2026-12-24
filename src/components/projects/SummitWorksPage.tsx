import {
  FileText,
  Layers,
  Calendar,
  GitBranch,
  ShieldAlert,
  Wallet,
  Users,
  BarChart3,
  ArrowRight,
  Info,
} from 'lucide-react';
import { PROJECTS, PROJECT_SUMMIT } from '../../data/portfolio';
import { ProjectShell } from '../ProjectShell';

interface SummitWorksPageProps {
  onNavigate: (path: string, section?: string) => void;
}

const SCOPE_ICONS = {
  charter: FileText,
  wbs: Layers,
  schedule: Calendar,
  dependencies: GitBranch,
  risk: ShieldAlert,
  budget: Wallet,
  committees: Users,
  dashboards: BarChart3,
} as const;

export function SummitWorksPage({ onNavigate }: SummitWorksPageProps) {
  const currentProject = PROJECTS[2];
  const prevProject = PROJECTS[1];
  const nextProject = PROJECTS[3];

  return (
    <ProjectShell
      project={currentProject}
      role={PROJECT_SUMMIT.role}
      tools={PROJECT_SUMMIT.tools}
      keyFigures={PROJECT_SUMMIT.keyFigures}
      keyFiguresNote={`Scheduled for ${PROJECT_SUMMIT.eventDate} in ${PROJECT_SUMMIT.location}. Specific milestone names, risk entries, and itemized budget lines are intentionally omitted because they were not included in the source submission.`}
      objective={PROJECT_SUMMIT.objective}
      responsibilities={PROJECT_SUMMIT.responsibilities}
      challenge={PROJECT_SUMMIT.challenge}
      biggestChallengeOvercome={PROJECT_SUMMIT.biggestChallengeOvercome}
      approach={PROJECT_SUMMIT.approach}
      walkthroughTitle="Scope & planning sequence"
      walkthroughSubtitle="Overview of the documented project scope and the five core planning actions executed for this portfolio case study."
      deliverablesHeading="Deliverables"
      deliverables={PROJECT_SUMMIT.deliverables}
      limits={PROJECT_SUMMIT.limits}
      prevProject={prevProject}
      nextProject={nextProject}
      onNavigate={onNavigate}
    >
      <div className="space-y-14">
        {/* Notice that no summit screenshots were attached */}
        <div className="bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl p-5 flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          <Info className="w-5 h-5 text-teal-text dark:text-teal-accent shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            No SummitWorks screenshot files (<code className="text-xs bg-surface-muted dark:bg-[#0b101d] px-1.5 py-0.5 rounded">summit-*.jpg</code>) were attached. Rather than fabricating a Gantt chart, milestone names, individual risks, or budget lines, this page presents the verified scope and planning sequence directly from the case study record.
          </p>
        </div>

        {/* Scope Icon Cards */}
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
            Project scope
          </h3>
          <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
            Eight planning workstream components documented for the March 25, 2027 conference in Accra.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {PROJECT_SUMMIT.scopeItems.map((item) => {
              const Icon = SCOPE_ICONS[item.key as keyof typeof SCOPE_ICONS] ?? FileText;
              return (
                <div
                  key={item.key}
                  className="bg-white dark:bg-navy-card rounded-xl border border-slate-200 dark:border-white/10 p-5 flex items-center gap-3.5"
                >
                  <div className="w-10 h-10 rounded-lg bg-surface-muted dark:bg-[#0b101d] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-teal-text dark:text-teal-accent" aria-hidden="true" />
                  </div>
                  <div className="text-sm font-semibold text-navy dark:text-white leading-snug">
                    {item.title}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions Process Graphic */}
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
            Key planning actions
          </h3>
          <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
            Five core actions taken to bring schedule, dependencies, risks, and dashboards into one ClickUp project plan.
          </p>

          <div className="mt-6 bg-navy rounded-xl p-6 sm:p-7 border border-white/10">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-stretch">
              {PROJECT_SUMMIT.actionSteps.map((action, idx) => (
                <div
                  key={action.step}
                  className="bg-navy-card border border-white/10 rounded-[10px] p-4 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-7 h-7 rounded-full bg-purple-accent text-white text-xs font-semibold flex items-center justify-center tabular-nums"
                      aria-hidden="true"
                    >
                      {action.step}
                    </span>
                    {idx < PROJECT_SUMMIT.actionSteps.length - 1 && (
                      <ArrowRight
                        className="hidden md:block w-4 h-4 text-teal-accent shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-4 text-sm font-medium text-white leading-snug">
                    {action.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ProjectShell>
  );
}
