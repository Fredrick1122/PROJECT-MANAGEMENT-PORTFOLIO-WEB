import { useState, useCallback } from 'react';
import {
  PROJECTS,
  PROJECT_HUB,
  ALL_HUB_LIGHTBOX,
  type ScreenshotItem,
} from '../../data/portfolio';
import { ProjectShell } from '../ProjectShell';
import { ScreenshotFrame } from '../ScreenshotFrame';
import { LightboxModal } from '../LightboxModal';

interface ClientOperationsHubPageProps {
  onNavigate: (path: string, section?: string) => void;
}

export function ClientOperationsHubPage({ onNavigate }: ClientOperationsHubPageProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openScreenshot = useCallback((item: ScreenshotItem) => {
    const idx = ALL_HUB_LIGHTBOX.findIndex((entry) => entry.id === item.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  }, []);

  const currentProject = PROJECTS[0];
  const prevProject = PROJECTS[3];
  const nextProject = PROJECTS[1];

  return (
    <>
      <ProjectShell
        project={currentProject}
        role={PROJECT_HUB.role}
        tools={PROJECT_HUB.tools}
        keyFigures={PROJECT_HUB.keyFigures}
        keyFiguresNote={PROJECT_HUB.sampleDataDisclaimer}
        objective={PROJECT_HUB.objective}
        responsibilities={PROJECT_HUB.responsibilities}
        challenge={PROJECT_HUB.challenge}
        approach={PROJECT_HUB.approach}
        walkthroughTitle="Workspace walkthrough"
        walkthroughSubtitle="Real ClickUp configuration screenshots framed in navy. Click any screenshot to inspect it full screen."
        deliverablesHeading="Results & deliverables"
        deliverables={PROJECT_HUB.deliverables}
        limits={PROJECT_HUB.limits}
        prevProject={prevProject}
        nextProject={nextProject}
        onNavigate={onNavigate}
      >
        <div className="space-y-16">
          {/* 1. Management Dashboard */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              01. Management dashboard
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Onboarding count, open sales pipeline ($8,600 sample data), agreed project value ($1,800 sample data), project register, and upcoming delivery tasks consolidated in one ClickUp view.
            </p>
            <div className="mt-5">
              {PROJECT_HUB.screenshots.dashboard.map((shot) => (
                <ScreenshotFrame key={shot.id} item={shot} onOpen={openScreenshot} />
              ))}
            </div>
          </div>

          {/* 2. Leads Pipeline */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              02. Leads pipeline
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Six pipeline stages tracking every inquiry from initial capture through won or lost outcome. BrightPath Academy (sample data) links directly to its onboarding and delivery records.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-medium text-navy dark:text-white">
              {PROJECT_HUB.pipelineStages.map((stage, i) => (
                <span key={stage} className="inline-flex items-center gap-2">
                  {i > 0 && <span className="text-slate-400" aria-hidden="true">→</span>}
                  <span className="px-2.5 py-1 rounded-md bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10">
                    {stage}
                  </span>
                </span>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ScreenshotFrame
                  item={PROJECT_HUB.screenshots.pipeline[0]}
                  onOpen={openScreenshot}
                />
              </div>
              <div className="lg:col-span-4">
                <ScreenshotFrame
                  item={PROJECT_HUB.screenshots.pipeline[1]}
                  onOpen={openScreenshot}
                  compact
                />
              </div>
            </div>
          </div>

          {/* 3. Onboarding Tracker & Seven-Step Checklist */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              03. Onboarding tracker &amp; seven-step checklist
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Moves each new client through six onboarding statuses, pairing custom client and service fields with a standardized seven-step checklist.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-medium text-navy dark:text-white">
              {PROJECT_HUB.onboardingStatuses.map((status, i) => (
                <span key={status} className="inline-flex items-center gap-2">
                  {i > 0 && <span className="text-slate-400" aria-hidden="true">→</span>}
                  <span className="px-2.5 py-1 rounded-md bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10">
                    {status}
                  </span>
                </span>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ScreenshotFrame
                  item={PROJECT_HUB.screenshots.onboarding[0]}
                  onOpen={openScreenshot}
                />
              </div>
              <div className="lg:col-span-4">
                <ScreenshotFrame
                  item={PROJECT_HUB.screenshots.onboarding[1]}
                  onOpen={openScreenshot}
                  compact
                />
              </div>
            </div>

            {/* Exact 7 steps from Client_Operations_Hub_Portfolio.pdf page 9 */}
            <div className="mt-6 bg-white dark:bg-navy-card rounded-xl border border-slate-200 dark:border-white/10 p-6">
              <h4 className="text-sm font-semibold text-teal-text dark:text-teal-accent">
                Seven-step onboarding checklist (from workspace configuration)
              </h4>
              <ol className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-navy dark:text-slate-100">
                {PROJECT_HUB.onboardingChecklist.map((step, i) => (
                  <li key={step} className="flex items-start gap-3">
                    <span
                      className="w-6 h-6 rounded-full bg-purple-accent text-white text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums"
                      aria-hidden="true"
                    >
                      {i + 1}
                    </span>
                    <span className="pt-0.5 leading-snug">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* 4. Delivery Timeline */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              04. Delivery timeline with eight dependent subtasks
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Active Client Projects timeline sequenced with dependencies for the illustrative BrightPath Academy website development project (due December 22, 2026; $1,800 sample value).
            </p>
            <div className="mt-5">
              {PROJECT_HUB.screenshots.delivery.map((shot) => (
                <ScreenshotFrame key={shot.id} item={shot} onOpen={openScreenshot} />
              ))}
            </div>
            <div className="mt-5 bg-white dark:bg-navy-card rounded-xl border border-slate-200 dark:border-white/10 p-6">
              <h4 className="text-sm font-semibold text-teal-text dark:text-teal-accent">
                Eight sequenced delivery subtasks
              </h4>
              <ol className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                {PROJECT_HUB.deliverySubtasks.map((task, i) => (
                  <li key={task} className="flex items-start gap-2.5">
                    <span className="font-semibold text-purple-accent tabular-nums shrink-0">
                      {i + 1}.
                    </span>
                    <span>{task}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* 5. Two Automations */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              05. Two onboarding automations
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Status transitions automatically set follow-up timing and add team reminders so handovers are not left to memory.
            </p>
            <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
              {PROJECT_HUB.screenshots.automations.map((shot) => (
                <ScreenshotFrame key={shot.id} item={shot} onOpen={openScreenshot} />
              ))}
            </div>
          </div>

          {/* 6. SOP Library */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              06. SOP library (three procedures, version 1.0)
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Standard operating procedures live beside the work they govern. Each SOP is version 1.0, carries an 8 of 8 completed quality checklist, and is currently marked In Review with formal approval pending.
            </p>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              {PROJECT_HUB.sops.map((sop) => (
                <div
                  key={sop.id}
                  className="bg-white dark:bg-navy-card rounded-xl border border-slate-200 dark:border-white/10 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs font-medium text-purple-accent dark:text-[#a599f5] tabular-nums">
                      {sop.id} · v{sop.version}
                    </div>
                    <h4 className="mt-2 text-sm font-semibold text-navy dark:text-white leading-snug">
                      {sop.title}
                    </h4>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10 text-xs text-slate-secondary dark:text-slate-300">
                    Status: <span className="font-semibold text-navy dark:text-white">{sop.status}</span> · Formal approval pending
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-5">
              <ScreenshotFrame
                item={PROJECT_HUB.screenshots.sops[0]}
                onOpen={openScreenshot}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
                {PROJECT_HUB.screenshots.sops.slice(1).map((shot) => (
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
        </div>
      </ProjectShell>

      <LightboxModal
        items={ALL_HUB_LIGHTBOX}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
