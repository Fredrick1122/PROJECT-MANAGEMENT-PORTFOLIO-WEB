import { useState, useCallback } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  PROJECTS,
  PROJECT_NEXUS,
  ALL_NEXUS_LIGHTBOX,
  type ScreenshotItem,
} from '../../data/portfolio';
import { ProjectShell } from '../ProjectShell';
import { ScreenshotFrame } from '../ScreenshotFrame';
import { LightboxModal } from '../LightboxModal';

interface NexusTechPageProps {
  onNavigate: (path: string, section?: string) => void;
}

export function NexusTechPage({ onNavigate }: NexusTechPageProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openScreenshot = useCallback((item: ScreenshotItem) => {
    const idx = ALL_NEXUS_LIGHTBOX.findIndex((entry) => entry.id === item.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  }, []);

  const currentProject = PROJECTS[1];
  const prevProject = PROJECTS[0];
  const nextProject = PROJECTS[2];

  return (
    <>
      <ProjectShell
        project={currentProject}
        role={PROJECT_NEXUS.role}
        tools={PROJECT_NEXUS.tools}
        keyFigures={PROJECT_NEXUS.keyFigures}
        objective={PROJECT_NEXUS.objective}
        responsibilities={PROJECT_NEXUS.responsibilities}
        challenge={PROJECT_NEXUS.challenge}
        approach={PROJECT_NEXUS.approach}
        walkthroughTitle="Workspace walkthrough"
        walkthroughSubtitle="Real ClickUp screenshots showing dashboards, Agile architecture, backlog, sprint board, dependency tracking, and automation validation."
        deliverablesHeading="Results & deliverables"
        deliverables={PROJECT_NEXUS.deliverables}
        limits={PROJECT_NEXUS.limits}
        prevProject={prevProject}
        nextProject={nextProject}
        onNavigate={onNavigate}
      >
        <div className="space-y-16">
          {/* 1. Executive Dashboard */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              01. Executive dashboard
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Single-screen reporting showing 16 total tasks (15 open, 1 completed, 1 overdue), status and priority charts, due tasks, and written project health context.
            </p>
            <div className="mt-5">
              {PROJECT_NEXUS.screenshots.dashboard.map((shot) => (
                <ScreenshotFrame key={shot.id} item={shot} onOpen={openScreenshot} />
              ))}
            </div>
          </div>

          {/* 2. Workload and Priorities */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              02. Workload and priorities
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Status breakdown across 16 tasks (8 To Do, 5 Backlog, 1 In Progress, 1 In Review, 1 Done) alongside priority distribution (1 Urgent, 4 High, 1 Normal).
            </p>
            <div className="mt-5">
              {PROJECT_NEXUS.screenshots.workload.map((shot) => (
                <ScreenshotFrame key={shot.id} item={shot} onOpen={openScreenshot} />
              ))}
            </div>
          </div>

          {/* 3. Health Report (AMBER) */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              03. Health report &amp; priority tasks
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Overall status is manually assessed as <span className="font-semibold text-navy dark:text-white">AMBER — At Risk</span> in a Notes card because a database access delay threatens the Sprint 1 goal.
            </p>
            <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5">
                <ScreenshotFrame
                  item={PROJECT_NEXUS.screenshots.health[0]}
                  onOpen={openScreenshot}
                  compact
                />
              </div>
              <div className="lg:col-span-7 space-y-5">
                {PROJECT_NEXUS.screenshots.health.slice(1).map((shot) => (
                  <ScreenshotFrame
                    key={shot.id}
                    item={shot}
                    onOpen={openScreenshot}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 4. Architecture Cards */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              04. System architecture
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Four connected ClickUp layers keep product planning, engineering execution, reporting, and delivery controls aligned.
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {PROJECT_NEXUS.architectureCards.map((card) => (
                <div
                  key={card.title}
                  className="bg-white dark:bg-navy-card rounded-xl border border-slate-200 dark:border-white/10 p-5 flex flex-col"
                >
                  <span
                    className="w-7 h-7 rounded-full bg-purple-accent text-white text-xs font-semibold flex items-center justify-center tabular-nums"
                    aria-hidden="true"
                  >
                    {card.number}
                  </span>
                  <h4 className="mt-4 text-base font-semibold text-navy dark:text-white">
                    {card.title}
                  </h4>
                  <p className="mt-2 text-sm text-slate-secondary dark:text-slate-300 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Workflow Stepper */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              05. Delivery workflow
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Six stages guiding product work from backlog classification through sprint execution and stakeholder reporting.
            </p>
            <div className="mt-5 bg-navy rounded-xl p-5 sm:p-6 border border-white/10">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                {PROJECT_NEXUS.workflowSteps.map((item, idx) => (
                  <div
                    key={item.step}
                    className="relative bg-navy-card border border-white/10 rounded-[10px] p-4 flex flex-col"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-purple-accent tabular-nums">
                        <span className="text-[#a599f5]">Step {idx + 1}</span>
                      </span>
                      {idx < PROJECT_NEXUS.workflowSteps.length - 1 && (
                        <ArrowRight
                          className="hidden lg:block w-3.5 h-3.5 text-teal-accent shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="mt-2 text-sm font-semibold text-white">
                      {item.step}
                    </div>
                    <div className="mt-1 text-xs text-slate-300 leading-snug">
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 6. Product Backlog */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              06. Product backlog (5 items, 18 Story Points)
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Work items are categorized by type (Feature, Bug, Improvement, Technical Debt), prioritized, and estimated prior to sprint commitment.
            </p>
            <div className="mt-5">
              {PROJECT_NEXUS.screenshots.backlog.map((shot) => (
                <ScreenshotFrame key={shot.id} item={shot} onOpen={openScreenshot} />
              ))}
            </div>
          </div>

          {/* 7. Sprint Board & Dependency */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
                07. Sprint board
              </h3>
              <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300">
                Sprint 1 board structured across To Do, In Progress, In Review, and Done, displaying Story Points on each task card.
              </p>
              <div className="mt-5">
                {PROJECT_NEXUS.screenshots.sprintBoard.map((shot) => (
                  <ScreenshotFrame key={shot.id} item={shot} onOpen={openScreenshot} />
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
                08. Dependency visibility
              </h3>
              <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300">
                Build registration API is explicitly marked as waiting on database access provisioning.
              </p>
              <div className="mt-5">
                {PROJECT_NEXUS.screenshots.dependency.map((shot) => (
                  <ScreenshotFrame key={shot.id} item={shot} onOpen={openScreenshot} />
                ))}
              </div>
            </div>
          </div>

          {/* 9. Automation Setup & Test Notifications */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              09. Automation setup &amp; test notifications
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Two ClickUp automations configured on Sprint Planning, accompanied by test notification evidence showing ClickBot assignment and reminder comments.
            </p>
            <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
              {PROJECT_NEXUS.screenshots.automations.map((shot) => (
                <ScreenshotFrame
                  key={shot.id}
                  item={shot}
                  onOpen={openScreenshot}
                  compact
                />
              ))}
            </div>
          </div>
        </div>
      </ProjectShell>

      <LightboxModal
        items={ALL_NEXUS_LIGHTBOX}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
