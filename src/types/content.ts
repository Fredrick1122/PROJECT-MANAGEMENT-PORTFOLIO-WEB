export type ProjectLabel =
  | 'Self-directed portfolio project'
  | 'Portfolio case study'
  | 'Client project';

export interface PhoneItem {
  display: string;
  href: string;
}

export interface SiteProfile {
  fullName: string;
  shortName: string;
  title: string;
  tagline: string;
  badges: string[];
  aboutParagraphs: string[];
  targetRoles: string[];
  heroImagePath: string | null;
  heroImageUrl: string;
  heroImageAlt: string;
  aboutImagePath: string | null;
  aboutImageUrl: string;
  aboutImageAlt: string;
  contactEmail: string;
  contactPhones: PhoneItem[];
  contactLinkedin: string;
  contactLocation: string;
}

export interface ExperienceItem {
  id: string;
  sortOrder: number;
  label: string;
  value: string;
}

export interface ToolItem {
  id: string;
  sortOrder: number;
  name: string;
  logoUrl: string;
  fallbackInitials: string;
  color: string;
}

export interface DocumentItem {
  id: string;
  docKey: string;
  sortOrder: number;
  title: string;
  format: string;
  description: string;
  filePath: string | null;
  fileUrl: string;
  downloadFilename: string;
}

export interface KeyFigureItem {
  value: string;
  label: string;
  sampleNote?: string;
}

export interface ProjectScreenshotRecord {
  id: string;
  projectId: string;
  sortOrder: number;
  sectionKey: string;
  filePath: string | null;
  imageUrl: string;
  alt: string;
  caption: string;
  note: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  sortOrder: number;
  isPublished: boolean;
  label: ProjectLabel;
  dateLabel: string;
  title: string;
  shortTitle: string;
  oneLineSummary: string;
  toolTags: string[];
  categories: string[];
  coverVariant: 'image' | 'summit-graphic';
  coverImagePath: string | null;
  coverImageUrl: string | null;
  coverImageAlt: string;
  role: string;
  tools: string[];
  objective: string;
  challenge: string;
  biggestChallengeOvercome: string;
  approach: string;
  keyFigures: KeyFigureItem[];
  keyFiguresNote: string;
  responsibilities: string[];
  deliverablesHeading: string;
  deliverables: string[];
  limits: string[];
  caseStudyPdfPath: string | null;
  caseStudyPdfUrl: string | null;
  caseStudyPdfFilename: string | null;
  walkthroughTitle: string;
  walkthroughSubtitle: string;
  screenshots: ProjectScreenshotRecord[];
  isCustomized?: boolean;
}

export interface PortfolioContent {
  source: 'fallback' | 'local' | 'supabase';
  profile: SiteProfile;
  experience: ExperienceItem[];
  tools: ToolItem[];
  documents: DocumentItem[];
  projects: ProjectRecord[];
}
