import { FALLBACK_CONTENT } from '../data/fallbackContent';
import { validateUploadFile } from './security';
import type {
  DocumentItem,
  ExperienceItem,
  PortfolioContent,
  ProjectRecord,
  SiteProfile,
  ToolItem,
} from '../types/content';

const STORAGE_KEY = 'gabriel_portfolio_content_v1';
const DB_NAME = 'gabriel_portfolio_media_v1';
const STORE_NAME = 'files';
const IDB_PREFIX = 'idb:';
export const CONTENT_UPDATED_EVENT = 'portfolio-content-updated';

// Cache active object URLs so repeated renders don't leak or flicker
const objectUrlCache = new Map<string, string>();

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Could not open local media storage.'));
  });
}

async function idbPutFile(key: string, blob: Blob): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not save uploaded file.'));
  });
}

async function idbGetFile(key: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbDeleteFile(key: string): Promise<void> {
  try {
    const existingUrl = objectUrlCache.get(key);
    if (existingUrl) {
      URL.revokeObjectURL(existingUrl);
      objectUrlCache.delete(key);
    }
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore cleanup errors
  }
}

async function resolveFileUrl(path: string | null | undefined, fallbackUrl: string | null | undefined): Promise<string> {
  if (path && path.startsWith(IDB_PREFIX)) {
    const cached = objectUrlCache.get(path);
    if (cached) return cached;
    const blob = await idbGetFile(path);
    if (blob) {
      const url = URL.createObjectURL(blob);
      objectUrlCache.set(path, url);
      return url;
    }
  }
  return fallbackUrl ?? '';
}

function readRawStoredContent(): PortfolioContent | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PortfolioContent>;
    if (!parsed || typeof parsed !== 'object') return null;

    return {
      source: 'local',
      profile: {
        ...FALLBACK_CONTENT.profile,
        ...(parsed.profile ?? {}),
      },
      experience:
        Array.isArray(parsed.experience) && parsed.experience.length > 0
          ? parsed.experience
          : FALLBACK_CONTENT.experience,
      tools:
        Array.isArray(parsed.tools) && parsed.tools.length > 0
          ? parsed.tools
          : FALLBACK_CONTENT.tools,
      documents:
        Array.isArray(parsed.documents) && parsed.documents.length > 0
          ? parsed.documents
          : FALLBACK_CONTENT.documents,
      projects:
        Array.isArray(parsed.projects)
          ? parsed.projects
          : FALLBACK_CONTENT.projects,
    };
  } catch {
    return null;
  }
}

function writeRawStoredContent(next: PortfolioContent): void {
  const sanitizedProjects = next.projects.map((p) => ({
    ...p,
    coverImageUrl: p.coverImagePath?.startsWith(IDB_PREFIX) ? '' : p.coverImageUrl,
    caseStudyPdfUrl: p.caseStudyPdfPath?.startsWith(IDB_PREFIX) ? '' : p.caseStudyPdfUrl,
    screenshots: p.screenshots.map((s) => ({
      ...s,
      imageUrl: s.filePath?.startsWith(IDB_PREFIX) ? '' : s.imageUrl,
    })),
  }));

  const sanitizedProfile: SiteProfile = {
    ...next.profile,
    heroImageUrl: next.profile.heroImagePath?.startsWith(IDB_PREFIX)
      ? FALLBACK_CONTENT.profile.heroImageUrl
      : next.profile.heroImageUrl,
    aboutImageUrl: next.profile.aboutImagePath?.startsWith(IDB_PREFIX)
      ? FALLBACK_CONTENT.profile.aboutImageUrl
      : next.profile.aboutImageUrl,
  };

  const sanitizedDocs: DocumentItem[] = next.documents.map((d) => ({
    ...d,
    fileUrl: d.filePath?.startsWith(IDB_PREFIX) ? '' : d.fileUrl,
  }));

  const payload: PortfolioContent = {
    ...next,
    source: 'local',
    profile: sanitizedProfile,
    documents: sanitizedDocs,
    projects: sanitizedProjects,
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent(CONTENT_UPDATED_EVENT));
}

async function hydrateContent(raw: PortfolioContent): Promise<PortfolioContent> {
  const heroImageUrl = await resolveFileUrl(raw.profile.heroImagePath, raw.profile.heroImageUrl);
  const aboutImageUrl = await resolveFileUrl(raw.profile.aboutImagePath, raw.profile.aboutImageUrl);

  const documents = await Promise.all(
    raw.documents.map(async (d) => ({
      ...d,
      fileUrl: await resolveFileUrl(d.filePath, d.fileUrl),
    }))
  );

  const projects = await Promise.all(
    raw.projects.map(async (p) => {
      const coverImageUrl = p.coverImagePath?.startsWith(IDB_PREFIX)
        ? (await resolveFileUrl(p.coverImagePath, p.coverImageUrl)) || null
        : p.coverImageUrl;
      const caseStudyPdfUrl = p.caseStudyPdfPath?.startsWith(IDB_PREFIX)
        ? (await resolveFileUrl(p.caseStudyPdfPath, p.caseStudyPdfUrl)) || null
        : p.caseStudyPdfUrl;
      const screenshots = await Promise.all(
        p.screenshots.map(async (s) => ({
          ...s,
          imageUrl: await resolveFileUrl(s.filePath, s.imageUrl),
        }))
      );
      return {
        ...p,
        coverImageUrl,
        caseStudyPdfUrl,
        screenshots,
      };
    })
  );

  return {
    ...raw,
    source: 'local',
    profile: {
      ...raw.profile,
      heroImageUrl: heroImageUrl || FALLBACK_CONTENT.profile.heroImageUrl,
      aboutImageUrl: aboutImageUrl || FALLBACK_CONTENT.profile.aboutImageUrl,
    },
    documents,
    projects,
  };
}

function getBaseContent(): PortfolioContent {
  return readRawStoredContent() ?? {
    ...FALLBACK_CONTENT,
    source: 'local',
    projects: FALLBACK_CONTENT.projects.map((p) => ({
      ...p,
      screenshots: p.screenshots.map((s) => ({ ...s })),
    })),
  };
}

export async function localLoadAllContent(): Promise<PortfolioContent> {
  const stored = readRawStoredContent();
  if (!stored) {
    return {
      ...FALLBACK_CONTENT,
      source: 'fallback',
    };
  }
  return hydrateContent(stored);
}

export async function localLoadPublishedContent(): Promise<PortfolioContent> {
  const stored = readRawStoredContent();
  if (!stored) {
    return {
      ...FALLBACK_CONTENT,
      source: 'fallback',
    };
  }
  const hydrated = await hydrateContent(stored);
  return {
    ...hydrated,
    projects: hydrated.projects.filter((p) => p.isPublished),
  };
}

export async function localUploadFile(
  file: File,
  kind: 'image' | 'pdf',
  folder: string
): Promise<{ path: string; url: string; bucket: string }> {
  const check = await validateUploadFile(file, kind);
  if (!check.ok) {
    throw new Error(check.error);
  }
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const key = `${IDB_PREFIX}${folder}/${id}.${check.ext}`;
  const blob = new Blob([await file.arrayBuffer()], { type: check.contentType });
  await idbPutFile(key, blob);
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(key, url);
  return { path: key, url, bucket: 'local' };
}

export async function localSaveProfile(profile: SiteProfile): Promise<void> {
  const base = getBaseContent();
  writeRawStoredContent({
    ...base,
    profile: { ...profile },
  });
}

export async function localSaveExperience(items: ExperienceItem[]): Promise<void> {
  const base = getBaseContent();
  writeRawStoredContent({
    ...base,
    experience: items.map((item, idx) => ({ ...item, sortOrder: idx })),
  });
}

export async function localSaveTools(items: ToolItem[]): Promise<void> {
  const base = getBaseContent();
  writeRawStoredContent({
    ...base,
    tools: items.map((item, idx) => ({ ...item, sortOrder: idx })),
  });
}

export async function localSaveDocument(doc: DocumentItem): Promise<void> {
  const base = getBaseContent();
  const docs = base.documents.map((existing) =>
    existing.docKey === doc.docKey || existing.id === doc.id ? { ...doc } : existing
  );
  writeRawStoredContent({
    ...base,
    documents: docs,
  });
}

export async function localSaveProject(project: ProjectRecord): Promise<ProjectRecord> {
  const base = getBaseContent();
  const isNew = project.id.startsWith('new-');
  const savedId = isNew ? `proj-${Date.now()}` : project.id;

  let uniqueSlug = project.slug.trim();
  const takenSlugs = new Set(base.projects.filter((p) => p.id !== savedId).map((p) => p.slug));
  if (takenSlugs.has(uniqueSlug)) {
    let suffix = 2;
    while (takenSlugs.has(`${uniqueSlug}-${suffix}`)) {
      suffix += 1;
    }
    uniqueSlug = `${uniqueSlug}-${suffix}`;
  }

  const saved: ProjectRecord = {
    ...project,
    id: savedId,
    slug: uniqueSlug,
    isCustomized: true,
    screenshots: project.screenshots.map((shot, idx) => ({
      ...shot,
      projectId: savedId,
      sortOrder: idx,
    })),
  };

  const existingIdx = base.projects.findIndex((p) => p.id === savedId);
  const nextProjects = [...base.projects];
  if (existingIdx >= 0) {
    nextProjects[existingIdx] = saved;
  } else {
    saved.sortOrder = nextProjects.length;
    nextProjects.push(saved);
  }

  writeRawStoredContent({
    ...base,
    projects: nextProjects,
  });

  return saved;
}

export async function localDeleteProject(project: ProjectRecord): Promise<void> {
  const base = getBaseContent();
  if (project.coverImagePath?.startsWith(IDB_PREFIX)) {
    await idbDeleteFile(project.coverImagePath);
  }
  if (project.caseStudyPdfPath?.startsWith(IDB_PREFIX)) {
    await idbDeleteFile(project.caseStudyPdfPath);
  }
  for (const s of project.screenshots) {
    if (s.filePath?.startsWith(IDB_PREFIX)) {
      await idbDeleteFile(s.filePath);
    }
  }

  const nextProjects = base.projects
    .filter((p) => p.id !== project.id)
    .map((p, idx) => ({ ...p, sortOrder: idx }));

  writeRawStoredContent({
    ...base,
    projects: nextProjects,
  });
}

export async function localReorderProjects(projects: ProjectRecord[]): Promise<void> {
  const base = getBaseContent();
  const orderMap = new Map(projects.map((p, idx) => [p.id, idx]));
  const nextProjects = [...base.projects]
    .sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999))
    .map((p, idx) => ({ ...p, sortOrder: idx }));

  writeRawStoredContent({
    ...base,
    projects: nextProjects,
  });
}
