import { useState, useEffect, useCallback, type ChangeEvent, type FormEvent } from 'react';
import {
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
  Lock,
  KeyRound,
} from 'lucide-react';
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
import { AdminProjectEditor } from './AdminProjectEditor';
import type { AdminAuthSource } from './AdminAuthGate';
import { ThemeToggle } from '../ThemeToggle';

interface AdminDashboardProps {
  onNavigateHome: () => void;
  onContentPublished: () => Promise<void>;
  sessionToken: string;
  authSource: AdminAuthSource;
  onSessionTokenChange: (token: string | null) => void;
  onLock: () => Promise<void>;
}

type AdminTab = 'projects' | 'profile' | 'experience' | 'documents';

export function AdminDashboard({
  onNavigateHome,
  onContentPublished,
  sessionToken,
  authSource,
  onSessionTokenChange,
  onLock,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('projects');
  const [data, setData] = useState<PortfolioContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<{ record: ProjectRecord; isNew: boolean } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Local editable copies for non-project tabs
  const [profileForm, setProfileForm] = useState<SiteProfile | null>(null);
  const [badgesText, setBadgesText] = useState('');
  const [aboutText, setAboutText] = useState('');
  const [rolesText, setRolesText] = useState('');
  const [expForm, setExpForm] = useState<ExperienceItem[]>([]);
  const [toolsForm, setToolsForm] = useState<ToolItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordBusy, setPasswordBusy] = useState(false);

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
      isPublished: true,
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

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setPasswordBusy(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword: confirmNewPassword,
        }),
      });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        setPasswordError('Could not update password right now. Please try again.');
        return;
      }
      const result = (await res.json()) as { token?: string; error?: string };
      if (res.status === 401 && result.error?.toLowerCase().includes('session expired')) {
        onSessionTokenChange(null);
        return;
      }
      if (!res.ok || !result.token) {
        setPasswordError(result.error || 'Could not update password.');
        return;
      }
      onSessionTokenChange(result.token);
      setShowPasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      notify('success', 'Admin password updated.');
    } catch {
      setPasswordError('Network error. Please try again.');
    } finally {
      setPasswordBusy(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 min-h-[42px] rounded-[10px] border border-border bg-bg text-ink text-sm focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30';

  return (
    <div className="min-h-screen text-ink flex flex-col">
      <header className="sticky top-0 z-40 bg-bg border-b border-divider transition-colors">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-base font-semibold text-ink">Admin Dashboard</span>
            {dirty && (
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-highlight text-[#0E1230]">
                Unsaved changes
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle compact />
            {authSource === 'setup' && (
              <button
                type="button"
                onClick={() => {
                  setPasswordError(null);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmNewPassword('');
                  setShowPasswordModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-[8px] border border-border bg-surface text-ink text-sm font-semibold hover:border-link cursor-pointer"
              >
                <KeyRound className="w-4 h-4 text-link" />
                <span className="hidden sm:inline">Change password</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => confirmLeaveIfDirty(onNavigateHome)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-[8px] border border-[#5B7CFA] bg-transparent text-ink text-sm font-semibold hover:bg-[#5B7CFA]/15 cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View site</span>
            </button>
            <button
              type="button"
              onClick={() => confirmLeaveIfDirty(() => void onLock())}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-[8px] border border-border bg-surface text-ink text-sm font-semibold hover:border-highlight hover:text-highlight cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB]"
          aria-hidden="true"
        />
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-8 space-y-6">

        {toast && (
          <div
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start justify-between gap-3 rounded-[10px] border px-4 py-3 text-sm ${
              toast.type === 'error'
                ? 'border-highlight/60 bg-surface text-highlight'
                : 'border-secondary/40 bg-surface text-ink'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
              )}
              <span>{toast.message}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {!editingProject && (
          <div role="tablist" className="flex flex-wrap gap-2 border-b border-border pb-3">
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
                className={`px-4 py-2 min-h-[40px] rounded-[8px] text-sm font-semibold cursor-pointer ${
                  tab === key
                    ? 'bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230]'
                    : 'bg-surface border border-border text-ink hover:border-link'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="py-12 text-center text-sm text-ink-muted">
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
              <p className="text-sm text-ink-muted">
                Upload new projects, cover images, screenshots, and PDFs. Published projects appear on the website automatically.
              </p>
              <button
                type="button"
                onClick={handleNewProject}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New project</span>
              </button>
            </div>

            <div className="space-y-3">
              {data.projects.map((project, idx) => (
                <div
                  key={project.id}
                  className="bg-surface border border-border rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          project.isPublished
                            ? 'bg-secondary/15 text-secondary border border-secondary/30'
                            : 'bg-highlight/15 text-highlight border border-highlight/30'
                        }`}
                      >
                        {project.isPublished ? 'Published' : 'Draft'}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {project.label} · {project.dateLabel}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-semibold text-ink truncate">
                      {project.title}
                    </h2>
                    <p className="text-sm text-ink-muted truncate">
                      {project.oneLineSummary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button type="button" onClick={() => void handleReorder(idx, -1)} disabled={idx === 0} aria-label="Move project up" className="p-2 rounded-[8px] border border-border text-ink hover:border-link disabled:opacity-40 cursor-pointer">
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => void handleReorder(idx, 1)} disabled={idx === data.projects.length - 1} aria-label="Move project down" className="p-2 rounded-[8px] border border-border text-ink hover:border-link disabled:opacity-40 cursor-pointer">
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTogglePublish(project)}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-[8px] border border-border text-ink text-xs font-semibold hover:border-link hover:text-link cursor-pointer"
                    >
                      {project.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{project.isPublished ? 'Unpublish' : 'Publish'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProject({ record: project, isNew: false })}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-xs font-semibold hover:opacity-90 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      aria-label={`Delete ${project.title}`}
                      className="p-2 rounded-[8px] border border-highlight/50 text-highlight hover:bg-highlight/10 cursor-pointer"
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
          <div className="bg-surface border border-border rounded-xl p-6 space-y-5">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-border pt-5">
              <div className="space-y-3">
                <span className="block text-sm font-medium">Hero headshot (JPG, PNG, WebP · max 5 MB)</span>
                <img src={profileForm.heroImageUrl} alt={profileForm.heroImageAlt} className="w-36 aspect-[4/5] object-cover object-top rounded-lg border border-border bg-bg" />
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] border border-[#5B7CFA] bg-transparent text-ink text-sm font-semibold hover:bg-[#5B7CFA]/15 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Replace hero headshot</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handlePortraitUpload(e, 'hero')} className="sr-only" />
                </label>
              </div>
              <div className="space-y-3">
                <span className="block text-sm font-medium">About headshot (JPG, PNG, WebP · max 5 MB)</span>
                <img src={profileForm.aboutImageUrl} alt={profileForm.aboutImageAlt} className="w-36 aspect-[4/5] object-cover object-top rounded-lg border border-border bg-bg" />
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] border border-[#5B7CFA] bg-transparent text-ink text-sm font-semibold hover:bg-[#5B7CFA]/15 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Replace about headshot</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handlePortraitUpload(e, 'about')} className="sr-only" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border pt-5">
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
              <button type="button" disabled={saving} onClick={() => void handleSaveProfile()} className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer">
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving…' : 'Save profile'}</span>
              </button>
            </div>
          </div>
        )}

        {!loading && !editingProject && tab === 'experience' && (
          <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold">Experience summary</h2>
                <button
                  type="button"
                  onClick={() => {
                    setDirty(true);
                    setExpForm([...expForm, { id: `new-${Date.now()}`, sortOrder: expForm.length, label: '', value: '' }]);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:text-secondary cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add row
                </button>
              </div>
              <div className="space-y-2.5">
                {expForm.map((row, idx) => (
                  <div key={row.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input type="text" placeholder="Label" value={row.label} onChange={(e) => { setDirty(true); const c = [...expForm]; c[idx] = { ...c[idx], label: e.target.value }; setExpForm(c); }} className={`${inputCls} sm:col-span-4`} />
                    <input type="text" placeholder="Value" value={row.value} onChange={(e) => { setDirty(true); const c = [...expForm]; c[idx] = { ...c[idx], value: e.target.value }; setExpForm(c); }} className={`${inputCls} sm:col-span-7`} />
                    <button type="button" onClick={() => { setDirty(true); setExpForm(expForm.filter((_, i) => i !== idx)); }} aria-label="Remove row" className="sm:col-span-1 inline-flex items-center justify-center h-10 rounded-[8px] border border-highlight/50 text-highlight hover:bg-highlight/10 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold">Tools &amp; platforms</h2>
                <button
                  type="button"
                  onClick={() => {
                    setDirty(true);
                    setToolsForm([...toolsForm, { id: `new-${Date.now()}`, sortOrder: toolsForm.length, name: '', logoUrl: '', fallbackInitials: 'PM', color: '#5B7CFA' }]);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:text-secondary cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add tool
                </button>
              </div>
              <div className="space-y-2.5">
                {toolsForm.map((tool, idx) => (
                  <div key={tool.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input type="text" placeholder="Tool name" value={tool.name} onChange={(e) => { setDirty(true); const c = [...toolsForm]; c[idx] = { ...c[idx], name: e.target.value }; setToolsForm(c); }} className={`${inputCls} sm:col-span-4`} />
                    <input type="text" placeholder="Initials" maxLength={4} value={tool.fallbackInitials} onChange={(e) => { setDirty(true); const c = [...toolsForm]; c[idx] = { ...c[idx], fallbackInitials: e.target.value }; setToolsForm(c); }} className={`${inputCls} sm:col-span-2`} />
                    <input type="text" placeholder="#5B7CFA" maxLength={7} value={tool.color} onChange={(e) => { setDirty(true); const c = [...toolsForm]; c[idx] = { ...c[idx], color: e.target.value }; setToolsForm(c); }} className={`${inputCls} sm:col-span-2 font-mono`} />
                    <input type="text" placeholder="Logo URL (https:// or /src/...)" value={tool.logoUrl} onChange={(e) => { setDirty(true); const c = [...toolsForm]; c[idx] = { ...c[idx], logoUrl: e.target.value }; setToolsForm(c); }} className={`${inputCls} sm:col-span-3`} />
                    <button type="button" onClick={() => { setDirty(true); setToolsForm(toolsForm.filter((_, i) => i !== idx)); }} aria-label="Remove tool" className="sm:col-span-1 inline-flex items-center justify-center h-10 rounded-[8px] border border-highlight/50 text-highlight hover:bg-highlight/10 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button type="button" disabled={saving} onClick={() => void handleSaveExperienceAndTools()} className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer">
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving…' : 'Save experience & tools'}</span>
            </button>
          </div>
        )}

        {!loading && !editingProject && tab === 'documents' && data && (
          <div className="space-y-4">
            <p className="text-sm text-ink-muted">
              Replace your downloadable CVs (PDF up to 15 MB) or certificate image (JPG/PNG/WebP up to 5 MB). SVG and HTML files are blocked.
            </p>
            {data.documents.map((doc, idx) => {
              const isCert = doc.docKey.includes('cert');
              return (
                <div key={doc.id} className="bg-surface border border-border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-link">{doc.format}</div>
                    <h3 className="text-lg font-semibold mt-1">{doc.title}</h3>
                    <p className="text-sm text-ink-muted mt-0.5">{doc.description}</p>
                  </div>
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0">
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
        <div className="fixed inset-0 z-50 bg-bg/85 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Confirm project deletion">
          <div className="bg-surface border border-border rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-ink">Delete project?</h3>
            <p className="text-sm text-ink-muted">
              Permanently delete <strong>{deleteTarget.title}</strong> and all of its stored screenshots and PDF files? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="px-4 py-2 min-h-[40px] rounded-[8px] border border-[#5B7CFA] bg-transparent text-ink text-sm font-semibold hover:bg-[#5B7CFA]/15 cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={saving} onClick={() => void handleConfirmDelete()} className="px-4 py-2 min-h-[40px] rounded-[8px] bg-highlight text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer">
                {saving ? 'Deleting…' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Warning Modal */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 bg-bg/85 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Unsaved changes">
          <div className="bg-surface border border-border rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-ink">Leave without saving?</h3>
            <p className="text-sm text-ink-muted">
              You have unsaved changes. If you leave now, those changes will be lost.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setPendingAction(null)} className="px-4 py-2 min-h-[40px] rounded-[8px] border border-[#5B7CFA] bg-transparent text-ink text-sm font-semibold hover:bg-[#5B7CFA]/15 cursor-pointer">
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
                className="px-4 py-2 min-h-[40px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Discard changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Admin Password Modal */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 bg-bg/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Change admin password"
        >
          <form
            onSubmit={handleChangePassword}
            className="bg-surface border border-border rounded-xl max-w-md w-full p-6 space-y-4"
            noValidate
          >
            <h3 className="text-lg font-bold text-ink">Change admin password</h3>
            <p className="text-sm text-ink-muted">
              Update the password required to unlock this dashboard. All other sessions will be locked.
            </p>
            {passwordError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[10px] border border-highlight/60 bg-bg px-3 py-2 text-sm text-highlight"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{passwordError}</span>
              </div>
            )}
            <div className="space-y-3">
              <div>
                <label htmlFor="admin-cur-pw" className="block text-xs font-medium text-ink-muted mb-1">
                  Current password
                </label>
                <input
                  id="admin-cur-pw"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label htmlFor="admin-new-pw" className="block text-xs font-medium text-ink-muted mb-1">
                  New password (min 8 characters)
                </label>
                <input
                  id="admin-new-pw"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label htmlFor="admin-confirm-new-pw" className="block text-xs font-medium text-ink-muted mb-1">
                  Confirm new password
                </label>
                <input
                  id="admin-confirm-new-pw"
                  type="password"
                  autoComplete="new-password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className={inputCls}
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="px-4 py-2 min-h-[40px] rounded-[8px] border border-[#5B7CFA] bg-transparent text-ink text-sm font-semibold hover:bg-[#5B7CFA]/15 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={passwordBusy}
                className="px-4 py-2 min-h-[40px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {passwordBusy ? 'Updating…' : 'Update password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
