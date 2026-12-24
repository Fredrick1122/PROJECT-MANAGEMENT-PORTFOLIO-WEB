import {
  Document,
  Page,
  Text,
  View,
  Image,
  Link,
  Font,
  StyleSheet,
} from '@react-pdf/renderer';
import {
  PROFILE,
  EXPERIENCE_ITEMS,
  DELIVERY_STEPS,
  PROJECT_HUB,
  PROJECT_NEXUS,
  PROJECT_SUMMIT,
  PROJECTS,
} from '../data/portfolio';
import type { PortfolioContent } from '../types/content';

let fontsRegistered = false;

export function registerPortfolioFonts(sources: {
  regular: string;
  semibold: string;
  bold: string;
}) {
  if (fontsRegistered) return;
  fontsRegistered = true;
  Font.register({
    family: 'Manrope',
    fonts: [
      { src: sources.regular, fontWeight: 400 },
      { src: sources.semibold, fontWeight: 600 },
      { src: sources.bold, fontWeight: 700 },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
}

export interface PdfAssets {
  heroImage: string;
  toolLogos: { name: string; src: string | null; initials: string; color: string }[];
  hub01: string;
  hub02: string;
  hub04: string;
  hub06: string;
  hub07: string;
  hub08: string;
  hub09: string;
  nexus01: string;
  nexus02: string;
  nexus07: string;
  nexus08: string;
  nexus09: string;
}

const COLORS = {
  navy: '#0E1424',
  navyCard: '#1A2138',
  white: '#FFFFFF',
  muted: '#F4F6FB',
  border: '#E2E8F0',
  slateDark: '#1E293B',
  slate: '#475569',
  slateLight: '#64748B',
  teal: '#3FC1C9',
  tealText: '#0F7C85',
  purple: '#6C5CE7',
  purpleSoft: '#A599F5',
  amber: '#F5A623',
};

const s = StyleSheet.create({
  // Cover Page
  coverPage: {
    backgroundColor: COLORS.navy,
    color: COLORS.white,
    paddingHorizontal: 40,
    paddingTop: 42,
    paddingBottom: 36,
    fontFamily: 'Manrope', fontWeight: 400,
    justifyContent: 'space-between',
  },
  coverTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#25304D',
    paddingBottom: 14,
  },
  coverBrand: {
    fontSize: 11,
    fontFamily: 'Manrope', fontWeight: 700,
    color: COLORS.white,
    letterSpacing: 0.4,
  },
  coverDateTag: {
    fontSize: 9,
    color: COLORS.teal,
  },
  coverBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
    marginTop: 28,
    marginBottom: 24,
  },
  coverTextCol: {
    flex: 1,
  },
  coverTitleKicker: {
    fontSize: 10,
    fontFamily: 'Manrope', fontWeight: 700,
    color: COLORS.teal,
    marginBottom: 10,
    lineHeight: 1.4,
  },
  coverName: {
    fontSize: 28,
    fontFamily: 'Manrope', fontWeight: 700,
    color: COLORS.white,
    lineHeight: 1.18,
  },
  coverTagline: {
    fontSize: 11.5,
    color: '#CBD5E1',
    lineHeight: 1.55,
    marginTop: 14,
  },
  coverBadges: {
    fontSize: 9.5,
    color: '#E2E8F0',
    marginTop: 14,
    lineHeight: 1.5,
  },
  coverPhotoFrame: {
    width: 176,
    height: 220,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: COLORS.white,
  },
  coverPhoto: {
    width: 176,
    height: 220,
    objectFit: 'cover',
  },
  coverMetricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  coverMetricBox: {
    flex: 1,
    backgroundColor: COLORS.navyCard,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#293452',
    padding: 14,
  },
  coverMetricVal: {
    fontSize: 18,
    fontFamily: 'Manrope', fontWeight: 700,
    color: COLORS.amber,
  },
  coverMetricLabel: {
    fontSize: 8.5,
    color: '#CBD5E1',
    marginTop: 4,
  },
  coverContactBox: {
    backgroundColor: COLORS.navyCard,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#293452',
    padding: 16,
    marginTop: 22,
  },
  coverContactTitle: {
    fontSize: 9,
    fontFamily: 'Manrope', fontWeight: 700,
    color: COLORS.teal,
    marginBottom: 10,
    letterSpacing: 0.4,
  },
  coverContactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  coverContactItem: {
    width: '47%',
  },
  coverContactLabel: {
    fontSize: 8,
    color: '#94A3B8',
    marginBottom: 2,
  },
  coverContactLink: {
    fontSize: 9.5,
    color: COLORS.white,
    textDecoration: 'none',
  },
  coverFooter: {
    borderTopWidth: 1,
    borderTopColor: '#25304D',
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8.5,
    color: '#94A3B8',
  },

  // Standard content page
  page: {
    backgroundColor: COLORS.white,
    color: COLORS.slateDark,
    paddingHorizontal: 36,
    paddingTop: 24,
    paddingBottom: 36,
    fontFamily: 'Manrope',
    fontWeight: 400,
  },
  runningFooter: {
    position: 'absolute',
    bottom: 14,
    left: 36,
    right: 36,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 0.75,
    borderTopColor: COLORS.border,
    paddingTop: 6,
    fontSize: 7.5,
    color: COLORS.slateLight,
  },
  sectionHeading: {
    fontSize: 12.2,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.navy,
    marginBottom: 4,
  },
  subHeading: {
    fontSize: 8.6,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.tealText,
    marginBottom: 2.5,
  },
  bodyText: {
    fontSize: 8,
    color: COLORS.slate,
    lineHeight: 1.42,
  },
  smallText: {
    fontSize: 7.2,
    color: COLORS.slate,
    lineHeight: 1.35,
  },
  divider: {
    height: 0.75,
    backgroundColor: COLORS.border,
    marginVertical: 6.5,
  },

  // Delivery steps strip
  deliverRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  deliverCard: {
    flex: 1,
    backgroundColor: COLORS.muted,
    borderRadius: 6,
    borderWidth: 0.75,
    borderColor: COLORS.border,
    padding: 6.5,
  },
  deliverNum: {
    fontSize: 7.2,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.tealText,
    marginBottom: 1.5,
  },
  deliverTitle: {
    fontSize: 8.2,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.navy,
    marginBottom: 1.5,
  },
  deliverDesc: {
    fontSize: 6.8,
    color: COLORS.slate,
    lineHeight: 1.3,
  },

  // Experience Table
  expTable: {
    borderWidth: 0.75,
    borderColor: COLORS.border,
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 3,
  },
  expRow: {
    flexDirection: 'row',
    paddingVertical: 3.6,
    paddingHorizontal: 10,
    borderBottomWidth: 0.75,
    borderBottomColor: COLORS.border,
  },
  expRowLast: {
    borderBottomWidth: 0,
  },
  expLabel: {
    width: '29%',
    fontSize: 7.6,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.navy,
    paddingRight: 8,
  },
  expValue: {
    width: '71%',
    fontSize: 7.6,
    color: COLORS.slate,
    lineHeight: 1.32,
  },

  // Tools Grid
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 3,
  },
  toolTile: {
    width: '23.8%',
    backgroundColor: COLORS.white,
    borderWidth: 0.75,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolLogoImg: {
    width: 19,
    height: 19,
    objectFit: 'contain',
    marginBottom: 2.5,
  },
  toolFallbackBox: {
    width: 19,
    height: 19,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2.5,
  },
  toolFallbackText: {
    fontSize: 7.5,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.white,
  },
  toolName: {
    fontSize: 8,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.navy,
  },

  // Project Header Band
  projBanner: {
    backgroundColor: COLORS.navy,
    borderRadius: 8,
    padding: 12,
    color: COLORS.white,
    marginBottom: 8,
  },
  projKicker: {
    fontSize: 7.6,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.purpleSoft,
    marginBottom: 2.5,
  },
  projTitle: {
    fontSize: 15.5,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.white,
    lineHeight: 1.18,
  },
  projSummary: {
    fontSize: 8.2,
    color: '#CBD5E1',
    marginTop: 3,
    lineHeight: 1.35,
  },
  projMetaRow: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 7,
    paddingTop: 6,
    borderTopWidth: 0.75,
    borderTopColor: '#25304D',
  },
  projMetaCol: {
    flex: 1,
  },
  projMetaLabel: {
    fontSize: 6.8,
    color: '#94A3B8',
    marginBottom: 1.5,
  },
  projMetaVal: {
    fontSize: 7.6,
    color: COLORS.white,
    lineHeight: 1.32,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 8,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.navyCard,
    borderRadius: 6,
    borderWidth: 0.75,
    borderColor: '#293452',
    padding: 7,
  },
  kpiVal: {
    fontSize: 12.5,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.amber,
  },
  kpiLabel: {
    fontSize: 6.8,
    color: '#CBD5E1',
    marginTop: 1.5,
    lineHeight: 1.25,
  },
  kpiNote: {
    fontSize: 6.2,
    color: '#94A3B8',
    marginTop: 1.5,
  },

  // Disclaimer banner
  noticeBar: {
    backgroundColor: COLORS.muted,
    borderWidth: 0.75,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingVertical: 5.5,
    paddingHorizontal: 9,
    marginBottom: 8,
  },
  noticeText: {
    fontSize: 7.4,
    color: COLORS.slateDark,
    lineHeight: 1.35,
  },

  // Two-column grids
  twoCol: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 5,
  },
  col: {
    flex: 1,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  bulletDot: {
    width: 8,
    fontSize: 7.2,
    fontFamily: 'Manrope',
    fontWeight: 700,
    color: COLORS.tealText,
  },
  bulletText: {
    flex: 1,
    fontSize: 7.2,
    color: COLORS.slate,
    lineHeight: 1.3,
  },
  numBadge: {
    width: 11.5,
    height: 11.5,
    borderRadius: 3,
    backgroundColor: COLORS.purple,
    color: COLORS.white,
    fontSize: 6.3,
    fontFamily: 'Manrope',
    fontWeight: 700,
    textAlign: 'center',
    paddingTop: 1.8,
    marginRight: 5,
  },

  // Limits card
  limitsBox: {
    backgroundColor: COLORS.muted,
    borderWidth: 0.75,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 7.5,
  },

  // Screenshot framing
  shotCard: {
    backgroundColor: COLORS.navyCard,
    borderRadius: 7,
    padding: 6.5,
    borderWidth: 0.75,
    borderColor: '#25304D',
  },
  shotImgWrap: {
    backgroundColor: '#0B0F1C',
    borderRadius: 4,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shotCaption: {
    fontSize: 6.9,
    color: '#CBD5E1',
    marginTop: 3.5,
    lineHeight: 1.3,
  },

  // Compact architecture & scope cards
  fourCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  archCard: {
    width: '23.8%',
    backgroundColor: COLORS.muted,
    borderWidth: 0.75,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 6.5,
  },
  workflowBand: {
    backgroundColor: COLORS.navy,
    borderRadius: 6,
    padding: 6.5,
    flexDirection: 'row',
    gap: 5,
    marginTop: 4,
    marginBottom: 6,
  },
  workflowStep: {
    flex: 1,
    backgroundColor: COLORS.navyCard,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: '#293452',
    padding: 5,
  },
  workflowNum: {
    fontSize: 6.2,
    color: COLORS.purpleSoft,
    fontFamily: 'Manrope',
    fontWeight: 700,
  },
  workflowLabel: {
    fontSize: 7.4,
    color: COLORS.white,
    fontFamily: 'Manrope',
    fontWeight: 700,
    marginTop: 1.5,
  },
  workflowDetail: {
    fontSize: 6,
    color: '#CBD5E1',
    marginTop: 1.5,
    lineHeight: 1.25,
  },
  checklistCard: {
    backgroundColor: COLORS.muted,
    borderWidth: 0.75,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 10,
  },
  checklistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 5,
  },
  checklistItem: {
    width: '48.8%',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
});

function RunningFooter() {
  return (
    <View style={s.runningFooter} fixed>
      <Text>{PROFILE.fullName} · Project Management Portfolio</Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );
}

export function PortfolioDocument({
  assets,
  liveContent,
}: {
  assets: PdfAssets;
  liveContent?: PortfolioContent;
}) {
  const activeProfile = liveContent
    ? {
        fullName: liveContent.profile.fullName,
        title: liveContent.profile.title,
        tagline: liveContent.profile.tagline,
        badges: liveContent.profile.badges,
        aboutParagraphs: liveContent.profile.aboutParagraphs,
        targetRoles: liveContent.profile.targetRoles,
        contact: {
          email: liveContent.profile.contactEmail,
          linkedin: liveContent.profile.contactLinkedin,
          location: liveContent.profile.contactLocation,
          phones: liveContent.profile.contactPhones,
        },
      }
    : PROFILE;
  const activeExperience = liveContent?.experience ?? EXPERIENCE_ITEMS;
  const publishedProjects = liveContent?.projects ?? [];
  const projectCount = publishedProjects.length > 0 ? publishedProjects.length : PROJECTS.length;
  const extraProjects = publishedProjects.filter(
    (p) => !['client-operations-hub', 'nexustech', 'summitworks'].includes(p.slug)
  );

  return (
    <Document
      title={`${activeProfile.fullName} | Project Manager & Scrum Master Portfolio`}
      author={activeProfile.fullName}
      subject="Project Management & Scrum Master Portfolio"
    >
      {/* PAGE 1: COVER */}
      <Page size="A4" style={s.coverPage}>
        <View>
          <View style={s.coverTopRow}>
            <Text style={s.coverBrand}>{activeProfile.fullName.toUpperCase()}</Text>
            <Text style={s.coverDateTag}>Portfolio · December 2026</Text>
          </View>

          <View style={s.coverBody}>
            <View style={s.coverTextCol}>
              <Text style={s.coverTitleKicker}>{activeProfile.title}</Text>
              <Text style={s.coverName}>{activeProfile.fullName}</Text>
              <Text style={s.coverTagline}>{activeProfile.tagline}</Text>
              <Text style={s.coverBadges}>{activeProfile.badges.join('  ·  ')}</Text>
            </View>
            <View style={s.coverPhotoFrame}>
              <Image src={assets.heroImage} style={s.coverPhoto} />
            </View>
          </View>

          <View style={s.coverMetricsRow}>
            <View style={s.coverMetricBox}>
              <Text style={s.coverMetricVal}>5 Years</Text>
              <Text style={s.coverMetricLabel}>Project management experience · PMP Certified</Text>
            </View>
            <View style={s.coverMetricBox}>
              <Text style={s.coverMetricVal}>
                {projectCount} {projectCount === 1 ? 'Project' : 'Projects'}
              </Text>
              <Text style={s.coverMetricLabel}>Published portfolio builds &amp; case studies</Text>
            </View>
            <View style={s.coverMetricBox}>
              <Text style={s.coverMetricVal}>10–25</Text>
              <Text style={s.coverMetricLabel}>Typical cross-functional team size</Text>
            </View>
          </View>

          <View style={s.coverContactBox}>
            <Text style={s.coverContactTitle}>DIRECT CONTACT</Text>
            <View style={s.coverContactGrid}>
              <View style={s.coverContactItem}>
                <Text style={s.coverContactLabel}>Email</Text>
                <Link src={`mailto:${PROFILE.contact.email}`} style={s.coverContactLink}>
                  {PROFILE.contact.email}
                </Link>
              </View>
              <View style={s.coverContactItem}>
                <Text style={s.coverContactLabel}>LinkedIn</Text>
                <Link src={PROFILE.contact.linkedin} style={s.coverContactLink}>
                  linkedin.com/in/gabriel-lamptey
                </Link>
              </View>
              <View style={s.coverContactItem}>
                <Text style={s.coverContactLabel}>Phone (Primary)</Text>
                <Link src={PROFILE.contact.phones[0].href} style={s.coverContactLink}>
                  {PROFILE.contact.phones[0].display}
                </Link>
              </View>
              <View style={s.coverContactItem}>
                <Text style={s.coverContactLabel}>Phone (Alternative)</Text>
                <Link src={PROFILE.contact.phones[1].href} style={s.coverContactLink}>
                  {PROFILE.contact.phones[1].display}
                </Link>
              </View>
            </View>
          </View>
        </View>

        <View style={s.coverFooter}>
          <Text>{PROFILE.contact.location}</Text>
          <Text>All projects labeled transparently as portfolio work</Text>
        </View>
      </Page>

      {/* PAGE 2: ABOUT, HOW I DELIVER, EXPERIENCE, TOOLS */}
      <Page size="A4" style={s.page}>
        <Text style={s.subHeading}>Profile</Text>
        <Text style={s.sectionHeading}>About {activeProfile.fullName}</Text>
        {activeProfile.aboutParagraphs.map((p, idx) => (
          <Text key={idx} style={[s.bodyText, { marginBottom: 6 }]}>
            {p}
          </Text>
        ))}
        <View style={[s.noticeBar, { marginTop: 4, marginBottom: 0 }]}>
          <Text style={s.noticeText}>
            Target roles: {activeProfile.targetRoles.join('  ·  ')}
          </Text>
        </View>

        <View style={s.divider} />

        <Text style={s.subHeading}>Approach</Text>
        <Text style={s.sectionHeading}>How I deliver</Text>
        <View style={s.deliverRow} wrap={false}>
          {DELIVERY_STEPS.map((st) => (
            <View key={st.title} style={s.deliverCard}>
              <Text style={s.deliverNum}>{st.step}</Text>
              <Text style={s.deliverTitle}>{st.title}</Text>
              <Text style={s.deliverDesc}>{st.description}</Text>
            </View>
          ))}
        </View>

        <View style={s.divider} />

        <Text style={s.subHeading}>Background</Text>
        <Text style={s.sectionHeading}>Experience summary</Text>
        <View style={s.expTable} wrap={false}>
          {activeExperience.map((item, idx) => (
            <View
              key={item.label}
              style={[
                s.expRow,
                idx === activeExperience.length - 1 ? s.expRowLast : {},
              ]}
            >
              <Text style={s.expLabel}>{item.label}</Text>
              <Text style={s.expValue}>{item.value}</Text>
            </View>
          ))}
        </View>

        <View style={s.divider} />

        <Text style={s.subHeading}>Platforms</Text>
        <Text style={s.sectionHeading}>Tools &amp; software</Text>
        <View style={s.toolsGrid} wrap={false}>
          {assets.toolLogos.map((tool) => (
            <View key={tool.name} style={s.toolTile}>
              {tool.src ? (
                <Image src={tool.src} style={s.toolLogoImg} />
              ) : (
                <View style={[s.toolFallbackBox, { backgroundColor: tool.color }]}>
                  <Text style={s.toolFallbackText}>{tool.initials}</Text>
                </View>
              )}
              <Text style={s.toolName}>{tool.name}</Text>
            </View>
          ))}
        </View>

        <RunningFooter />
      </Page>

      {/* PAGE 3: PROJECT 1 OVERVIEW */}
      <Page size="A4" style={s.page}>
        <View style={s.projBanner} wrap={false}>
          <Text style={s.projKicker}>
            {PROJECTS[0].label}  ·  {PROJECTS[0].dateLabel}
          </Text>
          <Text style={s.projTitle}>{PROJECTS[0].title}</Text>
          <Text style={s.projSummary}>{PROJECTS[0].oneLineSummary}</Text>

          <View style={s.projMetaRow}>
            <View style={s.projMetaCol}>
              <Text style={s.projMetaLabel}>Role</Text>
              <Text style={s.projMetaVal}>{PROJECT_HUB.role}</Text>
            </View>
            <View style={s.projMetaCol}>
              <Text style={s.projMetaLabel}>Tools &amp; features</Text>
              <Text style={s.projMetaVal}>{PROJECT_HUB.tools.join(' · ')}</Text>
            </View>
          </View>

          <View style={s.kpiRow}>
            {PROJECT_HUB.keyFigures.map((fig) => (
              <View key={fig.label} style={s.kpiCard}>
                <Text style={s.kpiVal}>{fig.value}</Text>
                <Text style={s.kpiLabel}>{fig.label}</Text>
                {fig.sampleNote && <Text style={s.kpiNote}>{fig.sampleNote}</Text>}
              </View>
            ))}
          </View>
        </View>

        <View style={s.noticeBar} wrap={false}>
          <Text style={s.noticeText}>
            Sample data notice: {PROJECT_HUB.sampleDataDisclaimer}
          </Text>
        </View>

        <View style={s.twoCol} wrap={false}>
          <View style={s.col}>
            <Text style={s.subHeading}>Objective</Text>
            <Text style={s.bodyText}>{PROJECT_HUB.objective}</Text>
          </View>
          <View style={s.col}>
            <Text style={s.subHeading}>Challenge</Text>
            <Text style={s.bodyText}>{PROJECT_HUB.challenge}</Text>
          </View>
        </View>

        <View style={s.divider} />

        <View style={s.twoCol} wrap={false}>
          <View style={{ flex: 1.35 }}>
            <Text style={s.subHeading}>My responsibilities</Text>
            {PROJECT_HUB.responsibilities.map((item, idx) => (
              <View key={idx} style={s.bulletRow}>
                <Text style={s.numBadge}>{idx + 1}</Text>
                <Text style={s.bulletText}>{item}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.subHeading}>Approach</Text>
            <Text style={s.bodyText}>{PROJECT_HUB.approach}</Text>
          </View>
        </View>

        <View style={s.divider} />

        <View style={s.twoCol} wrap={false}>
          <View style={{ flex: 1.25 }}>
            <Text style={s.subHeading}>Results &amp; deliverables</Text>
            {PROJECT_HUB.deliverables.map((d, idx) => (
              <View key={idx} style={s.bulletRow}>
                <Text style={s.bulletDot}>•</Text>
                <Text style={s.bulletText}>{d}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <View style={s.limitsBox}>
              <Text style={[s.subHeading, { color: COLORS.navy, marginBottom: 4 }]}>
                What this does not claim
              </Text>
              {PROJECT_HUB.limits.map((lim, idx) => (
                <View key={idx} style={s.bulletRow}>
                  <Text style={[s.bulletDot, { color: COLORS.slateLight }]}>–</Text>
                  <Text style={[s.smallText, { flex: 1 }]}>{lim}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <RunningFooter />
      </Page>

      {/* PAGE 4: PROJECT 1 VISUAL WALKTHROUGH (PART 1) */}
      <Page size="A4" style={s.page}>
        <Text style={s.subHeading}>Client Operations Hub · Screenshots (1 of 2)</Text>
        <Text style={[s.sectionHeading, { marginBottom: 8 }]}>
          Dashboard, pipeline, onboarding &amp; delivery timeline
        </Text>

        {/* hub-01 ratio 1439x781 = 1.842 */}
        <View style={[s.shotCard, { marginBottom: 10 }]} wrap={false}>
          <View style={s.shotImgWrap}>
            <Image src={assets.hub01} style={{ width: 448, height: 243 }} />
          </View>
          <Text style={s.shotCaption}>
            Management dashboard: active onboarding, open pipeline ($8,600 sample data), agreed project value ($1,800 sample data), delivery register, and upcoming tasks.
          </Text>
        </View>

        <View style={[s.twoCol, { marginBottom: 10, gap: 10 }]} wrap={false}>
          {/* hub-02 ratio 1434x762 = 1.882 */}
          <View style={[s.shotCard, { flex: 1 }]}>
            <View style={s.shotImgWrap}>
              <Image src={assets.hub02} style={{ width: 238, height: 126 }} />
            </View>
            <Text style={s.shotCaption}>
              Leads Pipeline board: New Lead, Contacted, Qualified, Proposal Sent, Won, Lost.
            </Text>
          </View>

          {/* hub-04 ratio 1430x786 = 1.819 */}
          <View style={[s.shotCard, { flex: 1 }]}>
            <View style={s.shotImgWrap}>
              <Image src={assets.hub04} style={{ width: 238, height: 131 }} />
            </View>
            <Text style={s.shotCaption}>
              Client Onboarding Tracker with six statuses and the seven-step checklist.
            </Text>
          </View>
        </View>

        {/* hub-06 ratio 1438x500 = 2.876 */}
        <View style={s.shotCard} wrap={false}>
          <View style={s.shotImgWrap}>
            <Image src={assets.hub06} style={{ width: 495, height: 172 }} />
          </View>
          <Text style={s.shotCaption}>
            Active Client Projects timeline with eight dependent subtasks (sample project: BrightPath Academy, due December 22, 2026).
          </Text>
        </View>

        <RunningFooter />
      </Page>

      {/* PAGE 5: PROJECT 1 VISUAL WALKTHROUGH (PART 2) */}
      <Page size="A4" style={s.page}>
        <Text style={s.subHeading}>Client Operations Hub · Screenshots (2 of 2)</Text>
        <Text style={[s.sectionHeading, { marginBottom: 8 }]}>
          Automations, onboarding checklist &amp; SOP library
        </Text>

        <View style={[s.twoCol, { marginBottom: 10, gap: 10 }]} wrap={false}>
          {/* hub-07 ratio 1192x668 = 1.784 */}
          <View style={[s.shotCard, { flex: 1 }]}>
            <View style={s.shotImgWrap}>
              <Image src={assets.hub07} style={{ width: 238, height: 133 }} />
            </View>
            <Text style={s.shotCaption}>
              Due date automation: sets due date two days after status moves from New Client to Welcome Sent.
            </Text>
          </View>

          {/* hub-08 ratio 1192x668 = 1.784 */}
          <View style={[s.shotCard, { flex: 1 }]}>
            <View style={s.shotImgWrap}>
              <Image src={assets.hub08} style={{ width: 238, height: 133 }} />
            </View>
            <Text style={s.shotCaption}>
              Follow-up reminder: adds a reminder comment when status moves to Awaiting Information.
            </Text>
          </View>
        </View>

        {/* hub-09 ratio 1780x700 = 2.543 */}
        <View style={[s.shotCard, { marginBottom: 12 }]} wrap={false}>
          <View style={s.shotImgWrap}>
            <Image src={assets.hub09} style={{ width: 495, height: 194 }} />
          </View>
          <Text style={s.shotCaption}>
            SOP Library grouped by document status: three version 1.0 procedures, all In Review with 8 of 8 quality checks completed (formal approval pending).
          </Text>
        </View>

        <View style={[s.checklistCard, { marginBottom: 10 }]} wrap={false}>
          <Text style={s.subHeading}>Seven-step onboarding checklist</Text>
          <View style={s.checklistGrid}>
            {PROJECT_HUB.onboardingChecklist.map((step, i) => (
              <View key={step} style={s.checklistItem}>
                <Text style={s.numBadge}>{i + 1}</Text>
                <Text style={[s.smallText, { flex: 1, paddingTop: 1 }]}>{step}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }} wrap={false}>
          {PROJECT_HUB.sops.map((sop) => (
            <View
              key={sop.id}
              style={{
                flex: 1,
                backgroundColor: COLORS.white,
                borderWidth: 0.75,
                borderColor: COLORS.border,
                borderRadius: 6,
                padding: 8,
              }}
            >
              <Text style={{ fontSize: 7.2, color: COLORS.purple, fontFamily: 'Manrope', fontWeight: 700 }}>
                {sop.id} · v{sop.version}
              </Text>
              <Text style={{ fontSize: 8, color: COLORS.navy, fontFamily: 'Manrope', fontWeight: 700, marginTop: 3, lineHeight: 1.3 }}>
                {sop.title}
              </Text>
              <Text style={{ fontSize: 7, color: COLORS.slateLight, marginTop: 4 }}>
                Status: {sop.status} (approval pending)
              </Text>
            </View>
          ))}
        </View>

        <RunningFooter />
      </Page>

      {/* PAGE 6: PROJECT 2 OVERVIEW */}
      <Page size="A4" style={s.page}>
        <View style={s.projBanner} wrap={false}>
          <Text style={s.projKicker}>
            {PROJECTS[1].label}  ·  {PROJECTS[1].dateLabel}
          </Text>
          <Text style={s.projTitle}>{PROJECTS[1].title}</Text>
          <Text style={s.projSummary}>{PROJECTS[1].oneLineSummary}</Text>

          <View style={s.projMetaRow}>
            <View style={s.projMetaCol}>
              <Text style={s.projMetaLabel}>Role</Text>
              <Text style={s.projMetaVal}>{PROJECT_NEXUS.role}</Text>
            </View>
            <View style={s.projMetaCol}>
              <Text style={s.projMetaLabel}>Tools &amp; features</Text>
              <Text style={s.projMetaVal}>{PROJECT_NEXUS.tools.join(' · ')}</Text>
            </View>
          </View>

          <View style={s.kpiRow}>
            {PROJECT_NEXUS.keyFigures.map((fig) => (
              <View key={fig.label} style={s.kpiCard}>
                <Text style={s.kpiVal}>{fig.value}</Text>
                <Text style={s.kpiLabel}>{fig.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.twoCol} wrap={false}>
          <View style={s.col}>
            <Text style={s.subHeading}>Objective</Text>
            <Text style={s.bodyText}>{PROJECT_NEXUS.objective}</Text>
          </View>
          <View style={s.col}>
            <Text style={s.subHeading}>Challenge</Text>
            <Text style={s.bodyText}>{PROJECT_NEXUS.challenge}</Text>
          </View>
        </View>

        <View style={s.twoCol} wrap={false}>
          <View style={{ flex: 1.35 }}>
            <Text style={s.subHeading}>My responsibilities</Text>
            {PROJECT_NEXUS.responsibilities.map((item, idx) => (
              <View key={idx} style={s.bulletRow}>
                <Text style={s.numBadge}>{idx + 1}</Text>
                <Text style={s.bulletText}>{item}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.subHeading}>Approach</Text>
            <Text style={s.bodyText}>{PROJECT_NEXUS.approach}</Text>
          </View>
        </View>

        <View style={s.divider} />

        <Text style={s.subHeading}>System architecture</Text>
        <View style={s.fourCol} wrap={false}>
          {PROJECT_NEXUS.architectureCards.map((card) => (
            <View key={card.title} style={s.archCard}>
              <Text style={s.numBadge}>{card.number}</Text>
              <Text style={{ fontSize: 8.2, fontFamily: 'Manrope', fontWeight: 700, color: COLORS.navy, marginTop: 4 }}>
                {card.title}
              </Text>
              <Text style={{ fontSize: 7.2, color: COLORS.slate, marginTop: 2.5, lineHeight: 1.35 }}>
                {card.description}
              </Text>
            </View>
          ))}
        </View>

        <Text style={[s.subHeading, { marginTop: 7 }]}>Delivery workflow</Text>
        <View style={s.workflowBand} wrap={false}>
          {PROJECT_NEXUS.workflowSteps.map((ws, i) => (
            <View key={ws.step} style={s.workflowStep}>
              <Text style={s.workflowNum}>Step {i + 1}</Text>
              <Text style={s.workflowLabel}>{ws.step}</Text>
              <Text style={s.workflowDetail}>{ws.detail}</Text>
            </View>
          ))}
        </View>

        <View style={s.twoCol} wrap={false}>
          <View style={{ flex: 1.15 }}>
            <Text style={s.subHeading}>Results &amp; deliverables</Text>
            {PROJECT_NEXUS.deliverables.map((d, idx) => (
              <View key={idx} style={s.bulletRow}>
                <Text style={s.bulletDot}>•</Text>
                <Text style={s.bulletText}>{d}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <View style={s.limitsBox}>
              <Text style={[s.subHeading, { color: COLORS.navy, marginBottom: 4 }]}>
                What this does not claim
              </Text>
              {PROJECT_NEXUS.limits.map((lim, idx) => (
                <View key={idx} style={s.bulletRow}>
                  <Text style={[s.bulletDot, { color: COLORS.slateLight }]}>–</Text>
                  <Text style={[s.smallText, { flex: 1 }]}>{lim}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <RunningFooter />
      </Page>

      {/* PAGE 7: PROJECT 2 SELECTED SCREENSHOTS */}
      <Page size="A4" style={s.page}>
        <Text style={s.subHeading}>NexusTech Solutions · Screenshots</Text>
        <Text style={[s.sectionHeading, { marginBottom: 8 }]}>
          Executive reporting, backlog, sprint board &amp; dependencies
        </Text>

        {/* nexus-01 ratio 1440x821 = 1.754 */}
        <View style={[s.shotCard, { marginBottom: 7 }]} wrap={false}>
          <View style={s.shotImgWrap}>
            <Image src={assets.nexus01} style={{ width: 344, height: 196 }} />
          </View>
          <Text style={s.shotCaption}>
            Executive Dashboard consolidating 16 total tasks, 15 open, 1 completed, 1 overdue, priority mix, and manual AMBER health report.
          </Text>
        </View>

        {/* nexus-02 ratio 1353x293 = 4.618 */}
        <View style={[s.shotCard, { marginBottom: 7 }]} wrap={false}>
          <View style={s.shotImgWrap}>
            <Image src={assets.nexus02} style={{ width: 462, height: 100 }} />
          </View>
          <Text style={s.shotCaption}>
            Workload by Status (8 To Do, 5 Backlog, 1 In Progress, 1 In Review, 1 Done) and Priority Breakdown (1 Urgent, 4 High, 1 Normal).
          </Text>
        </View>

        {/* nexus-07 ratio 2192x744 = 2.946 */}
        <View style={[s.shotCard, { marginBottom: 7 }]} wrap={false}>
          <View style={s.shotImgWrap}>
            <Image src={assets.nexus07} style={{ width: 432, height: 147 }} />
          </View>
          <Text style={s.shotCaption}>
            Product Backlog: 5 classified items totaling 18 Story Points (separate from Sprint 1&apos;s 15 committed points).
          </Text>
        </View>

        <View style={[s.twoCol, { marginBottom: 0, gap: 9 }]} wrap={false}>
          {/* nexus-08 ratio 1085x576 = 1.884 */}
          <View style={[s.shotCard, { flex: 1 }]}>
            <View style={s.shotImgWrap}>
              <Image src={assets.nexus08} style={{ width: 228, height: 121 }} />
            </View>
            <Text style={s.shotCaption}>
              Sprint planning board across To Do, In Progress, In Review, and Done.
            </Text>
          </View>

          {/* nexus-09 ratio 483x257 = 1.879 */}
          <View style={[s.shotCard, { flex: 1 }]}>
            <View style={s.shotImgWrap}>
              <Image src={assets.nexus09} style={{ width: 228, height: 121 }} />
            </View>
            <Text style={s.shotCaption}>
              Dependency view: Build registration API waits on database access.
            </Text>
          </View>
        </View>

        <RunningFooter />
      </Page>

      {/* PAGE 8: PROJECT 3 SUMMITWORKS */}
      <Page size="A4" style={s.page}>
        <View style={s.projBanner} wrap={false}>
          <Text style={s.projKicker}>
            {PROJECTS[2].label}  ·  {PROJECTS[2].dateLabel}
          </Text>
          <Text style={s.projTitle}>{PROJECTS[2].title}</Text>
          <Text style={s.projSummary}>{PROJECTS[2].oneLineSummary}</Text>

          <View style={s.projMetaRow}>
            <View style={s.projMetaCol}>
              <Text style={s.projMetaLabel}>Role</Text>
              <Text style={s.projMetaVal}>{PROJECT_SUMMIT.role}</Text>
            </View>
            <View style={s.projMetaCol}>
              <Text style={s.projMetaLabel}>Tools &amp; methods</Text>
              <Text style={s.projMetaVal}>{PROJECT_SUMMIT.tools.join(' · ')}</Text>
            </View>
          </View>

          <View style={s.kpiRow}>
            {PROJECT_SUMMIT.keyFigures.map((fig) => (
              <View key={fig.label} style={s.kpiCard}>
                <Text style={s.kpiVal}>{fig.value}</Text>
                <Text style={s.kpiLabel}>{fig.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.twoCol} wrap={false}>
          <View style={s.col}>
            <Text style={s.subHeading}>Objective</Text>
            <Text style={s.bodyText}>{PROJECT_SUMMIT.objective}</Text>
          </View>
          <View style={s.col}>
            <Text style={s.subHeading}>Challenge</Text>
            <Text style={s.bodyText}>{PROJECT_SUMMIT.challenge}</Text>
            <Text style={[s.smallText, { marginTop: 4, color: COLORS.navy, fontFamily: 'Manrope', fontWeight: 700 }]}>
              Biggest challenge overcome:
            </Text>
            <Text style={s.smallText}>{PROJECT_SUMMIT.biggestChallengeOvercome}</Text>
          </View>
        </View>

        <View style={s.twoCol} wrap={false}>
          <View style={{ flex: 1.3 }}>
            <Text style={s.subHeading}>My responsibilities</Text>
            {PROJECT_SUMMIT.responsibilities.map((item, idx) => (
              <View key={idx} style={s.bulletRow}>
                <Text style={s.numBadge}>{idx + 1}</Text>
                <Text style={s.bulletText}>{item}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.subHeading}>Approach</Text>
            <Text style={s.bodyText}>{PROJECT_SUMMIT.approach}</Text>
          </View>
        </View>

        <View style={s.divider} />

        <Text style={s.subHeading}>Project scope</Text>
        <View style={s.fourCol} wrap={false}>
          {PROJECT_SUMMIT.scopeItems.map((item) => (
            <View
              key={item.key}
              style={{
                width: '23.8%',
                backgroundColor: COLORS.muted,
                borderWidth: 0.75,
                borderColor: COLORS.border,
                borderRadius: 6,
                paddingVertical: 7,
                paddingHorizontal: 7,
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 8.2, fontFamily: 'Manrope', fontWeight: 700, color: COLORS.navy }}>
                {item.title}
              </Text>
            </View>
          ))}
        </View>

        <Text style={[s.subHeading, { marginTop: 8 }]}>Key planning actions</Text>
        <View style={s.workflowBand} wrap={false}>
          {PROJECT_SUMMIT.actionSteps.map((st) => (
            <View key={st.step} style={s.workflowStep}>
              <Text style={s.workflowNum}>Step {st.step}</Text>
              <Text style={[s.workflowLabel, { fontSize: 7.4, lineHeight: 1.3 }]}>{st.label}</Text>
            </View>
          ))}
        </View>

        <View style={s.twoCol} wrap={false}>
          <View style={{ flex: 1.15 }}>
            <Text style={s.subHeading}>Deliverables</Text>
            {PROJECT_SUMMIT.deliverables.map((d, idx) => (
              <View key={idx} style={s.bulletRow}>
                <Text style={s.bulletDot}>•</Text>
                <Text style={s.bulletText}>{d}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <View style={s.limitsBox}>
              <Text style={[s.subHeading, { color: COLORS.navy, marginBottom: 4 }]}>
                What this does not claim
              </Text>
              {PROJECT_SUMMIT.limits.map((lim, idx) => (
                <View key={idx} style={s.bulletRow}>
                  <Text style={[s.bulletDot, { color: COLORS.slateLight }]}>–</Text>
                  <Text style={[s.smallText, { flex: 1 }]}>{lim}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View
          style={{
            marginTop: 8,
            backgroundColor: COLORS.navy,
            borderRadius: 7,
            padding: 10,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
          wrap={false}
        >
          <View>
            <Text style={{ fontSize: 9.5, fontFamily: 'Manrope', fontWeight: 700, color: COLORS.white }}>
              {PROFILE.fullName}
            </Text>
            <Text style={{ fontSize: 7.8, color: '#CBD5E1', marginTop: 2 }}>
              {PROFILE.contact.location}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Link
              src={`mailto:${PROFILE.contact.email}`}
              style={{ fontSize: 8.2, color: COLORS.teal, textDecoration: 'none' }}
            >
              {PROFILE.contact.email}
            </Link>
            <Link
              src={PROFILE.contact.linkedin}
              style={{ fontSize: 7.8, color: '#CBD5E1', textDecoration: 'none', marginTop: 2 }}
            >
              linkedin.com/in/gabriel-lamptey
            </Link>
          </View>
        </View>

        <RunningFooter />
      </Page>

      {/* ADDITIONAL PUBLISHED PROJECTS (from Admin Dashboard / Supabase) */}
      {extraProjects.map((proj) => (
        <Page key={proj.id} size="A4" style={s.page}>
          <View style={s.projBanner} wrap={false}>
            <Text style={s.projKicker}>
              {proj.label}  ·  {proj.dateLabel}
            </Text>
            <Text style={s.projTitle}>{proj.title}</Text>
            <Text style={s.projSummary}>{proj.oneLineSummary}</Text>
            <View style={s.projMetaRow}>
              <View style={s.projMetaCol}>
                <Text style={s.projMetaLabel}>Role</Text>
                <Text style={s.projMetaVal}>{proj.role}</Text>
              </View>
              <View style={s.projMetaCol}>
                <Text style={s.projMetaLabel}>Tools &amp; methods</Text>
                <Text style={s.projMetaVal}>{proj.tools.join(' · ')}</Text>
              </View>
            </View>
            {proj.keyFigures.length > 0 && (
              <View style={s.kpiRow}>
                {proj.keyFigures.slice(0, 5).map((fig) => (
                  <View key={fig.label} style={s.kpiCard}>
                    <Text style={s.kpiVal}>{fig.value}</Text>
                    <Text style={s.kpiLabel}>{fig.label}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
          <Text style={s.subHeading}>Objective</Text>
          <Text style={[s.bodyText, { marginBottom: 6 }]}>{proj.objective}</Text>
          <Text style={s.subHeading}>Challenge</Text>
          <Text style={[s.bodyText, { marginBottom: 6 }]}>{proj.challenge}</Text>
          <Text style={s.subHeading}>Approach</Text>
          <Text style={[s.bodyText, { marginBottom: 8 }]}>{proj.approach}</Text>
          <Text style={s.subHeading}>{proj.deliverablesHeading || 'Deliverables'}</Text>
          {proj.deliverables.map((item, idx) => (
            <View key={idx} style={s.bulletRow}>
              <Text style={s.bulletDot}>•</Text>
              <Text style={[s.smallText, { flex: 1 }]}>{item}</Text>
            </View>
          ))}
          {proj.limits.length > 0 && (
            <View style={{ marginTop: 8 }}>
              <Text style={s.subHeading}>What this does not claim</Text>
              {proj.limits.map((lim, idx) => (
                <View key={idx} style={s.bulletRow}>
                  <Text style={[s.bulletDot, { color: COLORS.slateLight }]}>–</Text>
                  <Text style={[s.smallText, { flex: 1 }]}>{lim}</Text>
                </View>
              ))}
            </View>
          )}
          <RunningFooter />
        </Page>
      ))}
    </Document>
  );
}
