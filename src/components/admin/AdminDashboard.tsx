import { useState, useEffect, useCallback, type ChangeEvent } from 'react';
import {
  LogOut,
  Sun,
  Moon,
  Plus,
  ArrowUp,
  ArrowDown,
  Edit3,
  Trash2,
  Upload,
  Save,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import {
  adminLoadAllContent,
  adminSaveProfile,
  adminSaveExperience,
  adminSaveTools,
  adminSaveDocument,
  adminSaveProject,
  adminDeleteProject,
  adminReorderProjects,
  adminUploadFile,
} from '../../lib/contentService';
import { formatBytes } from '../../lib/security';
import type { PortfolioContent, ProjectRecord, SiteProfile, ExperienceItem, ToolItem } from '../../types/content';
import type { Theme } from '../../hooks/useTheme';
import { AdminProjectEditor } from './AdminProjectEditor';

interface AdminDashboardProps {
  theme: Theme;
  onToggleTheme: () => void;
  onNavigateHome: () => void;
  onContentPublished: () => Promise<void>;
  onSignedOut: () => void;
}

type AdminTab = 'projects' | 'profile' | 'experience' | 'documents';

const INACTIVITY_LIMIT_MS = 30 * 60 * 1000; // 30 minutes
const INACTIVITY_WARN_MS = 28 * 60 * 1000; // warn 2 minutes before

export function AdminDashboard({
  theme,
  onToggleTheme,
  onNavigateHome,
  onContentPublished,
  onSignedOut,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('projects');
  const [data, setData] = useState<PortfolioContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<{ record: ProjectRecord; isNew: boolean } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [inactivityWarning, setInactivityWarning] = useState(false);

  // Local editable copies for non-project tabs
  const [profileForm, setProfileForm] = useState<SiteProfile | null>(null);
  const [badgesText, setBadgesText] = useState('');
  const [aboutText, setAboutText] = useState('');
  const [rolesText, setRolesText] = useState('');
  const [expForm, setExpForm] = useState<ExperienceItem[]>([]);
  const [toolsForm, setToolsForm] = useState<ToolItem[]>([]);
  const [saving, setSaving] = useState(false);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const loaded = await adminLoadAllContent();
      setData(loaded);
      setProfileForm(loaded.profile);
      setBadgesText(loaded.profile.badges.join('\n'));
      setAboutText(loaded.profile.aboutParagraphs.join('\n\n'));
      setRolesText(loaded.profile.targetRoles.join(', '));
      setExpForm(loaded.experience);
      setToolsForm(loaded.tools);
      setDirty(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load admin content.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  const handleSignOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    onSignedOut();
  }, [onSignedOut]);

  // 30-minute inactivity auto sign-out
  useEffect(() => {
    let warnTimer: number;
    let logoutTimer: number;

    const resetTimers = () => {
      setInactivityWarning(false);
      window.clearTimeout(warnTimer);
      window.clearTimeout(logoutTimer);
      warnTimer = window.setTimeout(() => setInactivityWarning(true), INACTIVITY_WARN_MS);
      logoutTimer = window.setTimeout(() => {
        void handleSignOut();
      }, INACTIVITY_LIMIT_MS);
    };

    const events = ['pointerdown', 'keydown', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetTimers, { passive: true }));
    resetTimers();

    return () => {
      window.clearTimeout(warnTimer);
      window.clearTimeout(logoutTimer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimers));
    };
  }, [handleSignOut]);

  const confirmLeaveIfDirty = (action: () => void) => {
    if (!dirty) {
      action();
      return;
    }
    setPendingAction(() => action);
  };

  const handleNewProject = () => {
    const blank: ProjectRecord = {
      id: `new-${Date.now()}`,
      slug: '',
      sortOrder: data?.projects.length ?? 0,
      isPublished: false,
      label: 'Self-directed portfolio project',
      dateLabel: String(new Date().getFullYear()),
      title: '',
      shortTitle: '',
      oneLineSummary: '',
      toolTags: [],
      categories: ['ClickUp'],
      coverVariant: 'image',
      coverImagePath: null,
      coverImageUrl: null,
      coverImageAlt: '',
      role: '',
      tools: [],
      objective: '',
      challenge: '',
      biggestChallengeOvercome: '',
      approach: '',
      keyFigures: [],
      keyFiguresNote: '',
      responsibilities: [],
      deliverablesHeading: 'Deliverables',
      deliverables: [],
      limits: [],
      caseStudyPdfPath: null,
      caseStudyPdfUrl: null,
      caseStudyPdfFilename: null,
      walkthroughTitle: 'Visual walkthrough',
      walkthroughSubtitle: '',
      screenshots: [],
    };
    confirmLeaveIfDirty(() => setEditingProject({ record: blank, isNew: true }));
  };

  const handleSaveProject = async (project: ProjectRecord, wasPublished: boolean) => {
    await adminSaveProject(project, wasPublished);
    await loadData();
    await onContentPublished();
    setEditingProject(null);
    notify(
      'success',
      project.isPublished
        ? `"${project.title}" is published and live on the website.`
        : `"${project.title}" saved as a private draft.`
    );
  };

  const handleTogglePublish = async (project: ProjectRecord) => {
    setSaving(true);
    try {
      await adminSaveProject({ ...project, isPublished: !project.isPublished }, project.isPublished);
      await loadData();
      await onContentPublished();
      notify(
        'success',
        !project.isPublished
          ? `"${project.title}" is now published.`
          : `"${project.title}" moved back to private drafts.`
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not update publish status.');
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (idx: number, dir: -1 | 1) => {
    if (!data) return;
    const target = idx + dir;
    if (target < 0 || target >= data.projects.length) return;
    const copy = [...data.projects];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setData({ ...data, projects: copy });
    try {
      await adminReorderProjects(copy);
      await onContentPublished();
      notify('success', 'Project order updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not reorder projects.');
      await loadData();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminDeleteProject(deleteTarget);
      const removedTitle = deleteTarget.title;
      setDeleteTarget(null);
      await loadData();
      await onContentPublished();
      notify('success', `Deleted "${removedTitle}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not delete project.');
    } finally {
      setSaving(false);
    }
  };

  const handlePortraitUpload = async (e: ChangeEvent<HTMLInputElement>, slot: 'hero' | 'about') => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !profileForm) return;
    setSaving(true);
    try {
      const up = await adminUploadFile(file, 'image', 'public', 'profile');
      setDirty(true);
      if (slot === 'hero') {
        setProfileForm({ ...profileForm, heroImagePath: up.path, heroImageUrl: up.url });
      } else {
        setProfileForm({ ...profileForm, aboutImagePath: up.path, aboutImageUrl: up.url });
      }
      notify('success', `Portrait uploaded (${formatBytes(file.size)}). Click "Save profile" to apply.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Portrait upload failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!profileForm) return;
    setSaving(true);
    try {
      await adminSaveProfile({
        ...profileForm,
        badges: badgesText.split('\n').map((b) => b.trim()).filter(Boolean),
        aboutParagraphs: aboutText.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
        targetRoles: rolesText.split(',').map((r) => r.trim()).filter(Boolean),
      });
      setDirty(false);
      await onContentPublished();
      notify('success', 'Profile and contact details saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveExperienceAndTools = async () => {
    setSaving(true);
    try {
      await adminSaveExperience(expForm.filter((r) => r.label.trim() && r.value.trim()));
      await adminSaveTools(toolsForm.filter((t) => t.name.trim()));
      setDirty(false);
      await onContentPublished();
      notify('success', 'Experience summary and tools saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save experience or tools.');
    } finally {
      setSaving(false);
    }
  };

  const handleReplaceDocument = async (docIndex: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !data) return;
    const doc = data.documents[docIndex];
    const kind: 'image' | 'pdf' = doc.docKey.includes('cert') ? 'image' : 'pdf';
    setSaving(true);
    try {
      const up = await adminUploadFile(file, kind, 'public', 'documents');
      await adminSaveDocument({
        ...doc,
        filePath: up.path,
        fileUrl: up.url,
        format: `${kind === 'pdf' ? 'PDF' : 'Image'} · ${formatBytes(file.size)}`,
      });
      await loadData();
      await onContentPublished();
      notify('success', `Updated "${doc.title}" (${formatBytes(file.size)}).`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Document replacement failed.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 min-h-[42px] rounded-[10px] border border-slate-300 dark:border-white/20 bg-white dark:bg-navy text-navy dark:text-white text-sm';

  return (
    <div className="min-h-screen bg-surface-muted dark:bg-[#0b101d] text-navy dark:text-slate-100 flex flex-col">
      <header className="sticky top-0 z-40 bg-navy border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-base font-semibold text-white">Admin Dashboard</span>
            {dirty && (
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-amber-accent/20 text-amber-accent">
                Unsaved changes
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => confirmLeaveIfDirty(onNavigateHome)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-200 hover:text-teal-accent cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View site</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] border border-white/20 text-slate-200 hover:border-teal-accent hover:text-teal-accent cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => confirmLeaveIfDirty(() => void handleSignOut())}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-[10px] border border-white/25 text-white text-sm font-semibold hover:border-teal-accent hover:text-teal-accent cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-8 space-y-6">
        {inactivityWarning && (
          <div role="alert" className="rounded-[10px] border border-amber-400 bg-amber-50 dark:bg-amber-950/50 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
            You will be signed out automatically in 2 minutes due to inactivity. Move your mouse or press a key to stay signed in.
          </div>
        )}

        {toast && (
          <div
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start justify-between gap-3 rounded-[10px] border px-4 py-3 text-sm ${
              toast.type === 'error'
                ? 'border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200'
                : 'border-teal-text/30 dark:border-teal-accent/40 bg-white dark:bg-navy-card text-navy dark:text-white'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-teal-text dark:text-teal-accent shrink-0 mt-0.5" />
              )}
              <span>{toast.message}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {!editingProject && (
          <div role="tablist" className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
            {(
              [
                ['projects', 'Projects'],
                ['profile', 'Profile & Contact'],
                ['experience', 'Experience & Tools'],
                ['documents', 'CVs & Certificates'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => confirmLeaveIfDirty(() => setTab(key))}
                className={`px-4 py-2 min-h-[40px] rounded-[10px] text-sm font-semibold cursor-pointer ${
                  tab === key
                    ? 'bg-navy dark:bg-teal-accent text-white dark:text-navy'
                    : 'bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 text-navy dark:text-slate-200 hover:border-teal-text dark:hover:border-teal-accent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="py-12 text-center text-sm text-slate-secondary dark:text-slate-300">
            Loading portfolio content…
          </div>
        )}

        {!loading && editingProject && (
          <AdminProjectEditor
            initialProject={editingProject.record}
            isNew={editingProject.isNew}
            onSave={handleSaveProject}
            onCancel={() => confirmLeaveIfDirty(() => setEditingProject(null))}
            onDirtyChange={setDirty}
            onNotify={notify}
          />
        )}

        {!loading && !editingProject && tab === 'projects' && data && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-secondary dark:text-slate-300">
                Draft projects and their uploaded files remain private in Supabase Storage until published.
              </p>
              <button
                type="button"
                onClick={handleNewProject}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New project</span>
              </button>
            </div>

            <div className="space-y-3">
              {data.projects.map((project, idx) => (
                <div
                  key={project.id}
                  className="bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          project.isPublished
                            ? 'bg-teal-accent/20 text-teal-text dark:text-teal-accent'
                            : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {project.isPublished ? 'Published' : 'Draft'}
                      </span>
                      <span className="text-xs text-slate-secondary dark:text-slate-400">
                        {project.label} · {project.dateLabel}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-semibold text-navy dark:text-white truncate">
                      {project.title}
                    </h2>
                    <p className="text-sm text-slate-secondary dark:text-slate-300 truncate">
                      {project.oneLineSummary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button type="button" onClick={() => void handleReorder(idx, -1)} disabled={idx === 0} aria-label="Move project up" className="p-2 rounded-[8px] border border-slate-300 dark:border-white/20 disabled:opacity-40 cursor-pointer">
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => void handleReorder(idx, 1)} disabled={idx === data.projects.length - 1} aria-label="Move project down" className="p-2 rounded-[8px] border border-slate-300 dark:border-white/20 disabled:opacity-40 cursor-pointer">
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTogglePublish(project)}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-[8px] border border-slate-300 dark:border-white/20 text-xs font-semibold hover:border-teal-text dark:hover:border-teal-accent cursor-pointer"
                    >
                      {project.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{project.isPublished ? 'Unpublish' : 'Publish'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProject({ record: project, isNew: false })}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-[8px] bg-navy dark:bg-white/10 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      aria-label={`Delete ${project.title}`}
                      className="p-2 rounded-[8px] border border-red-300 dark:border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && !editingProject && tab === 'profile' && profileForm && (
          <div className="bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full name</label>
                <input type="text" value={profileForm.fullName} onChange={(e) => { setDirty(true); setProfileForm({ ...profileForm, fullName: e.target.value }); }} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Short name</label>
                <input type="text" value={profileForm.shortName} onChange={(e) => { setDirty(true); setProfileForm({ ...profileForm, shortName: e.target.value }); }} className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Headline / title</label>
                <input type="text" value={profileForm.title} onChange={(e) => { setDirty(true); setProfileForm({ ...profileForm, title: e.target.value }); }} className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Tagline</label>
                <textarea rows={2} value={profileForm.tagline} onChange={(e) => { setDirty(true); setProfileForm({ ...profileForm, tagline: e.target.value }); }} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Badges (one per line)</label>
                <textarea rows={4} value={badgesText} onChange={(e) => { setDirty(true); setBadgesText(e.target.value); }} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Target roles (comma-separated)</label>
                <textarea rows={4} value={rolesText} onChange={(e) => { setDirty(true); setRolesText(e.target.value); }} className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">About paragraphs (separate with blank line)</label>
                <textarea rows={6} value={aboutText} onChange={(e) => { setDirty(true); setAboutText(e.target.value); }} className={inputCls} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 dark:border-white/10 pt-5">
              <div className="space-y-3">
                <span className="block text-sm font-medium">Hero headshot (JPG, PNG, WebP · max 5 MB)</span>
                <img src={profileForm.heroImageUrl} alt={profileForm.heroImageAlt} className="w-36 aspect-[4/5] object-cover object-top rounded-lg border border-slate-200 dark:border-white/10 bg-white" />
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] border border-slate-300 dark:border-white/20 text-sm font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Replace hero headshot</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handlePortraitUpload(e, 'hero')} className="sr-only" />
                </label>
              </div>
              <div className="space-y-3">
                <span className="block text-sm font-medium">About headshot (JPG, PNG, WebP · max 5 MB)</span>
                <img src={profileForm.aboutImageUrl} alt={profileForm.aboutImageAlt} className="w-36 aspect-[4/5] object-cover object-top rounded-lg border border-slate-200 dark:border-white/10" />
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] border border-slate-300 dark:border-white/20 text-sm font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Replace about headshot</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handlePortraitUpload(e, 'about')} className="sr-only" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-200 dark:border-white/10 pt-5">
              <div>
                <label className="block text-sm font-medium mb-1">Contact email</label>
                <input type="email" value={profileForm.contactEmail} onChange={(e) => { setDirty(true); setProfileForm({ ...profileForm, contactEmail: e.target.value }); }} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">LinkedIn URL (https://)</label>
                <input type="url" value={profileForm.contactLinkedin} onChange={(e) => { setDirty(true); setProfileForm({ ...profileForm, contactLinkedin: e.target.value }); }} className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Location</label>
                <input type="text" value={profileForm.contactLocation} onChange={(e) => { setDirty(true); setProfileForm({ ...profileForm, contactLocation: e.target.value }); }} className={inputCls} />
              </div>
            </div>

            <div className="pt-2">
              <button type="button" disabled={saving} onClick={() => void handleSaveProfile()} className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6] disabled:opacity-60 cursor-pointer">
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving…' : 'Save profile'}</span>
              </button>
            </div>
          </div>
        )}

        {!loading && !editingProject && tab === 'experience' && (
          <div className="bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl p-6 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold">Experience summary</h2>
                <button
                  type="button"
                  onClick={() => {
                    setDirty(true);
                    setExpForm([...expForm, { id: `new-${Date.now()}`, sortOrder: expForm.length, label: '', value: '' }]);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-text dark:text-teal-accent cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add row
                </button>
              </div>
              <div className="space-y-2.5">
                {expForm.map((row, idx) => (
                  <div key={row.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input type="text" placeholder="Label" value={row.label} onChange={(e) => { setDirty(true); const c = [...expForm]; c[idx] = { ...c[idx], label: e.target.value }; setExpForm(c); }} className={`${inputCls} sm:col-span-4`} />
                    <input type="text" placeholder="Value" value={row.value} onChange={(e) => { setDirty(true); const c = [...expForm]; c[idx] = { ...c[idx], value: e.target.value }; setExpForm(c); }} className={`${inputCls} sm:col-span-7`} />
                    <button type="button" onClick={() => { setDirty(true); setExpForm(expForm.filter((_, i) => i !== idx)); }} aria-label="Remove row" className="sm:col-span-1 inline-flex items-center justify-center h-10 rounded-[10px] border border-red-300 dark:border-red-500/40 text-red-600 dark:text-red-400 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 dark:border-white/10 pt-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold">Tools &amp; platforms</h2>
                <button
                  type="button"
                  onClick={() => {
                    setDirty(true);
                    setToolsForm([...toolsForm, { id: `new-${Date.now()}`, sortOrder: toolsForm.length, name: '', logoUrl: '', fallbackInitials: 'PM', color: '#0E1424' }]);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-text dark:text-teal-accent cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add tool
                </button>
              </div>
              <div className="space-y-2.5">
                {toolsForm.map((tool, idx) => (
                  <div key={tool.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input type="text" placeholder="Tool name" value={tool.name} onChange={(e) => { setDirty(true); const c = [...toolsForm]; c[idx] = { ...c[idx], name: e.target.value }; setToolsForm(c); }} className={`${inputCls} sm:col-span-4`} />
                    <input type="text" placeholder="Initials" maxLength={4} value={tool.fallbackInitials} onChange={(e) => { setDirty(true); const c = [...toolsForm]; c[idx] = { ...c[idx], fallbackInitials: e.target.value }; setToolsForm(c); }} className={`${inputCls} sm:col-span-2`} />
                    <input type="text" placeholder="#0E1424" maxLength={7} value={tool.color} onChange={(e) => { setDirty(true); const c = [...toolsForm]; c[idx] = { ...c[idx], color: e.target.value }; setToolsForm(c); }} className={`${inputCls} sm:col-span-2 font-mono`} />
                    <input type="text" placeholder="Logo URL (https:// or /src/...)" value={tool.logoUrl} onChange={(e) => { setDirty(true); const c = [...toolsForm]; c[idx] = { ...c[idx], logoUrl: e.target.value }; setToolsForm(c); }} className={`${inputCls} sm:col-span-3`} />
                    <button type="button" onClick={() => { setDirty(true); setToolsForm(toolsForm.filter((_, i) => i !== idx)); }} aria-label="Remove tool" className="sm:col-span-1 inline-flex items-center justify-center h-10 rounded-[10px] border border-red-300 dark:border-red-500/40 text-red-600 dark:text-red-400 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button type="button" disabled={saving} onClick={() => void handleSaveExperienceAndTools()} className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6] disabled:opacity-60 cursor-pointer">
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving…' : 'Save experience & tools'}</span>
            </button>
          </div>
        )}

        {!loading && !editingProject && tab === 'documents' && data && (
          <div className="space-y-4">
            <p className="text-sm text-slate-secondary dark:text-slate-300">
              Replace your downloadable CVs (PDF up to 15 MB) or certificate image (JPG/PNG/WebP up to 5 MB). SVG and HTML files are blocked.
            </p>
            {data.documents.map((doc, idx) => {
              const isCert = doc.docKey.includes('cert');
              return (
                <div key={doc.id} className="bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-teal-text dark:text-teal-accent">{doc.format}</div>
                    <h3 className="text-lg font-semibold mt-1">{doc.title}</h3>
                    <p className="text-sm text-slate-secondary dark:text-slate-300 mt-0.5">{doc.description}</p>
                  </div>
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[10px] bg-navy dark:bg-teal-accent text-white dark:text-navy text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>{saving ? 'Uploading…' : isCert ? 'Replace image' : 'Replace PDF'}</span>
                    <input
                      type="file"
                      accept={isCert ? 'image/jpeg,image/png,image/webp' : 'application/pdf'}
                      onChange={(e) => void handleReplaceDocument(idx, e)}
                      disabled={saving}
                      className="sr-only"
                    />
                  </label>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-navy/80 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Confirm project deletion">
          <div className="bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-navy dark:text-white">Delete project?</h3>
            <p className="text-sm text-slate-secondary dark:text-slate-300">
              Permanently delete <strong>{deleteTarget.title}</strong> and all of its stored screenshots and PDF files? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="px-4 py-2 min-h-[40px] rounded-[10px] border border-slate-300 dark:border-white/20 text-sm font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={saving} onClick={() => void handleConfirmDelete()} className="px-4 py-2 min-h-[40px] rounded-[10px] bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60 cursor-pointer">
                {saving ? 'Deleting…' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Warning Modal */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 bg-navy/80 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Unsaved changes">
          <div className="bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-navy dark:text-white">Leave without saving?</h3>
            <p className="text-sm text-slate-secondary dark:text-slate-300">
              You have unsaved changes. If you leave now, those changes will be lost.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setPendingAction(null)} className="px-4 py-2 min-h-[40px] rounded-[10px] border border-slate-300 dark:border-white/20 text-sm font-semibold cursor-pointer">
                Stay here
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = pendingAction;
                  setPendingAction(null);
                  setDirty(false);
                  fn();
                }}
                className="px-4 py-2 min-h-[40px] rounded-[10px] bg-navy dark:bg-teal-accent text-white dark:text-navy text-sm font-semibold cursor-pointer"
              >
                Discard changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
