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
                <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
                  01. Event highlights &amp; video
                </h3>
                <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
                  Official crusade banner, attendance photograph, and live ministration from {PROJECT_CRUSADE.location} ({PROJECT_CRUSADE.eventDate}). Click any photo to expand full screen.
                </p>
              </div>
              <a
                href={sanitizeHref(PROJECT_CRUSADE.videoUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[10px] bg-navy dark:bg-teal-accent text-white dark:text-navy text-sm font-semibold hover:bg-teal-text dark:hover:bg-[#56cfd6] whitespace-nowrap shrink-0 self-start sm:self-auto"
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
            <figure className="mt-6 bg-navy-card rounded-xl p-3 sm:p-4 border border-white/10">
              <div className="w-full rounded-[8px] overflow-hidden bg-[#0b0f1c]">
                <video
                  controls
                  preload="metadata"
                  poster={PROJECT_CRUSADE.screenshots[0].src}
                  className="w-full max-h-[520px] block bg-black"
                >
                  <source src={PROJECT_CRUSADE.videoFile} type="video/mp4" />
                  Your browser does not support embedded video playback.
                </video>
              </div>
              <figcaption className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                Signs &amp; Wonders Crusade 2026 — event highlight reel recorded at {PROJECT_CRUSADE.location}.
              </figcaption>
            </figure>
          </div>

          {/* 2. Scope */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              02. Project scope
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Seven core coordination areas managed across five consecutive nights at Madina Estate Court Park.
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {PROJECT_CRUSADE.scopeItems.map((title, idx) => {
                const Icon = SCOPE_ICONS[idx % SCOPE_ICONS.length];
                return (
                  <div
                    key={title}
                    className="bg-white dark:bg-navy-card rounded-xl border border-slate-200 dark:border-white/10 p-5 flex items-center gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-lg bg-surface-muted dark:bg-[#0b101d] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-teal-text dark:text-teal-accent" aria-hidden="true" />
                    </div>
                    <div className="text-sm font-semibold text-navy dark:text-white leading-snug">
                      {title}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Four-Cluster Committee Structure */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              03. Committee governance (21 committees)
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              The 22-member Mission Control Committee oversaw 21 volunteer committees grouped into four functional clusters to keep ownership and reporting lines clear.
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {PROJECT_CRUSADE.clusters.map((cluster) => (
                <div
                  key={cluster.name}
                  className="bg-white dark:bg-navy-card rounded-xl border border-slate-200 dark:border-white/10 p-5 flex flex-col"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/10">
                    <h4 className="text-sm font-bold text-navy dark:text-white">
                      {cluster.name}
                    </h4>
                    <span className="text-xs font-semibold text-purple-accent dark:text-[#a599f5] tabular-nums shrink-0">
                      {cluster.count}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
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
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              04. Nightly attendance (2,638 total)
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Attendance grew every night of the crusade, rising 119% from opening night (349) to closing night (765).
            </p>
            <div className="mt-5 bg-white dark:bg-navy-card rounded-xl border border-slate-200 dark:border-white/10 p-6">
              <div className="space-y-4">
                {PROJECT_CRUSADE.attendance.map((entry, idx) => {
                  const pct = Math.round((entry.count / maxAttendance) * 100);
                  const isFinal = idx === PROJECT_CRUSADE.attendance.length - 1;
                  return (
                    <div key={entry.night} className="grid grid-cols-12 items-center gap-3">
                      <div className="col-span-4 sm:col-span-3 text-xs sm:text-sm font-medium text-navy dark:text-white tabular-nums">
                        {entry.night}{' '}
                        <span className="text-slate-secondary dark:text-slate-400 font-normal">
                          · {entry.date}
                        </span>
                      </div>
                      <div className="col-span-6 sm:col-span-7 h-7 rounded-md bg-surface-muted dark:bg-[#0b101d] overflow-hidden border border-slate-200/70 dark:border-white/10">
                        <div
                          className={`h-full rounded-md ${
                            isFinal ? 'bg-amber-accent' : 'bg-navy dark:bg-teal-accent'
                          }`}
                          style={{ width: `${pct}%` }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="col-span-2 text-right text-sm font-bold text-navy dark:text-white tabular-nums">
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
            <h3 className="text-lg sm:text-xl font-bold text-navy dark:text-white">
              05. Escalation rules applied
            </h3>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-secondary dark:text-slate-300 max-w-[65ch]">
              Follow-up rules run manually by the Programme Manager against the ClickUp tracker (not as native ClickUp automations).
            </p>
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              {PROJECT_CRUSADE.escalationRules.map((rule, idx) => (
                <div
                  key={idx}
                  className="bg-navy rounded-xl border border-white/10 p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-accent">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Rule 0{idx + 1}</span>
                  </div>
                  <div className="text-sm">
                    <div className="text-[11px] font-semibold text-teal-accent uppercase tracking-wide">
                      When
                    </div>
                    <p className="mt-1 text-slate-200 leading-snug">{rule.when}</p>
                  </div>
                  <div className="text-sm pt-2 border-t border-white/10">
                    <div className="text-[11px] font-semibold text-[#a599f5] uppercase tracking-wide">
                      Then
                    </div>
                    <p className="mt-1 text-white leading-snug">{rule.then}</p>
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
