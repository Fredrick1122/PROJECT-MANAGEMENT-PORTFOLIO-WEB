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
        <div className="bg-surface border border-border rounded-xl p-5 flex items-start gap-3 text-sm text-ink/90 leading-relaxed">
          <Info className="w-5 h-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            No SummitWorks screenshot files (<code className="text-xs bg-bg border border-border px-1.5 py-0.5 rounded text-ink">summit-*.jpg</code>) were attached. Rather than fabricating a Gantt chart, milestone names, individual risks, or budget lines, this page presents the verified scope and planning sequence directly from the case study record.
          </p>
        </div>

        {/* Scope Icon Cards */}
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-ink">
            Project scope
          </h3>
          <p className="mt-2 text-sm sm:text-[15px] text-ink-muted max-w-[65ch]">
            Eight planning workstream components documented for the March 25, 2027 conference in Accra.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {PROJECT_SUMMIT.scopeItems.map((item) => {
              const Icon = SCOPE_ICONS[item.key as keyof typeof SCOPE_ICONS] ?? FileText;
              return (
                <div
                  key={item.key}
                  className="bg-surface rounded-xl border border-border p-5 flex items-center gap-3.5"
                >
                  <div className="w-10 h-10 rounded-lg bg-bg border border-border flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-secondary" aria-hidden="true" />
                  </div>
                  <div className="text-sm font-semibold text-ink leading-snug">
                    {item.title}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions Process Graphic */}
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-ink">
            Key planning actions
          </h3>
          <p className="mt-2 text-sm sm:text-[15px] text-ink-muted max-w-[65ch]">
            Five core actions taken to bring schedule, dependencies, risks, and dashboards into one ClickUp project plan.
          </p>

          <div className="mt-6 bg-surface-deep rounded-xl p-6 sm:p-7 border border-border">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-stretch">
              {PROJECT_SUMMIT.actionSteps.map((action, idx) => (
                <div
                  key={action.step}
                  className="bg-surface border border-border rounded-[10px] p-4 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-7 h-7 rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-xs font-bold flex items-center justify-center tabular-nums"
                      aria-hidden="true"
                    >
                      {action.step}
                    </span>
                    {idx < PROJECT_SUMMIT.actionSteps.length - 1 && (
                      <ArrowRight
                        className="hidden md:block w-4 h-4 text-secondary shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-4 text-sm font-medium text-ink leading-snug">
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
