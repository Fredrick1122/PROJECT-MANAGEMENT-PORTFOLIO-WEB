import { useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Upload,
  Trash2,
  Eye,
  Save,
  Plus,
  X,
} from 'lucide-react';
import type { ProjectRecord, ProjectLabel, ProjectScreenshotRecord } from '../../types/content';
import { slugify, formatBytes } from '../../lib/security';
import { adminUploadFile } from '../../lib/contentService';

interface AdminProjectEditorProps {
  initialProject: ProjectRecord;
  isNew: boolean;
  onSave: (project: ProjectRecord, wasPublished: boolean) => Promise<void>;
  onCancel: () => void;
  onDirtyChange: (dirty: boolean) => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const LABELS: ProjectLabel[] = [
  'Self-directed portfolio project',
  'Portfolio case study',
  'Client project',
];

const CATEGORY_OPTIONS = ['ClickUp', 'Agile', 'Event planning'];

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

function arrayToLines(arr: string[]): string {
  return arr.join('\n');
}

export function AdminProjectEditor({
  initialProject,
  isNew,
  onSave,
  onCancel,
  onDirtyChange,
  onNotify,
}: AdminProjectEditorProps) {
  const [draft, setDraft] = useState<ProjectRecord>(initialProject);
  const [wasPublished] = useState<boolean>(initialProject.isPublished && !isNew);
  const [toolTagsText, setToolTagsText] = useState(initialProject.toolTags.join(', '));
  const [toolsText, setToolsText] = useState(initialProject.tools.join(', '));
  const [respText, setRespText] = useState(arrayToLines(initialProject.responsibilities));
  const [delivText, setDelivText] = useState(arrayToLines(initialProject.deliverables));
  const [limitsText, setLimitsText] = useState(arrayToLines(initialProject.limits));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const markDirty = () => onDirtyChange(true);

  const updateField = <K extends keyof ProjectRecord>(key: K, value: ProjectRecord[K]) => {
    markDirty();
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleTitleChange = (title: string) => {
    markDirty();
    setDraft((prev) => ({
      ...prev,
      title,
      shortTitle: prev.shortTitle || title,
      slug: isNew && !prev.slug ? slugify(title) : prev.slug,
    }));
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const targetBucket = draft.isPublished ? 'public' : 'drafts';
      const uploaded = await adminUploadFile(file, 'image', targetBucket, 'projects');
      markDirty();
      setDraft((prev) => ({
        ...prev,
        coverVariant: 'image',
        coverImagePath: uploaded.path,
        coverImageUrl: uploaded.url,
      }));
      onNotify('success', `Cover image uploaded (${formatBytes(file.size)}). Save to apply.`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Cover upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handlePdfUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const targetBucket = draft.isPublished ? 'public' : 'drafts';
      const uploaded = await adminUploadFile(file, 'pdf', targetBucket, 'projects');
      const safeName = `${slugify(draft.title || 'project') || 'project'}.pdf`;
      markDirty();
      setDraft((prev) => ({
        ...prev,
        caseStudyPdfPath: uploaded.path,
        caseStudyPdfUrl: uploaded.url,
        caseStudyPdfFilename: safeName,
      }));
      onNotify('success', `PDF uploaded (${formatBytes(file.size)}). Save to apply.`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'PDF upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleScreenshotUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const targetBucket = draft.isPublished ? 'public' : 'drafts';
      const uploaded = await adminUploadFile(file, 'image', targetBucket, 'screenshots');
      const newShot: ProjectScreenshotRecord = {
        id: `shot-${Date.now()}`,
        projectId: draft.id,
        sortOrder: draft.screenshots.length,
        sectionKey: 'general',
        filePath: uploaded.path,
        imageUrl: uploaded.url,
        alt: file.name.replace(/\.[^.]+$/, ''),
        caption: 'Screenshot caption',
        note: '',
      };
      markDirty();
      setDraft((prev) => ({ ...prev, screenshots: [...prev.screenshots, newShot] }));
      onNotify('success', `Screenshot uploaded (${formatBytes(file.size)}). Add caption and alt text, then save.`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Screenshot upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const moveScreenshot = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= draft.screenshots.length) return;
    const copy = [...draft.screenshots];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    updateField('screenshots', copy);
  };

  const handleSubmit = async (publishOverride?: boolean) => {
    const title = draft.title.trim();
    const slug = slugify(draft.slug || title);
    if (!title) {
      onNotify('error', 'Project title is required.');
      return;
    }
    if (!slug || slug.length < 2) {
      onNotify('error', 'Please enter a valid URL slug (at least 2 lowercase letters/numbers).');
      return;
    }

    const finalRecord: ProjectRecord = {
      ...draft,
      title,
      shortTitle: draft.shortTitle.trim() || title,
      slug,
      isPublished: publishOverride ?? draft.isPublished,
      toolTags: toolTagsText.split(',').map((t) => t.trim()).filter(Boolean),
      tools: toolsText.split(',').map((t) => t.trim()).filter(Boolean),
      responsibilities: linesToArray(respText),
      deliverables: linesToArray(delivText),
      limits: linesToArray(limitsText),
    };

    setSaving(true);
    try {
      await onSave(finalRecord, wasPublished);
      onDirtyChange(false);
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 min-h-[42px] rounded-[10px] border border-slate-300 dark:border-white/20 bg-white dark:bg-navy text-navy dark:text-white text-sm';
  const labelCls = 'block text-sm font-medium text-navy dark:text-slate-200 mb-1';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-sm font-medium text-teal-text dark:text-teal-accent hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to projects</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-[10px] border border-slate-300 dark:border-white/20 text-navy dark:text-white text-sm font-semibold hover:border-teal-text dark:hover:border-teal-accent cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => void handleSubmit(false)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-[10px] bg-navy dark:bg-white/10 text-white text-sm font-semibold hover:bg-navy-card dark:hover:bg-white/20 disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving…' : 'Save as draft'}</span>
          </button>

          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => void handleSubmit(true)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-[10px] bg-teal-accent text-navy text-sm font-semibold hover:bg-[#56cfd6] disabled:opacity-60 cursor-pointer"
          >
            <span>{saving ? 'Publishing…' : draft.isPublished ? 'Save & keep published' : 'Publish project'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
          <h2 className="text-xl font-bold text-navy dark:text-white">
            {isNew ? 'New project (starts as draft)' : `Edit: ${draft.title || 'Project'}`}
          </h2>
          <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
            draft.isPublished
              ? 'bg-teal-accent/20 text-teal-text dark:text-teal-accent'
              : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
          }`}>
            {draft.isPublished ? 'Published' : 'Draft (private)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Project title *</label>
            <input type="text" maxLength={200} value={draft.title} onChange={(e) => handleTitleChange(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Short title (navigation cards)</label>
            <input type="text" maxLength={120} value={draft.shortTitle} onChange={(e) => updateField('shortTitle', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>URL slug *</label>
            <input type="text" maxLength={80} value={draft.slug} onChange={(e) => updateField('slug', slugify(e.target.value))} className={`${inputCls} font-mono`} />
          </div>
          <div>
            <label className={labelCls}>Project label</label>
            <select value={draft.label} onChange={(e) => updateField('label', e.target.value as ProjectLabel)} className={inputCls}>
              {LABELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Year / date label</label>
            <input type="text" maxLength={60} value={draft.dateLabel} onChange={(e) => updateField('dateLabel', e.target.value)} placeholder="December 2026" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Role</label>
            <input type="text" maxLength={240} value={draft.role} onChange={(e) => updateField('role', e.target.value)} className={inputCls} />
          </div>
        </div>

        <div>
          <label className={labelCls}>One-line summary</label>
          <input type="text" maxLength={300} value={draft.oneLineSummary} onChange={(e) => updateField('oneLineSummary', e.target.value)} className={inputCls} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Card tool tags (comma-separated)</label>
            <input type="text" value={toolTagsText} onChange={(e) => { markDirty(); setToolTagsText(e.target.value); }} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Project tools &amp; methods (comma-separated)</label>
            <input type="text" value={toolsText} onChange={(e) => { markDirty(); setToolsText(e.target.value); }} className={inputCls} />
          </div>
        </div>

        <div>
          <span className={labelCls}>Filter categories</span>
          <div className="flex flex-wrap gap-4 mt-1.5">
            {CATEGORY_OPTIONS.map((cat) => {
              const checked = draft.categories.includes(cat);
              return (
                <label key={cat} className="inline-flex items-center gap-2 text-sm text-navy dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      const next = checked
                        ? draft.categories.filter((c) => c !== cat)
                        : [...draft.categories, cat];
                      updateField('categories', next);
                    }}
                  />
                  <span>{cat}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Objective</label>
            <textarea rows={3} maxLength={1500} value={draft.objective} onChange={(e) => updateField('objective', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Challenge</label>
            <textarea rows={3} maxLength={1500} value={draft.challenge} onChange={(e) => updateField('challenge', e.target.value)} className={inputCls} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Approach</label>
          <textarea rows={4} maxLength={2500} value={draft.approach} onChange={(e) => updateField('approach', e.target.value)} className={inputCls} />
        </div>

        {/* Key Figures */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className={labelCls}>Key figures</span>
            <button
              type="button"
              onClick={() => updateField('keyFigures', [...draft.keyFigures, { value: '', label: '', sampleNote: '' }])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-text dark:text-teal-accent hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add figure
            </button>
          </div>
          <div className="space-y-2.5">
            {draft.keyFigures.map((fig, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Value"
                  value={fig.value}
                  onChange={(e) => {
                    const copy = [...draft.keyFigures];
                    copy[idx] = { ...copy[idx], value: e.target.value };
                    updateField('keyFigures', copy);
                  }}
                  className={`${inputCls} sm:col-span-3`}
                />
                <input
                  type="text"
                  placeholder="Label"
                  value={fig.label}
                  onChange={(e) => {
                    const copy = [...draft.keyFigures];
                    copy[idx] = { ...copy[idx], label: e.target.value };
                    updateField('keyFigures', copy);
                  }}
                  className={`${inputCls} sm:col-span-5`}
                />
                <input
                  type="text"
                  placeholder="Note (e.g. Sample data)"
                  value={fig.sampleNote ?? ''}
                  onChange={(e) => {
                    const copy = [...draft.keyFigures];
                    copy[idx] = { ...copy[idx], sampleNote: e.target.value };
                    updateField('keyFigures', copy);
                  }}
                  className={`${inputCls} sm:col-span-3`}
                />
                <button
                  type="button"
                  onClick={() => updateField('keyFigures', draft.keyFigures.filter((_, i) => i !== idx))}
                  aria-label="Remove key figure"
                  className="sm:col-span-1 inline-flex items-center justify-center h-10 rounded-[10px] border border-slate-200 dark:border-white/15 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <label className={labelCls}>Key figures disclaimer (optional)</label>
            <input type="text" maxLength={600} value={draft.keyFiguresNote} onChange={(e) => updateField('keyFiguresNote', e.target.value)} className={inputCls} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Responsibilities (one per line)</label>
            <textarea rows={5} value={respText} onChange={(e) => { markDirty(); setRespText(e.target.value); }} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Deliverables (one per line)</label>
            <textarea rows={5} value={delivText} onChange={(e) => { markDirty(); setDelivText(e.target.value); }} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Limits / disclaimers (one per line)</label>
            <textarea rows={5} value={limitsText} onChange={(e) => { markDirty(); setLimitsText(e.target.value); }} className={inputCls} />
          </div>
        </div>

        {/* Cover Image & Optional PDF */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 dark:border-white/10 pt-5">
          <div className="space-y-3">
            <span className={labelCls}>Cover image (JPG, PNG, WebP · max 5 MB)</span>
            {draft.coverImageUrl && (
              <img src={draft.coverImageUrl} alt={draft.coverImageAlt || draft.title} className="w-full max-w-xs aspect-[16/10] object-cover rounded-[8px] border border-slate-200 dark:border-white/10" />
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-[10px] border border-slate-300 dark:border-white/20 text-sm font-semibold text-navy dark:text-white hover:border-teal-text dark:hover:border-teal-accent cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'Uploading…' : 'Upload cover image'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoverUpload} className="sr-only" disabled={uploading} />
            </label>
            <input
              type="text"
              placeholder="Cover image alt text"
              maxLength={300}
              value={draft.coverImageAlt}
              onChange={(e) => updateField('coverImageAlt', e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="space-y-3">
            <span className={labelCls}>Optional case study PDF (max 15 MB)</span>
            {draft.caseStudyPdfFilename && (
              <div className="text-sm text-slate-secondary dark:text-slate-300 flex items-center justify-between gap-2 rounded-[10px] border border-slate-200 dark:border-white/10 px-3 py-2">
                <span className="truncate">{draft.caseStudyPdfFilename}</span>
                <button
                  type="button"
                  onClick={() => {
                    markDirty();
                    setDraft((p) => ({ ...p, caseStudyPdfPath: null, caseStudyPdfUrl: null, caseStudyPdfFilename: null }));
                  }}
                  className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-[10px] border border-slate-300 dark:border-white/20 text-sm font-semibold text-navy dark:text-white hover:border-teal-text dark:hover:border-teal-accent cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'Uploading…' : 'Upload PDF'}</span>
              <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="sr-only" disabled={uploading} />
            </label>
          </div>
        </div>

        {/* Screenshots */}
        <div className="border-t border-slate-200 dark:border-white/10 pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-navy dark:text-white">Screenshots</h3>
              <p className="text-xs text-slate-secondary dark:text-slate-400">JPG, PNG, or WebP up to 5 MB each. Captions and alt text are displayed safely as plain text.</p>
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-[10px] bg-navy dark:bg-white/10 text-white text-sm font-semibold hover:bg-navy-card cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Add screenshot</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleScreenshotUpload} className="sr-only" disabled={uploading} />
            </label>
          </div>

          <div className="space-y-3">
            {draft.screenshots.map((shot, idx) => (
              <div key={shot.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 rounded-[10px] border border-slate-200 dark:border-white/10 bg-surface-muted dark:bg-navy items-start">
                <img src={shot.imageUrl} alt={shot.alt} className="sm:col-span-3 w-full aspect-[16/10] object-cover rounded-[6px] border border-slate-200 dark:border-white/10" />
                <div className="sm:col-span-7 space-y-2">
                  <input
                    type="text"
                    placeholder="Caption"
                    maxLength={600}
                    value={shot.caption}
                    onChange={(e) => {
                      const copy = [...draft.screenshots];
                      copy[idx] = { ...copy[idx], caption: e.target.value };
                      updateField('screenshots', copy);
                    }}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Alt text (accessibility)"
                    maxLength={400}
                    value={shot.alt}
                    onChange={(e) => {
                      const copy = [...draft.screenshots];
                      copy[idx] = { ...copy[idx], alt: e.target.value };
                      updateField('screenshots', copy);
                    }}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2 flex sm:flex-col gap-1.5 justify-end">
                  <button type="button" onClick={() => moveScreenshot(idx, -1)} aria-label="Move up" className="p-2 rounded-md border border-slate-300 dark:border-white/20 text-navy dark:text-white cursor-pointer">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => moveScreenshot(idx, 1)} aria-label="Move down" className="p-2 rounded-md border border-slate-300 dark:border-white/20 text-navy dark:text-white cursor-pointer">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => updateField('screenshots', draft.screenshots.filter((_, i) => i !== idx))} aria-label="Delete screenshot" className="p-2 rounded-md border border-red-300 dark:border-red-500/40 text-red-600 dark:text-red-400 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-navy/85 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Project preview">
          <div className="bg-white dark:bg-navy-card border border-slate-200 dark:border-white/10 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-3">
              <div className="text-sm font-semibold text-teal-text dark:text-teal-accent">Live Preview</div>
              <button type="button" onClick={() => setPreviewOpen(false)} aria-label="Close preview" className="p-2 rounded-md hover:bg-surface-muted dark:hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {draft.coverImageUrl && (
              <img src={draft.coverImageUrl} alt={draft.coverImageAlt} className="w-full aspect-[16/10] object-cover rounded-[8px]" />
            )}
            <div className="text-xs font-medium text-teal-text dark:text-teal-accent">
              {draft.label} · {draft.dateLabel}
            </div>
            <h3 className="text-2xl font-bold text-navy dark:text-white">{draft.title || 'Untitled project'}</h3>
            <p className="text-sm text-slate-secondary dark:text-slate-300">{draft.oneLineSummary}</p>
            <div className="text-sm text-slate-700 dark:text-slate-200 space-y-2 pt-2">
              <p><strong>Objective:</strong> {draft.objective}</p>
              <p><strong>Challenge:</strong> {draft.challenge}</p>
              <p><strong>Approach:</strong> {draft.approach}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
