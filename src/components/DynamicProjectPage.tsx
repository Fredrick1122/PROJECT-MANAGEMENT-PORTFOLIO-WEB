import { useState } from 'react';
import type { ProjectRecord } from '../types/content';
import { ScreenshotFrame } from './ScreenshotFrame';
import { LightboxModal } from './LightboxModal';
import { ProjectShell } from './ProjectShell';
import type { ScreenshotItem } from '../data/portfolio';

interface DynamicProjectPageProps {
  project: ProjectRecord;
  prevProject: ProjectRecord;
  nextProject: ProjectRecord;
  onNavigate: (path: string, section?: string) => void;
}

export function DynamicProjectPage({
  project,
  prevProject,
  nextProject,
  onNavigate,
}: DynamicProjectPageProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const lightboxItems: ScreenshotItem[] = project.screenshots.map((s) => ({
    id: s.id,
    src: s.imageUrl,
    alt: s.alt,
    caption: s.caption,
    note: s.note || undefined,
  }));

  const toSummary = (p: ProjectRecord) => ({
    id: p.slug as 'client-operations-hub' | 'nexustech' | 'summitworks',
    route: `/projects/${p.slug}` as '/projects/client-operations-hub',
    label: p.label,
    dateLabel: p.dateLabel,
    title: p.title,
    shortTitle: p.shortTitle,
    oneLineSummary: p.oneLineSummary,
    toolTags: p.toolTags,
    categories: p.categories as ('ClickUp' | 'Agile' | 'Event planning')[],
    coverImage: p.coverImageUrl ?? undefined,
    coverAlt: p.coverImageAlt,
    caseStudyPdf:
      p.caseStudyPdfUrl && p.caseStudyPdfFilename
        ? { url: p.caseStudyPdfUrl, filename: p.caseStudyPdfFilename }
        : undefined,
  });

  return (
    <>
      <ProjectShell
        project={toSummary(project)}
        role={project.role}
        tools={project.tools}
        keyFigures={project.keyFigures}
        keyFiguresNote={project.keyFiguresNote || undefined}
        objective={project.objective}
        responsibilities={project.responsibilities}
        challenge={project.challenge}
        biggestChallengeOvercome={project.biggestChallengeOvercome || undefined}
        approach={project.approach}
        walkthroughTitle={project.walkthroughTitle}
        walkthroughSubtitle={project.walkthroughSubtitle || undefined}
        deliverablesHeading={project.deliverablesHeading || 'Deliverables'}
        deliverables={project.deliverables}
        limits={project.limits}
        prevProject={toSummary(prevProject)}
        nextProject={toSummary(nextProject)}
        onNavigate={(path, section) => onNavigate(path, section)}
      >
        {lightboxItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {lightboxItems.map((item, idx) => (
              <ScreenshotFrame
                key={item.id}
                item={item}
                onOpen={() => setLightboxIdx(idx)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-navy-card rounded-xl border border-slate-200 dark:border-white/10 p-6 text-sm text-slate-secondary dark:text-slate-300">
            No screenshots are attached to this project yet.
          </div>
        )}
      </ProjectShell>

      <LightboxModal
        items={lightboxItems}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(next) => setLightboxIdx(next)}
      />
    </>
  );
}
