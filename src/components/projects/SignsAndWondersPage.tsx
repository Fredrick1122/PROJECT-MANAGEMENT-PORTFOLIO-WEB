import { useState, useCallback } from 'react';
import {
  Users,
  Calendar,
  Wallet,
  Truck,
  Bus,
  MessageSquare,
  CheckCircle2,
  ExternalLink,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import {
  PROJECTS,
  PROJECT_CRUSADE,
  ALL_CRUSADE_LIGHTBOX,
  type ScreenshotItem,
} from '../../data/portfolio';
import { sanitizeHref } from '../../lib/security';
import { ProjectShell } from '../ProjectShell';
import { ScreenshotFrame } from '../ScreenshotFrame';
import { LightboxModal } from '../LightboxModal';

interface SignsAndWondersPageProps {
  onNavigate: (path: string, section?: string) => void;
}

const SCOPE_ICONS = [
  Users,
  Calendar,
  Wallet,
  Truck,
  Bus,
  MessageSquare,
  CheckCircle2,
];

export function SignsAndWondersPage({ onNavigate }: SignsAndWondersPageProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openScreenshot = useCallback((item: ScreenshotItem) => {
    const idx = ALL_CRUSADE_LIGHTBOX.findIndex((entry) => entry.id === item.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  }, []);

  const currentProject = PROJECTS[3];
  const prevProject = PROJECTS[2];
  const nextProject = PROJECTS[0];

  const maxAttendance = Math.max(...PROJECT_CRUSADE.attendance.map((d) => d.count));

  return (
    <>
      <ProjectShell
        project={currentProject}
        role={PROJECT_CRUSADE.role}
        tools={PROJECT_CRUSADE.tools}
        keyFigures={PROJECT_CRUSADE.keyFigures}
        keyFiguresNote={PROJECT_CRUSADE.keyFiguresNote}
        objective={PROJECT_CRUSADE.objective}
        responsibilities={PROJECT_CRUSADE.responsibilities}
        challenge={PROJECT_CRUSADE.challenge}
        biggestChallengeOvercome={PROJECT_CRUSADE.biggestChallengeOvercome}
        approach={PROJECT_CRUSADE.approach}
        walkthroughTitle="Event overview & delivery evidence"
        walkthroughSubtitle="Real event media, committee governance, scope, nightly attendance, and follow-up discipline from First Love Church's 5-night crusade at Madina Estate Court Park."
        deliverablesHeading="Deliverables & outcomes"
        deliverables={PROJECT_CRUSADE.deliverables}
        limits={PROJECT_CRUSADE.limits}
        prevProject={prevProject}
        nextProject={nextProject}
        onNavigate={onNavigate}
      >
        <div className="space-y-16">
          {/* 1. Event Media & Video Link */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-ink">
                  01. Event highlights &amp; video
                </h3>
                <p className="mt-2 text-sm sm:text-[15px] text-ink-muted max-w-[65ch]">
                  Official crusade banner, attendance photograph, and live ministration from {PROJECT_CRUSADE.location} ({PROJECT_CRUSADE.eventDate}). Click any photo to expand full screen.
                </p>
              </div>
              <a
                href={sanitizeHref(PROJECT_CRUSADE.videoUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Watch on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {PROJECT_CRUSADE.screenshots.map((shot) => (
                <ScreenshotFrame key={shot.id} item={shot} onOpen={openScreenshot} compact />
              ))}
            </div>

            {/* Uploaded Event Highlight Video (no autoplay) */}
            <figure className="mt-6 bg-surface rounded-xl p-3 sm:p-4 border border-border">
              <div className="w-full rounded-[8px] overflow-hidden bg-surface-deep">
                <video
                  controls
                  preload="metadata"
                  poster={PROJECT_CRUSADE.screenshots[0].src}
                  className="w-full max-h-[520px] block bg-[#0E1230]"
                >
                  <source src={PROJECT_CRUSADE.videoFile} type="video/mp4" />
                  Your browser does not support embedded video playback.
                </video>
              </div>
              <figcaption className="mt-3 text-xs sm:text-sm text-ink-muted leading-relaxed">
                Signs &amp; Wonders Crusade 2026 — event highlight reel recorded at {PROJECT_CRUSADE.location}.
              </figcaption>
            </figure>
          </div>

          {/* 2. Scope */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-ink">
              02. Project scope
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-ink-muted max-w-[65ch]">
              Seven core coordination areas managed across five consecutive nights at Madina Estate Court Park.
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {PROJECT_CRUSADE.scopeItems.map((title, idx) => {
                const Icon = SCOPE_ICONS[idx % SCOPE_ICONS.length];
                return (
                  <div
                    key={title}
                    className="bg-surface rounded-xl border border-border p-5 flex items-center gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-lg bg-bg border border-border flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-secondary" aria-hidden="true" />
                    </div>
                    <div className="text-sm font-semibold text-ink leading-snug">
                      {title}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Four-Cluster Committee Structure */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-ink">
              03. Committee governance (21 committees)
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-ink-muted max-w-[65ch]">
              The 22-member Mission Control Committee oversaw 21 volunteer committees grouped into four functional clusters to keep ownership and reporting lines clear.
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {PROJECT_CRUSADE.clusters.map((cluster) => (
                <div
                  key={cluster.name}
                  className="bg-surface rounded-xl border border-border p-5 flex flex-col"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                    <h4 className="text-sm font-bold text-ink">
                      {cluster.name}
                    </h4>
                    <span className="text-xs font-semibold text-link tabular-nums shrink-0">
                      {cluster.count}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm text-ink/90">
                    {cluster.committees.map((committee) => (
                      <li key={committee} className="leading-snug">
                        {committee}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Nightly Attendance (Static bar chart from PDF Figure 11) */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-ink">
              04. Nightly attendance (2,638 total)
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-ink-muted max-w-[65ch]">
              Attendance grew every night of the crusade, rising 119% from opening night (349) to closing night (765).
            </p>
            <div className="mt-5 bg-surface rounded-xl border border-border p-6">
              <div className="space-y-4">
                {PROJECT_CRUSADE.attendance.map((entry, idx) => {
                  const pct = Math.round((entry.count / maxAttendance) * 100);
                  const isFinal = idx === PROJECT_CRUSADE.attendance.length - 1;
                  return (
                    <div key={entry.night} className="grid grid-cols-12 items-center gap-3">
                      <div className="col-span-4 sm:col-span-3 text-xs sm:text-sm font-medium text-ink tabular-nums">
                        {entry.night}{' '}
                        <span className="text-ink-muted font-normal">
                          · {entry.date}
                        </span>
                      </div>
                      <div className="col-span-6 sm:col-span-7 h-7 rounded-md bg-bg overflow-hidden border border-border">
                        <div
                          className={`h-full rounded-md ${
                            isFinal
                              ? 'bg-highlight'
                              : 'bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB]'
                          }`}
                          style={{ width: `${pct}%` }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="col-span-2 text-right text-sm font-bold text-ink tabular-nums">
                        {entry.count}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5. Escalation Rules Applied */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-ink">
              05. Escalation rules applied
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-ink-muted max-w-[65ch]">
              Follow-up rules run manually by the Programme Manager against the ClickUp tracker (not as native ClickUp automations).
            </p>
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              {PROJECT_CRUSADE.escalationRules.map((rule, idx) => (
                <div
                  key={idx}
                  className="bg-surface rounded-xl border border-border p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-highlight">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Rule 0{idx + 1}</span>
                  </div>
                  <div className="text-sm">
                    <div className="text-[11px] font-semibold text-secondary uppercase tracking-wide">
                      When
                    </div>
                    <p className="mt-1 text-ink-muted leading-snug">{rule.when}</p>
                  </div>
                  <div className="text-sm pt-2 border-t border-border">
                    <div className="text-[11px] font-semibold text-link uppercase tracking-wide">
                      Then
                    </div>
                    <p className="mt-1 text-ink leading-snug">{rule.then}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ProjectShell>

      <LightboxModal
        items={ALL_CRUSADE_LIGHTBOX}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
