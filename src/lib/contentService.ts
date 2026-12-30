import { supabase, PUBLIC_BUCKET, DRAFTS_BUCKET } from './supabaseClient';
import {
  sanitizeHref,
  sanitizeImageSrc,
  generateSafeStoragePath,
  validateUploadFile,
} from './security';
import { FALLBACK_CONTENT } from '../data/fallbackContent';
import {
  localDeleteProject,
  localLoadAllContent,
  localLoadPublishedContent,
  localReorderProjects,
  localSaveDocument,
  localSaveExperience,
  localSaveProfile,
  localSaveProject,
  localSaveTools,
  localUploadFile,
} from './localStore';
import type {
  PortfolioContent,
  SiteProfile,
  ExperienceItem,
  ToolItem,
  DocumentItem,
  ProjectRecord,
  ProjectScreenshotRecord,
  ProjectLabel,
  KeyFigureItem,
  PhoneItem,
} from '../types/content';

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

function asPhoneArray(value: unknown): PhoneItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is { display: string; href: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as PhoneItem).display === 'string' &&
        typeof (item as PhoneItem).href === 'string'
    )
    .map((p) => ({
      display: p.display,
      href: sanitizeHref(p.href, '#'),
    }));
}

function asKeyFigures(value: unknown): KeyFigureItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is KeyFigureItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as KeyFigureItem).value === 'string' &&
        typeof (item as KeyFigureItem).label === 'string'
    )
    .map((f) => ({
      value: f.value,
      label: f.label,
      sampleNote: typeof f.sampleNote === 'string' && f.sampleNote ? f.sampleNote : undefined,
    }));
}

function mapProfileRow(row: Record<string, unknown>): SiteProfile {
  return {
    fullName: String(row.full_name || FALLBACK_CONTENT.profile.fullName),
    shortName: String(row.short_name || FALLBACK_CONTENT.profile.shortName),
    title: String(row.title || FALLBACK_CONTENT.profile.title),
    tagline: String(row.tagline || FALLBACK_CONTENT.profile.tagline),
    badges: asStringArray(row.badges),
    aboutParagraphs: asStringArray(row.about_paragraphs),
    targetRoles: asStringArray(row.target_roles),
    heroImagePath: typeof row.hero_image_path === 'string' ? row.hero_image_path : null,
    heroImageUrl:
      sanitizeImageSrc(typeof row.hero_image_url === 'string' ? row.hero_image_url : '') ||
      FALLBACK_CONTENT.profile.heroImageUrl,
    heroImageAlt: String(row.hero_image_alt || FALLBACK_CONTENT.profile.heroImageAlt),
    aboutImagePath: typeof row.about_image_path === 'string' ? row.about_image_path : null,
    aboutImageUrl:
      sanitizeImageSrc(typeof row.about_image_url === 'string' ? row.about_image_url : '') ||
      FALLBACK_CONTENT.profile.aboutImageUrl,
    aboutImageAlt: String(row.about_image_alt || FALLBACK_CONTENT.profile.aboutImageAlt),
    contactEmail: String(row.contact_email || FALLBACK_CONTENT.profile.contactEmail),
    contactPhones: asPhoneArray(row.contact_phones),
    contactLinkedin: sanitizeHref(
      typeof row.contact_linkedin === 'string' ? row.contact_linkedin : '',
      FALLBACK_CONTENT.profile.contactLinkedin
    ),
    contactLocation: String(row.contact_location || FALLBACK_CONTENT.profile.contactLocation),
  };
}

function mapProjectRow(
  row: Record<string, unknown>,
  screenshots: ProjectScreenshotRecord[]
): ProjectRecord {
  const rawLabel = String(row.label || 'Self-directed portfolio project');
  const label: ProjectLabel =
    rawLabel === 'Portfolio case study' || rawLabel === 'Client project'
      ? rawLabel
      : 'Self-directed portfolio project';

  return {
    id: String(row.id),
    slug: String(row.slug),
    sortOrder: Number(row.sort_order ?? 0),
    isPublished: Boolean(row.is_published),
    label,
    dateLabel: String(row.date_label || ''),
    title: String(row.title || ''),
    shortTitle: String(row.short_title || row.title || ''),
    oneLineSummary: String(row.one_line_summary || ''),
    toolTags: asStringArray(row.tool_tags),
    categories: asStringArray(row.categories),
    coverVariant: row.cover_variant === 'summit-graphic' ? 'summit-graphic' : 'image',
    coverImagePath: typeof row.cover_image_path === 'string' ? row.cover_image_path : null,
    coverImageUrl:
      typeof row.cover_image_url === 'string' && row.cover_image_url
        ? sanitizeImageSrc(row.cover_image_url) || null
        : null,
    coverImageAlt: String(row.cover_image_alt || ''),
    role: String(row.role || ''),
    tools: asStringArray(row.tools),
    objective: String(row.objective || ''),
    challenge: String(row.challenge || ''),
    biggestChallengeOvercome: String(row.biggest_challenge_overcome || ''),
    approach: String(row.approach || ''),
    keyFigures: asKeyFigures(row.key_figures),
    keyFiguresNote: String(row.key_figures_note || ''),
    responsibilities: asStringArray(row.responsibilities),
    deliverablesHeading: String(row.deliverables_heading || 'Deliverables'),
    deliverables: asStringArray(row.deliverables),
    limits: asStringArray(row.limits),
    caseStudyPdfPath: typeof row.case_study_pdf_path === 'string' ? row.case_study_pdf_path : null,
    caseStudyPdfUrl:
      typeof row.case_study_pdf_url === 'string' && row.case_study_pdf_url
        ? sanitizeHref(row.case_study_pdf_url, '') || null
        : null,
    caseStudyPdfFilename:
      typeof row.case_study_pdf_filename === 'string' ? row.case_study_pdf_filename : null,
    walkthroughTitle: String(row.walkthrough_title || 'Visual walkthrough'),
    walkthroughSubtitle: String(row.walkthrough_subtitle || ''),
    screenshots,
  };
}

async function resolveDisplayUrlForDraftPath(path: string | null, currentUrl: string): Promise<string> {
  if (!supabase || !path) return currentUrl;
  const { data, error } = await supabase.storage.from(DRAFTS_BUCKET).createSignedUrl(path, 300);
  if (error || !data?.signedUrl) return currentUrl;
  return data.signedUrl;
}

/**
 * Detects missing-table / PostgREST schema cache errors or RLS blocks
 * so the passwordless admin dashboard seamlessly falls back to local storage.
 */
function isSchemaOrAccessError(err: unknown): boolean {
  if (!err) return false;
  const msg = (
    typeof err === 'string'
      ? err
      : typeof err === 'object' && 'message' in err
        ? String((err as { message?: unknown }).message ?? '')
        : ''
  ).toLowerCase();
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '').toUpperCase()
      : '';

  return (
    code === 'PGRST205' ||
    code === 'PGRST204' ||
    code === '42P01' ||
    code === '42501' ||
    msg.includes('schema cache') ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist') ||
    msg.includes('row-level security') ||
    msg.includes('permission denied') ||
    msg.includes('bucket not found')
  );
}

/**
 * Loads ONLY published content for the public site.
 * Falls back to local browser storage when Supabase is not configured or tables are missing.
 */
export async function loadPublishedContent(): Promise<PortfolioContent | null> {
  if (!supabase) return localLoadPublishedContent();

  try {
    const [profileRes, expRes, toolsRes, docsRes, projRes, shotsRes] = await Promise.all([
      supabase.from('site_profile').select('*').eq('id', 1).maybeSingle(),
      supabase.from('experience_items').select('*').order('sort_order', { ascending: true }),
      supabase.from('tools').select('*').order('sort_order', { ascending: true }),
      supabase.from('documents').select('*').order('sort_order', { ascending: true }),
      supabase
        .from('projects')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }),
      supabase.from('project_screenshots').select('*').order('sort_order', { ascending: true }),
    ]);

    if (projRes.error && isSchemaOrAccessError(projRes.error)) {
      return localLoadPublishedContent();
    }

    if (profileRes.error && projRes.error) {
      return localLoadPublishedContent();
    }

    const shotsByProject = new Map<string, ProjectScreenshotRecord[]>();
    if (!shotsRes.error && Array.isArray(shotsRes.data)) {
      for (const s of shotsRes.data) {
        const pid = String(s.project_id);
        const list = shotsByProject.get(pid) ?? [];
        list.push({
          id: String(s.id),
          projectId: pid,
          sortOrder: Number(s.sort_order ?? 0),
          sectionKey: String(s.section_key || 'general'),
          filePath: typeof s.file_path === 'string' ? s.file_path : null,
          imageUrl: sanitizeImageSrc(String(s.image_url || '')),
          alt: String(s.alt || ''),
          caption: String(s.caption || ''),
          note: String(s.note || ''),
        });
        shotsByProject.set(pid, list);
      }
    }

    const profile = profileRes.data
      ? mapProfileRow(profileRes.data as Record<string, unknown>)
      : FALLBACK_CONTENT.profile;

    const experience: ExperienceItem[] =
      !expRes.error && expRes.data && expRes.data.length > 0
        ? expRes.data.map((r) => ({
            id: String(r.id),
            sortOrder: Number(r.sort_order ?? 0),
            label: String(r.label),
            value: String(r.value),
          }))
        : FALLBACK_CONTENT.experience;

    const tools: ToolItem[] =
      !toolsRes.error && toolsRes.data && toolsRes.data.length > 0
        ? toolsRes.data.map((r) => ({
            id: String(r.id),
            sortOrder: Number(r.sort_order ?? 0),
            name: String(r.name),
            logoUrl: sanitizeImageSrc(String(r.logo_url || '')),
            fallbackInitials: String(r.fallback_initials || 'PM'),
            color: /^#[0-9A-Fa-f]{6}$/.test(String(r.color || '')) ? String(r.color) : '#5B7CFA',
          }))
        : FALLBACK_CONTENT.tools;

    const documents: DocumentItem[] =
      !docsRes.error && docsRes.data && docsRes.data.length > 0
        ? docsRes.data.map((r) => ({
            id: String(r.id),
            docKey: String(r.doc_key),
            sortOrder: Number(r.sort_order ?? 0),
            title: String(r.title),
            format: String(r.format),
            description: String(r.description),
            filePath: typeof r.file_path === 'string' ? r.file_path : null,
            fileUrl: sanitizeHref(String(r.file_url || ''), '#'),
            downloadFilename: String(r.download_filename || 'document.pdf'),
          }))
        : FALLBACK_CONTENT.documents;

    const projects: ProjectRecord[] =
      !projRes.error && projRes.data && projRes.data.length > 0
        ? projRes.data.map((r) =>
            mapProjectRow(r as Record<string, unknown>, shotsByProject.get(String(r.id)) ?? [])
          )
        : FALLBACK_CONTENT.projects;

    return { source: 'supabase', profile, experience, tools, documents, projects };
  } catch {
    return localLoadPublishedContent();
  }
}

/**
 * Admin load: includes BOTH published AND draft projects (protected by RLS + aal2).
 */
export async function adminLoadAllContent(): Promise<PortfolioContent> {
  if (!supabase) return localLoadAllContent();

  try {
    const [profileRes, expRes, toolsRes, docsRes, projRes, shotsRes] = await Promise.all([
      supabase.from('site_profile').select('*').eq('id', 1).maybeSingle(),
      supabase.from('experience_items').select('*').order('sort_order', { ascending: true }),
      supabase.from('tools').select('*').order('sort_order', { ascending: true }),
      supabase.from('documents').select('*').order('sort_order', { ascending: true }),
      supabase.from('projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('project_screenshots').select('*').order('sort_order', { ascending: true }),
    ]);

    if (projRes.error) {
      if (isSchemaOrAccessError(projRes.error)) {
        return localLoadAllContent();
      }
      throw new Error(projRes.error.message);
    }

  const publishedProjectIds = new Set(
    (projRes.data ?? []).filter((p) => p.is_published).map((p) => String(p.id))
  );

  const shotsByProject = new Map<string, ProjectScreenshotRecord[]>();
  for (const s of shotsRes.data ?? []) {
    const pid = String(s.project_id);
    const filePath = typeof s.file_path === 'string' ? s.file_path : null;
    const rawUrl = String(s.image_url || '');
    const displayUrl =
      !publishedProjectIds.has(pid) && filePath?.startsWith('draft-')
        ? await resolveDisplayUrlForDraftPath(filePath, rawUrl)
        : sanitizeImageSrc(rawUrl);

    const list = shotsByProject.get(pid) ?? [];
    list.push({
      id: String(s.id),
      projectId: pid,
      sortOrder: Number(s.sort_order ?? 0),
      sectionKey: String(s.section_key || 'general'),
      filePath,
      imageUrl: displayUrl,
      alt: String(s.alt || ''),
      caption: String(s.caption || ''),
      note: String(s.note || ''),
    });
    shotsByProject.set(pid, list);
  }

  const projects: ProjectRecord[] = [];
  for (const r of projRes.data ?? []) {
    const record = mapProjectRow(r as Record<string, unknown>, shotsByProject.get(String(r.id)) ?? []);
    if (!record.isPublished && record.coverImagePath?.startsWith('draft-')) {
      record.coverImageUrl = await resolveDisplayUrlForDraftPath(
        record.coverImagePath,
        record.coverImageUrl ?? ''
      );
    }
    if (!record.isPublished && record.caseStudyPdfPath?.startsWith('draft-')) {
      record.caseStudyPdfUrl = await resolveDisplayUrlForDraftPath(
        record.caseStudyPdfPath,
        record.caseStudyPdfUrl ?? ''
      );
    }
    projects.push(record);
  }

  return {
    source: 'supabase',
    profile: profileRes.data
      ? mapProfileRow(profileRes.data as Record<string, unknown>)
      : FALLBACK_CONTENT.profile,
    experience: (expRes.data ?? []).map((r) => ({
      id: String(r.id),
      sortOrder: Number(r.sort_order ?? 0),
      label: String(r.label),
      value: String(r.value),
    })),
    tools: (toolsRes.data ?? []).map((r) => ({
      id: String(r.id),
      sortOrder: Number(r.sort_order ?? 0),
      name: String(r.name),
      logoUrl: sanitizeImageSrc(String(r.logo_url || '')),
      fallbackInitials: String(r.fallback_initials || 'PM'),
      color: /^#[0-9A-Fa-f]{6}$/.test(String(r.color || '')) ? String(r.color) : '#5B7CFA',
    })),
    documents: (docsRes.data ?? []).map((r) => ({
      id: String(r.id),
      docKey: String(r.doc_key),
      sortOrder: Number(r.sort_order ?? 0),
      title: String(r.title),
      format: String(r.format),
      description: String(r.description),
      filePath: typeof r.file_path === 'string' ? r.file_path : null,
      fileUrl: sanitizeHref(String(r.file_url || ''), '#'),
      downloadFilename: String(r.download_filename || 'document.pdf'),
    })),
      projects,
    };
  } catch (err) {
    if (isSchemaOrAccessError(err)) {
      return localLoadAllContent();
    }
    throw err;
  }
}

export async function adminUploadFile(
  file: File,
  kind: 'image' | 'pdf',
  targetBucket: 'public' | 'drafts',
  folder: string
): Promise<{ path: string; url: string; bucket: string }> {
  if (!supabase) return localUploadFile(file, kind, folder);

  const check = await validateUploadFile(file, kind);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const bucket = targetBucket === 'drafts' ? DRAFTS_BUCKET : PUBLIC_BUCKET;
  const safeFolder = targetBucket === 'drafts' ? `draft-${folder}` : folder;
  const path = generateSafeStoragePath(safeFolder, check.ext);

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: check.contentType,
    upsert: false,
    cacheControl: '3600',
  });
  if (error) {
    if (isSchemaOrAccessError(error)) {
      return localUploadFile(file, kind, folder);
    }
    throw new Error(error.message);
  }

  if (bucket === PUBLIC_BUCKET) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return { path, url: data.publicUrl, bucket };
  }

  const { data, error: signErr } = await supabase.storage.from(bucket).createSignedUrl(path, 300);
  if (signErr || !data?.signedUrl) {
    throw new Error('Uploaded privately, but could not generate preview URL.');
  }
  return { path, url: data.signedUrl, bucket };
}

export async function adminDeleteStorageFile(bucket: 'public' | 'drafts', path: string | null) {
  if (!supabase || !path) return;
  const bucketName = bucket === 'drafts' ? DRAFTS_BUCKET : PUBLIC_BUCKET;
  await supabase.storage.from(bucketName).remove([path]);
}

async function moveFileBetweenBuckets(
  fromBucket: string,
  toBucket: string,
  fromPath: string,
  targetFolder: string
): Promise<{ path: string; url: string }> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data: blob, error: dlErr } = await supabase.storage.from(fromBucket).download(fromPath);
  if (dlErr || !blob) throw new Error(`Could not move file ${fromPath}: ${dlErr?.message ?? 'missing'}`);

  const extMatch = fromPath.match(/\.(jpg|jpeg|png|webp|pdf)$/i);
  const rawExt = (extMatch?.[1]?.toLowerCase() ?? 'jpg') as 'jpg' | 'jpeg' | 'png' | 'webp' | 'pdf';
  const ext: 'jpg' | 'png' | 'webp' | 'pdf' = rawExt === 'jpeg' ? 'jpg' : rawExt;
  const contentType =
    ext === 'pdf'
      ? 'application/pdf'
      : ext === 'png'
      ? 'image/png'
      : ext === 'webp'
      ? 'image/webp'
      : 'image/jpeg';

  const newPath = generateSafeStoragePath(targetFolder, ext);
  const { error: upErr } = await supabase.storage.from(toBucket).upload(newPath, blob, {
    contentType,
    upsert: false,
  });
  if (upErr) throw new Error(`Could not publish file: ${upErr.message}`);

  await supabase.storage.from(fromBucket).remove([fromPath]);

  if (toBucket === PUBLIC_BUCKET) {
    const { data } = supabase.storage.from(toBucket).getPublicUrl(newPath);
    return { path: newPath, url: data.publicUrl };
  }
  const { data } = await supabase.storage.from(toBucket).createSignedUrl(newPath, 300);
  return { path: newPath, url: data?.signedUrl ?? '' };
}

export async function adminSaveProfile(profile: SiteProfile) {
  if (!supabase) return localSaveProfile(profile);

  const { error } = await supabase.from('site_profile').upsert({
    id: 1,
    full_name: profile.fullName.trim(),
    short_name: profile.shortName.trim(),
    title: profile.title.trim(),
    tagline: profile.tagline.trim(),
    badges: profile.badges,
    about_paragraphs: profile.aboutParagraphs,
    target_roles: profile.targetRoles,
    hero_image_path: profile.heroImagePath,
    hero_image_url: sanitizeImageSrc(profile.heroImageUrl) || null,
    hero_image_alt: profile.heroImageAlt.trim(),
    about_image_path: profile.aboutImagePath,
    about_image_url: sanitizeImageSrc(profile.aboutImageUrl) || null,
    about_image_alt: profile.aboutImageAlt.trim(),
    contact_email: profile.contactEmail.trim(),
    contact_phones: profile.contactPhones.map((p) => ({
      display: p.display.trim(),
      href: sanitizeHref(p.href, '#'),
    })),
    contact_linkedin: sanitizeHref(profile.contactLinkedin, 'https://www.linkedin.com'),
    contact_location: profile.contactLocation.trim(),
  });
  if (error) {
    if (isSchemaOrAccessError(error)) {
      return localSaveProfile(profile);
    }
    throw new Error(error.message);
  }
}

export async function adminSaveExperience(items: ExperienceItem[]) {
  if (!supabase) return localSaveExperience(items);
  const { error: delErr } = await supabase.from('experience_items').delete().neq('sort_order', -1);
  if (delErr) {
    if (isSchemaOrAccessError(delErr)) {
      return localSaveExperience(items);
    }
    throw new Error(delErr.message);
  }
  if (items.length === 0) return;

  const { error } = await supabase.from('experience_items').insert(
    items.map((item, idx) => ({
      sort_order: idx,
      label: item.label.trim(),
      value: item.value.trim(),
    }))
  );
  if (error) {
    if (isSchemaOrAccessError(error)) {
      return localSaveExperience(items);
    }
    throw new Error(error.message);
  }
}

export async function adminSaveTools(items: ToolItem[]) {
  if (!supabase) return localSaveTools(items);
  const { error: delErr } = await supabase.from('tools').delete().neq('sort_order', -1);
  if (delErr) {
    if (isSchemaOrAccessError(delErr)) {
      return localSaveTools(items);
    }
    throw new Error(delErr.message);
  }
  if (items.length === 0) return;

  const { error } = await supabase.from('tools').insert(
    items.map((tool, idx) => ({
      sort_order: idx,
      name: tool.name.trim(),
      logo_url: sanitizeImageSrc(tool.logoUrl),
      fallback_initials: tool.fallbackInitials.trim().slice(0, 4) || 'PM',
      color: /^#[0-9A-Fa-f]{6}$/.test(tool.color) ? tool.color : '#5B7CFA',
    }))
  );
  if (error) {
    if (isSchemaOrAccessError(error)) {
      return localSaveTools(items);
    }
    throw new Error(error.message);
  }
}

export async function adminSaveDocument(doc: DocumentItem) {
  if (!supabase) return localSaveDocument(doc);
  const { error } = await supabase.from('documents').upsert(
    {
      doc_key: doc.docKey,
      sort_order: doc.sortOrder,
      title: doc.title.trim(),
      format: doc.format.trim(),
      description: doc.description.trim(),
      file_path: doc.filePath,
      file_url: sanitizeHref(doc.fileUrl, '#'),
      download_filename: doc.downloadFilename.trim(),
    },
    { onConflict: 'doc_key' }
  );
  if (error) {
    if (isSchemaOrAccessError(error)) {
      return localSaveDocument(doc);
    }
    throw new Error(error.message);
  }
}

export async function adminSaveProject(project: ProjectRecord, wasPublished: boolean): Promise<ProjectRecord> {
  if (!supabase) return localSaveProject(project);

  const next = { ...project, screenshots: project.screenshots.map((s) => ({ ...s })) };

  try {
    // Promote private draft files to portfolio-public on publish, or move back to private on unpublish
    if (next.isPublished && !wasPublished) {
      if (next.coverImagePath?.startsWith('draft-')) {
        const moved = await moveFileBetweenBuckets(DRAFTS_BUCKET, PUBLIC_BUCKET, next.coverImagePath, 'projects');
        next.coverImagePath = moved.path;
        next.coverImageUrl = moved.url;
      }
      if (next.caseStudyPdfPath?.startsWith('draft-')) {
        const moved = await moveFileBetweenBuckets(DRAFTS_BUCKET, PUBLIC_BUCKET, next.caseStudyPdfPath, 'projects');
        next.caseStudyPdfPath = moved.path;
        next.caseStudyPdfUrl = moved.url;
      }
      for (const s of next.screenshots) {
        if (s.filePath?.startsWith('draft-')) {
          const moved = await moveFileBetweenBuckets(DRAFTS_BUCKET, PUBLIC_BUCKET, s.filePath, 'screenshots');
          s.filePath = moved.path;
          s.imageUrl = moved.url;
        }
      }
    } else if (!next.isPublished && wasPublished) {
      if (next.coverImagePath && !next.coverImagePath.startsWith('draft-')) {
        const moved = await moveFileBetweenBuckets(PUBLIC_BUCKET, DRAFTS_BUCKET, next.coverImagePath, 'draft-projects');
        next.coverImagePath = moved.path;
        next.coverImageUrl = moved.url;
      }
      if (next.caseStudyPdfPath && !next.caseStudyPdfPath.startsWith('draft-')) {
        const moved = await moveFileBetweenBuckets(PUBLIC_BUCKET, DRAFTS_BUCKET, next.caseStudyPdfPath, 'draft-projects');
        next.caseStudyPdfPath = moved.path;
        next.caseStudyPdfUrl = moved.url;
      }
      for (const s of next.screenshots) {
        if (s.filePath && !s.filePath.startsWith('draft-')) {
          const moved = await moveFileBetweenBuckets(PUBLIC_BUCKET, DRAFTS_BUCKET, s.filePath, 'draft-screenshots');
          s.filePath = moved.path;
          s.imageUrl = moved.url;
        }
      }
    }

    const payload = {
      slug: next.slug.trim(),
      sort_order: next.sortOrder,
      is_published: next.isPublished,
      label: next.label,
      date_label: next.dateLabel.trim(),
      title: next.title.trim(),
      short_title: next.shortTitle.trim() || next.title.trim(),
      one_line_summary: next.oneLineSummary.trim(),
      tool_tags: next.toolTags,
      categories: next.categories,
      cover_variant: next.coverVariant,
      cover_image_path: next.coverImagePath,
      cover_image_url: next.coverImagePath?.startsWith('draft-')
        ? ''
        : sanitizeImageSrc(next.coverImageUrl) || null,
      cover_image_alt: next.coverImageAlt.trim(),
      role: next.role.trim(),
      tools: next.tools,
      objective: next.objective.trim(),
      challenge: next.challenge.trim(),
      biggest_challenge_overcome: next.biggestChallengeOvercome.trim(),
      approach: next.approach.trim(),
      key_figures: next.keyFigures,
      key_figures_note: next.keyFiguresNote.trim(),
      responsibilities: next.responsibilities,
      deliverables_heading: next.deliverablesHeading.trim() || 'Deliverables',
      deliverables: next.deliverables,
      limits: next.limits,
      case_study_pdf_path: next.caseStudyPdfPath,
      case_study_pdf_url: next.caseStudyPdfPath?.startsWith('draft-')
        ? ''
        : sanitizeHref(next.caseStudyPdfUrl, '') || null,
      case_study_pdf_filename: next.caseStudyPdfFilename,
      walkthrough_title: next.walkthroughTitle.trim() || 'Visual walkthrough',
      walkthrough_subtitle: next.walkthroughSubtitle.trim(),
    };

    let savedId = next.id;
    if (savedId.startsWith('new-') || savedId.startsWith('builtin-') || savedId.startsWith('proj-')) {
      const { data, error } = await supabase.from('projects').insert(payload).select('id').single();
      if (error) {
        if (isSchemaOrAccessError(error)) {
          return localSaveProject(project);
        }
        throw new Error(error.message);
      }
      savedId = String(data.id);
    } else {
      const { error } = await supabase.from('projects').update(payload).eq('id', savedId);
      if (error) {
        if (isSchemaOrAccessError(error)) {
          return localSaveProject(project);
        }
        throw new Error(error.message);
      }
    }

    // Replace screenshots cleanly for this project
    const { error: delShotErr } = await supabase
      .from('project_screenshots')
      .delete()
      .eq('project_id', savedId);
    if (delShotErr) {
      if (isSchemaOrAccessError(delShotErr)) {
        return localSaveProject(project);
      }
      throw new Error(delShotErr.message);
    }

    if (next.screenshots.length > 0) {
      const { error: insShotErr } = await supabase.from('project_screenshots').insert(
        next.screenshots.map((shot, idx) => ({
          project_id: savedId,
          sort_order: idx,
          section_key: shot.sectionKey || 'general',
          file_path: shot.filePath,
          image_url: shot.filePath?.startsWith('draft-')
            ? `/${shot.filePath}`
            : sanitizeImageSrc(shot.imageUrl),
          alt: shot.alt.trim() || shot.caption.trim().slice(0, 120),
          caption: shot.caption.trim(),
          note: shot.note.trim(),
        }))
      );
      if (insShotErr) {
        if (isSchemaOrAccessError(insShotErr)) {
          return localSaveProject(project);
        }
        throw new Error(insShotErr.message);
      }
    }

    return { ...next, id: savedId };
  } catch (err) {
    if (isSchemaOrAccessError(err)) {
      return localSaveProject(project);
    }
    throw err;
  }
}

export async function adminDeleteProject(project: ProjectRecord) {
  if (!supabase || project.id.startsWith('builtin-') || project.id.startsWith('proj-')) {
    return localDeleteProject(project);
  }
  if (!project.id.startsWith('new-')) {
    const { error } = await supabase.from('projects').delete().eq('id', project.id);
    if (error) {
      if (isSchemaOrAccessError(error)) {
        return localDeleteProject(project);
      }
      throw new Error(error.message);
    }
  }

  const bucket: 'public' | 'drafts' = project.isPublished ? 'public' : 'drafts';
  await adminDeleteStorageFile(bucket, project.coverImagePath);
  await adminDeleteStorageFile(bucket, project.caseStudyPdfPath);
  for (const s of project.screenshots) {
    await adminDeleteStorageFile(bucket, s.filePath);
  }
}

export async function adminReorderProjects(projects: ProjectRecord[]) {
  if (!supabase || projects.some((p) => p.id.startsWith('builtin-') || p.id.startsWith('proj-'))) {
    return localReorderProjects(projects);
  }
  for (let i = 0; i < projects.length; i++) {
    const p = projects[i];
    if (p.id.startsWith('new-')) continue;
    const { error } = await supabase.from('projects').update({ sort_order: i }).eq('id', p.id);
    if (error) {
      if (isSchemaOrAccessError(error)) {
        return localReorderProjects(projects);
      }
      throw new Error(error.message);
    }
  }
}
