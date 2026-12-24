/**
 * ONE-TIME SUPABASE SEED SCRIPT (run locally ONLY, never bundled in the browser)
 *
 * Usage:
 *   1. Create the single user (gabriellamptey116@gmail.com) in Supabase Dashboard -> Authentication -> Users
 *      (do NOT put a password in code).
 *   2. Run supabase/migrations/001_initial_schema.sql in the Supabase SQL Editor.
 *   3. Set these env vars in a local .env.seed (gitignored) or in your shell:
 *        VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
 *        SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
 *        ADMIN_EMAIL=gabriellamptey116@gmail.com
 *   4. Run: npm run seed:supabase
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL?.trim();
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'gabriellamptey116@gmail.com').trim().toLowerCase();

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    'Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Set them locally before running npm run seed:supabase.'
  );
  process.exit(1);
}

if (ADMIN_EMAIL !== 'gabriellamptey116@gmail.com') {
  console.error('Only gabriellamptey116@gmail.com is allowed as the admin account.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const PUBLIC_BUCKET = 'portfolio-public';

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

async function uploadLocalFile(
  relPath: string,
  folder: string
): Promise<{ path: string; url: string }> {
  const fullPath = path.resolve(relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Seed file not found: ${fullPath}`);
  }
  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    throw new Error(`Disallowed seed file type: ${ext} (${relPath})`);
  }

  const fileBuffer = fs.readFileSync(fullPath);
  const objectPath = `${folder}/${crypto.randomUUID()}${ext === '.jpeg' ? '.jpg' : ext}`;

  const { error } = await supabase.storage
    .from(PUBLIC_BUCKET)
    .upload(objectPath, fileBuffer, { contentType, upsert: false });

  if (error) {
    throw new Error(`Failed uploading ${relPath}: ${error.message}`);
  }

  const { data } = supabase.storage.from(PUBLIC_BUCKET).getPublicUrl(objectPath);
  return { path: objectPath, url: data.publicUrl };
}

async function seedAdminRow() {
  const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (error) {
    console.warn('Could not list auth users:', error.message);
    return;
  }
  const match = data.users.find((u) => u.email?.toLowerCase() === ADMIN_EMAIL);
  if (!match) {
    console.warn(
      `Admin user ${ADMIN_EMAIL} not found in Supabase Auth yet. Create that user in the Dashboard, then re-run this script or insert their user_id into public.admin_users.`
    );
    return;
  }
  const { error: insertError } = await supabase
    .from('admin_users')
    .upsert({ user_id: match.id, email: ADMIN_EMAIL }, { onConflict: 'user_id' });
  if (insertError) {
    throw new Error(`Failed registering admin user: ${insertError.message}`);
  }
  console.log(`Registered admin user ${ADMIN_EMAIL} (${match.id})`);
}

async function run() {
  console.log('Starting one-time portfolio seed...');
  await seedAdminRow();

  // 1. Upload portraits
  const heroUpload = await uploadLocalFile(
    'public/assets/aistudio/WhatsApp_Image_2026-12-24_at_12.02.15_PM_ac24d6fb.jpeg',
    'profile'
  );
  const aboutUpload = await uploadLocalFile(
    'public/assets/aistudio/WhatsApp_Image_2026-12-23_at_9.11.25_PM_3_ed2542f7.jpeg',
    'profile'
  );

  // 2. Seed singleton site_profile
  const { error: profileErr } = await supabase.from('site_profile').upsert({
    id: 1,
    full_name: 'Gabriel Nii Lante Lamptey',
    short_name: 'Gabriel Lamptey',
    title: 'Project Manager | Scrum Master | IT & Digital Project Delivery',
    tagline:
      'Turning ideas into structured delivery through effective planning, collaborative teams, and disciplined project execution.',
    badges: [
      'PMP Certified',
      '5 years in project management',
      'Accra, Ghana',
      'Open to remote and hybrid',
    ],
    about_paragraphs: [
      'I am a PMP-certified Project Manager and Scrum Master focused on IT project management, technical project management, Agile delivery, and digital transformation. My work centers on turning complex initiatives into organized delivery systems through practical planning, backlog management, stakeholder coordination, risk management, scheduling, dashboards, and cross-functional team coordination.',
      'Across technology, finance, events, and education, I support teams of 10–25 using Agile, Scrum, Kanban, Waterfall, and Hybrid approaches. I am pursuing Project Manager, IT Project Manager, Technical Project Manager, Digital Project Manager, and Scrum Master roles in Ghana and international remote markets.',
    ],
    target_roles: [
      'Project Manager',
      'IT Project Manager',
      'Technical Project Manager',
      'Digital Project Manager',
      'Scrum Master',
    ],
    hero_image_path: heroUpload.path,
    hero_image_url: heroUpload.url,
    hero_image_alt: 'Studio portrait of Gabriel Nii Lante Lamptey wearing a white dress shirt and red tie',
    about_image_path: aboutUpload.path,
    about_image_url: aboutUpload.url,
    about_image_alt: 'Studio portrait of Gabriel Nii Lante Lamptey wearing a navy blue suit, white dress shirt, and burgundy tie',
    contact_email: 'gabriellamptey116@gmail.com',
    contact_phones: [
      { display: '+233 20 583 3373', href: 'tel:+233205833373' },
      { display: '+233 25 649 5315', href: 'tel:+233256495315' },
    ],
    contact_linkedin: 'https://www.linkedin.com/in/gabriel-lamptey',
    contact_location: 'Accra, Ghana | Open to remote and hybrid opportunities',
  });
  if (profileErr) throw new Error(`site_profile seed failed: ${profileErr.message}`);

  // 3. Seed experience_items (idempotent reset)
  const { error: delExpErr } = await supabase.from('experience_items').delete().neq('sort_order', -1);
  if (delExpErr) throw delExpErr;
  const experienceRows = [
    { label: 'Years of experience', value: '5 years in project management' },
    {
      label: 'Certification',
      value:
        'Project Management Professional (PMP®), PMI #4372425 (May 2026 – May 2029); ClickUp Expert Certification',
    },
    {
      label: 'Education',
      value: 'BSc Computer Engineering, Ghana Communication Technology University (2013–2017)',
    },
    { label: 'Industries', value: 'Technology, Finance, Events, Education' },
    { label: 'Typical team size', value: '10–25 team members' },
    {
      label: 'Budget coordination',
      value:
        'Experience with project budget planning and coordination, including an event budget proposal of GHS 278,111.50',
    },
    { label: 'Methodologies', value: 'Agile, Scrum, Kanban, Waterfall, Hybrid' },
    {
      label: 'Core skills',
      value:
        'Project planning, backlog management, sprint planning, stakeholder coordination, risk management, scheduling, dashboards',
    },
  ].map((row, idx) => ({ sort_order: idx, ...row }));
  const { error: expErr } = await supabase.from('experience_items').insert(experienceRows);
  if (expErr) throw new Error(`experience_items seed failed: ${expErr.message}`);

  // 4. Seed tools (using bundled local paths for crisp official SVGs; SVG uploads stay blocked in Storage)
  const { error: delToolsErr } = await supabase.from('tools').delete().neq('sort_order', -1);
  if (delToolsErr) throw delToolsErr;
  const toolRows = [
    { name: 'Jira', logo_url: '/src/assets/logos/jira.svg', fallback_initials: 'Jr', color: '#0052CC' },
    { name: 'ClickUp', logo_url: '/src/assets/logos/clickup.svg', fallback_initials: 'CU', color: '#7B68EE' },
    { name: 'Asana', logo_url: '/src/assets/logos/asana.svg', fallback_initials: 'As', color: '#F06A6A' },
    { name: 'Confluence', logo_url: '/src/assets/logos/confluence.svg', fallback_initials: 'Cf', color: '#172B4D' },
    { name: 'monday.com', logo_url: '/src/assets/logos/monday.png', fallback_initials: 'mo', color: '#FF3D57' },
    { name: 'Trello', logo_url: '/src/assets/logos/trello.svg', fallback_initials: 'Tr', color: '#0052CC' },
    { name: 'Notion', logo_url: '/src/assets/logos/notion.svg', fallback_initials: 'No', color: '#000000' },
    { name: 'Airtable', logo_url: '/src/assets/logos/airtable.svg', fallback_initials: 'At', color: '#18BFFF' },
    { name: 'Azure DevOps', logo_url: '/src/assets/logos/azure-devops.svg', fallback_initials: 'Az', color: '#0078D4' },
    { name: 'Microsoft 365 Project', logo_url: '/src/assets/logos/microsoft-project.svg', fallback_initials: 'MP', color: '#217346' },
    { name: 'Slack', logo_url: '/src/assets/logos/slack.svg', fallback_initials: 'Sl', color: '#4A154B' },
    { name: 'Miro', logo_url: '/src/assets/logos/miro.svg', fallback_initials: 'Mi', color: '#050038' },
  ].map((row, idx) => ({ sort_order: idx, ...row }));
  const { error: toolsErr } = await supabase.from('tools').insert(toolRows);
  if (toolsErr) throw new Error(`tools seed failed: ${toolsErr.message}`);

  // 5. Upload & seed documents
  const cvSmUpload = await uploadLocalFile(
    'public/assets/aistudio/Gabriel_Lamptey_CV_-_Gabriel_Lamptey_282739bf.pdf',
    'documents'
  );
  const cvItUpload = await uploadLocalFile(
    'public/assets/aistudio/Gabriel_Nii_Lante_Lamptey__PMP_IT_Project_Manager_Digital_Transformation_PMO___Agile_Delivery__-_Gabriel_Lamptey_d5ab2dfc.pdf',
    'documents'
  );
  const pmpCertUpload = await uploadLocalFile(
    'public/assets/aistudio/IMG_6744_-_Gabriel_Lamptey_a05445e1.jpeg',
    'documents'
  );

  const documentRows = [
    {
      doc_key: 'cv-scrum-master',
      sort_order: 0,
      title: 'Scrum Master & Technical PM CV',
      format: 'PDF · 2 pages',
      description:
        'Focuses on Scrum Master, Agile delivery, ClickUp implementation, and technical project management.',
      file_path: cvSmUpload.path,
      file_url: cvSmUpload.url,
      download_filename: 'Gabriel-Lamptey-CV.pdf',
    },
    {
      doc_key: 'cv-it-pm',
      sort_order: 1,
      title: 'IT Project Manager & PMO CV',
      format: 'PDF · 3 pages',
      description:
        'Focuses on IT project management, digital transformation, PMO governance, and core banking delivery.',
      file_path: cvItUpload.path,
      file_url: cvItUpload.url,
      download_filename: 'Gabriel-Lamptey-IT-PM-PMO-CV.pdf',
    },
    {
      doc_key: 'cert-pmp',
      sort_order: 2,
      title: 'PMP® Official Certificate',
      format: 'JPEG · PMI #4372425',
      description:
        'Project Management Institute certificate granted May 6, 2026 and valid through May 6, 2029.',
      file_path: pmpCertUpload.path,
      file_url: pmpCertUpload.url,
      download_filename: 'Gabriel-Lamptey-PMP-Certificate.jpeg',
    },
  ];
  const { error: docsErr } = await supabase
    .from('documents')
    .upsert(documentRows, { onConflict: 'doc_key' });
  if (docsErr) throw new Error(`documents seed failed: ${docsErr.message}`);

  // 6. Upload & seed the 4 published projects + screenshots
  const hubPdf = await uploadLocalFile(
    'public/assets/aistudio/Client_Operations_Hub_Portfolio_702ab876.pdf',
    'projects'
  );
  const nexusPdf = await uploadLocalFile(
    'public/assets/aistudio/NexusTech_Portfolio_b8d55552.pdf',
    'projects'
  );
  const crusadePdf = await uploadLocalFile(
    'public/assets/aistudio/Signs_and_Wonders_Crusade_2026_Case_Study_7a290c35.pdf',
    'projects'
  );
  const hubCover = await uploadLocalFile('src/assets/images/hub-01-dashboard.jpg', 'projects');
  const nexusCover = await uploadLocalFile('src/assets/images/nexus-01-dashboard.jpg', 'projects');
  const crusadeCover = await uploadLocalFile(
    'public/assets/aistudio/WhatsApp_Image_2026-12-24_at_1.29.32_PM_3def314d.jpeg',
    'projects'
  );

  const projectsToSeed = [
    {
      slug: 'client-operations-hub',
      sort_order: 0,
      is_published: true,
      label: 'Self-directed portfolio project',
      date_label: 'December 2026',
      title: 'Client Operations Hub',
      short_title: 'Client Operations Hub',
      one_line_summary: 'A connected ClickUp workspace from sales lead to service delivery.',
      tool_tags: ['ClickUp', 'Dashboards', 'Automations', 'SOP Library'],
      categories: ['ClickUp'],
      cover_variant: 'image',
      cover_image_path: hubCover.path,
      cover_image_url: hubCover.url,
      cover_image_alt:
        'Client Operations Overview dashboard in ClickUp showing active onboarding, open sales pipeline, delivery tasks, and project register',
      role: 'Designed and implemented the workspace in ClickUp (December 2026)',
      tools: ['ClickUp', 'Dashboards', 'Custom fields', 'Dependencies', 'Automations', 'ClickUp Docs'],
      objective:
        'Connect sales, client onboarding, service delivery, and operating procedures inside one ClickUp workspace, with one management view for leadership.',
      challenge:
        'Keeping the handover from a won sales opportunity into client onboarding and active service delivery visible in one connected system.',
      biggest_challenge_overcome: '',
      approach:
        'Rather than tracking leads, checklists, timelines, and procedures separately, every record is connected inside ClickUp. Won opportunities carry custom deal value and lead source fields and link directly to both onboarding and project delivery records. Managers monitor status, upcoming delivery tasks, and pipeline mix from one consolidated overview dashboard.',
      key_figures: [
        { value: '1', label: 'Active client onboarding', sampleNote: 'Sample data' },
        { value: '$8,600', label: 'Open sales pipeline', sampleNote: 'Sample data' },
        { value: '$1,800', label: 'Agreed project value', sampleNote: 'Sample data' },
        { value: '6', label: 'Pipeline stages (1 lead each)' },
      ],
      key_figures_note:
        'BrightPath Academy, its contact, and all monetary values ($8,600 open pipeline and $1,800 agreed project value) are illustrative sample data created for this portfolio build.',
      responsibilities: [
        'Architected four linked operating areas: Sales and Leads, Client Onboarding, Service Delivery, and SOPs and Operations.',
        'Configured the six-stage Leads Pipeline and linked the won opportunity to its onboarding and delivery records.',
        'Built the Client Onboarding Tracker with six statuses, custom client fields, and a seven-step onboarding checklist.',
        'Sequenced eight dependent delivery subtasks on the Active Client Projects timeline.',
        'Configured two status-triggered automations on the onboarding tracker for due date setup and follow-up reminders.',
        'Authored three version 1.0 SOPs in ClickUp Docs, each paired with a review task and an eight-item quality checklist.',
      ],
      deliverables_heading: 'Deliverables',
      deliverables: [
        'Consolidated Client Operations Overview dashboard linking onboarding, pipeline, delivery register, and upcoming tasks.',
        'Six-stage Leads Pipeline board with custom fields for deal value, lead source, and related task handovers.',
        'Client Onboarding Tracker with six statuses, seven-step checklist, and two configured status automations.',
        'Active Client Projects delivery timeline containing eight dependent subtasks.',
        'SOP Library with three version 1.0 procedures, each linked to a review task and an eight-item quality checklist (all currently In Review).',
      ],
      limits: [
        'Self-directed portfolio build, not a commissioned client engagement.',
        'BrightPath Academy, its contact, the opportunity records, $8,600 open pipeline value, and $1,800 agreed project value are illustrative sample data.',
        'Screenshots demonstrate workspace design and workflow configuration — they do not establish delivered client work or business outcomes.',
        'All three SOPs are marked In Review with 8 of 8 quality checks completed; formal approval is pending.',
      ],
      case_study_pdf_path: hubPdf.path,
      case_study_pdf_url: hubPdf.url,
      case_study_pdf_filename: 'Client-Operations-Hub-Portfolio.pdf',
      walkthrough_title: 'Visual walkthrough',
      walkthrough_subtitle: 'All 13 workspace screenshots extracted from the Client Operations Hub portfolio.',
    },
    {
      slug: 'nexustech',
      sort_order: 1,
      is_published: true,
      label: 'Self-directed portfolio project',
      date_label: 'December 2026',
      title: 'NexusTech Solutions',
      short_title: 'NexusTech Solutions',
      one_line_summary: 'Agile software delivery: backlog, sprints and executive reporting.',
      tool_tags: ['ClickUp', 'Agile / Scrum', 'Sprint Board', 'Reporting'],
      categories: ['ClickUp', 'Agile'],
      cover_variant: 'image',
      cover_image_path: nexusCover.path,
      cover_image_url: nexusCover.url,
      cover_image_alt:
        'NexusTech Solutions Executive Dashboard in ClickUp displaying 16 total tasks, workload by status, priority breakdown, and health report',
      role: 'Designed and configured the workspace in ClickUp (December 2026)',
      tools: ['ClickUp', 'Agile / Scrum', 'Story Points', 'Dependencies', 'Automations', 'Executive Reporting'],
      objective:
        'Give product work one clear home across backlog management, sprint execution, blocker visibility, and executive reporting.',
      challenge:
        'Requirements, sprint tasks, blockers, and reporting easily become fragmented across disconnected lists and views.',
      biggest_challenge_overcome: '',
      approach:
        'I organized the workspace into four connected layers—Product Management, Development, Reporting, and Delivery Controls—following a six-step delivery flow from Backlog to Report. Dependencies link technical prerequisites directly to blocked sprint work, while the Executive Dashboard brings metrics and written status context into one screen.',
      key_figures: [
        { value: '16', label: 'Total tasks' },
        { value: '15', label: 'Open tasks' },
        { value: '1', label: 'Completed' },
        { value: '1', label: 'Overdue' },
        { value: '18', label: 'Story Points in backlog' },
      ],
      key_figures_note: '',
      responsibilities: [
        'Structured ClickUp across Product Management, Development, Reporting, and Delivery Controls.',
        'Configured a prioritized product backlog with task types (Feature, Bug, Improvement, Technical Debt), priorities, and Story Points.',
        'Set up the Sprint 1 planning board across To Do, In Progress, In Review, and Done stages.',
        'Mapped the database access prerequisite blocking the registration API task to surface delays early.',
        'Configured the Executive Dashboard with workload charts, priority breakdown, overdue tasks, and a manual AMBER health report.',
        'Set up and tested ClickUp workflow automations with notification screenshots confirming execution.',
      ],
      deliverables_heading: 'Deliverables',
      deliverables: [
        'Executive Dashboard with task KPIs, status distribution, priority breakdown, overdue tasks, and manual health report.',
        'Four-part ClickUp workspace architecture covering Product Management, Development, Reporting, and Delivery Controls.',
        'Prioritized Product Backlog (5 items, 18 Story Points) and Sprint 1 planning board (15 committed Story Points).',
        'Dependency mapping linking database access provisioning to the registration API task.',
        'Two configured workflow automations verified by ClickBot test notification screenshots.',
      ],
      limits: [
        'Demonstrates configured system capability in a self-directed portfolio build, not a measured client outcome.',
        'The Sprint 1 board and Executive Dashboard count tasks differently; each view reflects its own scope.',
        'Sprint 1 committed 15 Story Points, whereas the product backlog totals 18 Story Points — these represent separate scopes.',
        'AMBER project health is a manual assessment written in a Notes card, not an automated score.',
        'The Client Information Reminder email screenshot tests an automation rule configured on the Client Onboarding Tracker.',
      ],
      case_study_pdf_path: nexusPdf.path,
      case_study_pdf_url: nexusPdf.url,
      case_study_pdf_filename: 'NexusTech-Portfolio.pdf',
      walkthrough_title: 'Visual walkthrough',
      walkthrough_subtitle: 'All 12 workspace screenshots extracted from the NexusTech Solutions portfolio.',
    },
    {
      slug: 'summitworks',
      sort_order: 2,
      is_published: true,
      label: 'Portfolio case study',
      date_label: '2026',
      title: 'SummitWorks Business & Innovation Conference 2027',
      short_title: 'SummitWorks Conference 2027',
      one_line_summary: 'Project plan for a 300-attendee conference in Accra.',
      tool_tags: ['ClickUp', 'Gantt chart', 'Dashboards', 'Risk register'],
      categories: ['ClickUp', 'Event planning'],
      cover_variant: 'summit-graphic',
      cover_image_path: null,
      cover_image_url: null,
      cover_image_alt: 'SummitWorks Business & Innovation Conference 2027 planning summary graphic',
      role: 'Project Manager / ClickUp Project Implementation Lead',
      tools: ['ClickUp', 'Gantt chart', 'Dashboards', 'Risk register'],
      objective:
        'Develop a structured project management plan for a 300-attendee business and innovation conference scheduled for March 25, 2027, in Accra.',
      challenge:
        'Coordinating multiple workstreams, budget assumptions, sponsorship planning, event milestones, operational risks, and stakeholder responsibilities across one event plan.',
      biggest_challenge_overcome:
        'Establishing visibility and accountability across interdependent event workstreams.',
      approach:
        'Built a centralized ClickUp project management plan connecting schedule milestones, dependencies, risk tracking, budget planning assumptions, and executive dashboards so committees share a single source of truth ahead of the March 25, 2027 conference.',
      key_figures: [
        { value: '300', label: 'Planned attendees' },
        { value: '10', label: 'Milestones' },
        { value: '10', label: 'Risks logged' },
        { value: 'Mar 25, 2027', label: 'Scheduled event date' },
      ],
      key_figures_note: '',
      responsibilities: [
        'Defined the project charter and work breakdown structure for conference planning.',
        'Developed the ClickUp project structure across event workstreams.',
        'Created a 10-milestone schedule and established task dependencies.',
        'Developed a 10-risk register to support operational readiness.',
        'Built financial and risk-readiness dashboards for stakeholder visibility.',
        'Supported budget planning, sponsorship planning, and committee coordination.',
      ],
      deliverables_heading: 'Deliverables',
      deliverables: [
        'Project charter',
        'Work breakdown structure',
        'ClickUp project structure',
        '10-milestone project schedule with established dependencies',
        '10-risk register',
        'Budget planning structure',
        'Committee coordination framework',
        'Financial and risk-readiness executive dashboards',
      ],
      limits: [
        'This is a portfolio case study (2026) planning an event scheduled for March 25, 2027 — not a completed or commissioned client event.',
        'Specific milestone names, individual risk entries, sponsorship amounts, and itemized budget lines are not published here because they were not included in the source submission.',
        'No separate SummitWorks screenshots (summit-*.jpg) were attached; visual cards summarize the documented scope and planning sequence without fabricating a Gantt chart.',
      ],
      case_study_pdf_path: null,
      case_study_pdf_url: null,
      case_study_pdf_filename: null,
      walkthrough_title: 'Scope & planning sequence',
      walkthrough_subtitle: 'Documented conference planning artifacts and delivery workflow.',
    },
    {
      slug: 'signs-and-wonders-crusade-2026',
      sort_order: 3,
      is_published: true,
      label: 'Portfolio case study',
      date_label: 'July 2026',
      title: 'Signs & Wonders Crusade 2026',
      short_title: 'Signs & Wonders Crusade',
      one_line_summary:
        'Coordinated 21 volunteer committees across a 5-night public crusade for First Love Church in Accra.',
      tool_tags: ['ClickUp', 'Event Planning', 'Logistics', 'Stakeholder Tracking'],
      categories: ['ClickUp', 'Event planning'],
      cover_variant: 'image',
      cover_image_path: crusadeCover.path,
      cover_image_url: crusadeCover.url,
      cover_image_alt:
        'First Love Church Signs and Wonders Crusade 2026 official banner: July 21–25, 2026 at Madina Estate, Court Park',
      role: 'Crusade Project Coordinator / Volunteer Programme Manager (First Love Church)',
      tools: ['ClickUp', 'Project planning tools', 'Communication & collaboration platforms'],
      objective:
        'Coordinate the planning and delivery of a 5-night public crusade for First Love Church involving 21 volunteer committees, operational activities, transportation, and logistics on a fixed date that could not move.',
      challenge:
        'Coordinating 21 independently run volunteer committees, aligning responsibilities, managing event logistics, and coordinating transportation and budget planning across the event. Roughly 18 days before opening night, two-thirds of the ~60 tracked action items were overdue or not yet started against a fixed public date.',
      biggest_challenge_overcome:
        'Coordinating transportation coverage and logistics across multiple locations and event days, while recovering task completion from 33% to 91% (30 of 33 tracked items in the live tracker) in 18 days.',
      approach:
        'Grouped the 21 committees under four functional clusters reporting to Mission Control, centralized assignments in one ClickUp tracker with list, board, Gantt, calendar, and dashboard views, and ran daily individualized follow-ups with clear escalation thresholds for overdue High/Urgent items.',
      key_figures: [
        { value: '21 of 21', label: 'Committees delivered on scope' },
        { value: '2,638', label: 'Total attendance (5 nights)' },
        { value: '+119%', label: 'Night 1 to Night 5 growth' },
        { value: '33% → 91%', label: 'Task completion in 18 days' },
        { value: '5 Nights', label: 'Jul 21–25, 2026' },
      ],
      key_figures_note:
        'Real volunteer programme management for First Love Church at Madina Estate Court Park, Accra. 91% reflects 30 of 33 tracked tasks complete in the exported live ClickUp tracker snapshot.',
      responsibilities: [
        'Reported into the 22-member Mission Control Committee and organized all 21 committees into four functional clusters to clarify ownership.',
        'Built a single ClickUp Committee Activity Tracker covering committees, owners, due dates, and priorities instead of scattered WhatsApp threads.',
        'Coordinated project scheduling, task tracking, and budget preparation support across event workstreams.',
        'Executed an 18-day recovery push using direct, personalized WhatsApp follow-ups and Mission Control escalation rules.',
        'Coordinated transportation coverage, logistics, communications, and event readiness across multiple locations and all five event nights.',
      ],
      deliverables_heading: 'Deliverables & outcomes',
      deliverables: [
        'Four-cluster committee governance structure organizing 21 committees under a 22-member Mission Control Committee.',
        'Centralized ClickUp Committee Activity Tracker with list, board, Gantt rollup, and July 2026 calendar views.',
        'Risk-visibility dashboards tracking tasks by assignee and priority breakdown (Urgent, High, Normal).',
        '18-day recovery plan lifting tracked task completion from 33% to 91% (30 of 33 tasks complete at close).',
        '5-night public crusade delivered on schedule with 2,638 total attendees (349 opening night to 765 closing night).',
      ],
      limits: [
        'This was volunteer programme management for First Love Church, not a paid commercial client engagement.',
        'Escalation follow-ups were executed manually via personalized WhatsApp messages against the tracker, not as native ClickUp automations.',
        'The initial 18-days-out review tracked ~60 action items across all committees (33% complete); the exported live ClickUp snapshot reflects 33 tracked tasks (30 complete, 91%).',
        'Itemized budgets and personal contact details are omitted here; download the 10-page case study PDF for full documented evidence.',
      ],
      case_study_pdf_path: crusadePdf.path,
      case_study_pdf_url: crusadePdf.url,
      case_study_pdf_filename: 'Signs-and-Wonders-Crusade-2026-Case-Study.pdf',
      walkthrough_title: 'Event overview & delivery evidence',
      walkthrough_subtitle:
        'Real event photos from Madina Estate Court Park. Event video: https://www.youtube.com/watch?v=LUZHsPgswg8',
    },
  ];

  const { data: upsertedProjects, error: projErr } = await supabase
    .from('projects')
    .upsert(projectsToSeed, { onConflict: 'slug' })
    .select('id, slug');
  if (projErr) throw new Error(`projects seed failed: ${projErr.message}`);

  const projectIdBySlug = new Map(upsertedProjects.map((p) => [p.slug, p.id]));
  const hubId = projectIdBySlug.get('client-operations-hub');
  const nexusId = projectIdBySlug.get('nexustech');
  const crusadeId = projectIdBySlug.get('signs-and-wonders-crusade-2026');

  if (hubId && nexusId && crusadeId) {
    // Re-seed screenshots cleanly
    await supabase
      .from('project_screenshots')
      .delete()
      .in('project_id', [hubId, nexusId, crusadeId]);

    const screenshotSpecs = [
      { project_id: hubId, section_key: 'dashboard', file: 'src/assets/images/hub-01-dashboard.jpg', alt: 'Client Operations Overview management dashboard', caption: 'Management dashboard: onboarding, pipeline, delivery register, and upcoming tasks on one screen (BrightPath Academy and dollar figures are sample data).' },
      { project_id: hubId, section_key: 'pipeline', file: 'src/assets/images/hub-02-leads-pipeline.jpg', alt: 'Leads Pipeline board in ClickUp with six stages', caption: 'Leads Pipeline board in ClickUp showing all six stages, with one illustrative inquiry per stage.' },
      { project_id: hubId, section_key: 'pipeline', file: 'src/assets/images/hub-03-won-opportunity.jpg', alt: 'Won opportunity task for BrightPath Academy', caption: 'Won opportunity record (sample data: BrightPath Academy, $1,800 estimate, Referral source) linked to onboarding and delivery tasks.' },
      { project_id: hubId, section_key: 'onboarding', file: 'src/assets/images/hub-04-onboarding-tracker.jpg', alt: 'Client Onboarding Tracker list in ClickUp', caption: 'Client Onboarding Tracker with six statuses, custom client fields, and seven onboarding subtasks.' },
      { project_id: hubId, section_key: 'onboarding', file: 'src/assets/images/hub-05-onboarding-record.jpg', alt: 'Onboarding task detail view for BrightPath Academy', caption: 'Onboarding record showing client metadata and checklist items (sample contact details masked).' },
      { project_id: hubId, section_key: 'delivery', file: 'src/assets/images/hub-06-delivery-timeline.png', alt: 'Active Client Projects timeline in ClickUp', caption: 'Delivery timeline with eight sequenced subtasks linked by dependencies (sample project due December 22, 2026; $1,800 illustrative value).' },
      { project_id: hubId, section_key: 'automations', file: 'src/assets/images/hub-07-automation-due-date.png', alt: 'ClickUp automation rule setting follow-up due date', caption: 'Due date setup: when status changes from New Client to Welcome Sent, the due date is set two days after the trigger date.' },
      { project_id: hubId, section_key: 'automations', file: 'src/assets/images/hub-08-automation-reminder.png', alt: 'ClickUp automation rule adding follow-up comment', caption: 'Follow-up reminder: when status changes from Welcome Sent to Awaiting Information, ClickBot adds a reminder comment.' },
      { project_id: hubId, section_key: 'sops', file: 'src/assets/images/hub-09-sop-library.jpg', alt: 'SOP Library in ClickUp grouped by status', caption: 'SOP Library grouped by document status: three version 1.0 procedures, all In Review with 8 of 8 quality checks completed.' },
      { project_id: hubId, section_key: 'sops', file: 'src/assets/images/hub-10-sop-task.jpg', alt: 'SOP task in ClickUp with approval subtasks', caption: 'SOP review task linked to its ClickUp Doc with approval path subtasks and an eight-item checklist.' },
      { project_id: hubId, section_key: 'sops', file: 'src/assets/images/hub-11-sop-doc.jpg', alt: 'SOP-001 Client Onboarding SOP document', caption: 'SOP-001: Client Onboarding SOP (Version 1.0, In Review — formal approval pending).' },
      { project_id: hubId, section_key: 'sops', file: 'src/assets/images/hub-12-sop-sales.png', alt: 'SOP-002 Lead Management and Sales Handover SOP document', caption: 'SOP-002: Lead Management & Sales Handover SOP (Version 1.0, In Review).' },
      { project_id: hubId, section_key: 'sops', file: 'src/assets/images/hub-13-sop-delivery.png', alt: 'SOP-003 Project Delivery and Client Communication SOP document', caption: 'SOP-003: Project Delivery & Client Communication SOP (Version 1.0, In Review).' },
      { project_id: nexusId, section_key: 'dashboard', file: 'src/assets/images/nexus-01-dashboard.jpg', alt: 'NexusTech Solutions Executive Dashboard', caption: 'Executive Dashboard consolidating task totals, workload, priorities, due tasks, and written project health.' },
      { project_id: nexusId, section_key: 'workload', file: 'src/assets/images/nexus-02-workload.jpg', alt: 'Workload by Status and Priority Breakdown pie charts', caption: 'Workload by status (16 tasks across five statuses) and priority breakdown (1 Urgent, 4 High, 1 Normal).' },
      { project_id: nexusId, section_key: 'health', file: 'src/assets/images/nexus-03-health-report.jpg', alt: 'Executive Project Health Report Notes card', caption: 'Manual Executive Project Health Report (Notes card): status AMBER — database access delay threatens the Sprint 1 goal.' },
      { project_id: nexusId, section_key: 'health', file: 'src/assets/images/nexus-04-priority-tasks.jpg', alt: 'Priority Tasks card grouped by Urgent and High', caption: 'Priority Tasks card highlighting the overdue Urgent Risk and Issue Register and four High priority items.' },
      { project_id: nexusId, section_key: 'health', file: 'src/assets/images/nexus-05-tasks-due.jpg', alt: 'Tasks Due This Week card grouped by list', caption: 'Tasks Due This Week view grouped by list, with assignee, due date, and priority columns.' },
      { project_id: nexusId, section_key: 'health', file: 'src/assets/images/nexus-06-task-list.jpg', alt: 'Task List card grouped by list and status', caption: 'Task List view showing Development Tasks and Executive Dashboard items side by side.' },
      { project_id: nexusId, section_key: 'backlog', file: 'src/assets/images/nexus-07-product-backlog.jpg', alt: 'Product Backlog list in ClickUp', caption: 'Product Backlog with 5 classified, prioritized items totaling 18 Story Points (separate from Sprint 1’s 15 committed points).' },
      { project_id: nexusId, section_key: 'sprintBoard', file: 'src/assets/images/nexus-08-sprint-board.jpg', alt: 'Sprint Workflow board in ClickUp', caption: 'Sprint planning board across To Do, In Progress, In Review, and Done, displaying Story Points on each card.' },
      { project_id: nexusId, section_key: 'dependency', file: 'src/assets/images/nexus-09-dependency.jpg', alt: 'Task relationship view showing waiting on database access', caption: 'Dependency view: Build registration API is flagged as waiting on database access provisioning.' },
      { project_id: nexusId, section_key: 'automations', file: 'src/assets/images/nexus-10-automations.jpg', alt: 'Automations configuration list on Sprint Planning', caption: 'Two workflow automations switched on at the Sprint Planning list before test execution.' },
      { project_id: nexusId, section_key: 'automations', file: 'src/assets/images/nexus-11-notification-review.jpg', alt: 'ClickUp inbox notification showing ClickBot assignment', caption: 'Test notification: ClickBot assigned Build registration API to the reviewer after it entered In Review.' },
      { project_id: nexusId, section_key: 'automations', file: 'src/assets/images/nexus-12-notification-reminder.jpg', alt: 'Email notification test showing Client Information Reminder', caption: 'Test notification: ClickBot posted the Client Information Reminder comment on the onboarding tracker task.' },
      { project_id: crusadeId, section_key: 'general', file: 'public/assets/aistudio/WhatsApp_Image_2026-12-24_at_1.29.32_PM_3def314d.jpeg', alt: 'Official First Love Church Signs and Wonders Crusade 2026 banner', caption: 'Official event banner for Signs & Wonders Crusade 2026 — July 21–25, 2026 at Madina Estate Court Park.' },
      { project_id: crusadeId, section_key: 'general', file: 'public/assets/aistudio/WhatsApp_Image_2026-12-24_at_1.36.06_PM_ebbed99f.jpeg', alt: 'Night-time crowd during Signs and Wonders Crusade 2026 at Madina Estate Court Park', caption: 'Attendance on-site during Signs & Wonders Crusade 2026 at Madina Estate Court Park.' },
      { project_id: crusadeId, section_key: 'general', file: 'public/assets/aistudio/WhatsApp_Image_2026-12-24_at_1.35.44_PM_63f244a4.jpeg', alt: 'Speaker ministering on stage at the First Love Church podium during Signs and Wonders Crusade 2026', caption: 'Live ministration on stage during Signs & Wonders Crusade 2026, with First Love Church branding visible on the podium.' },
    ];

    const uploadedScreenshots = [];
    for (let i = 0; i < screenshotSpecs.length; i++) {
      const spec = screenshotSpecs[i];
      const up = await uploadLocalFile(spec.file, 'screenshots');
      uploadedScreenshots.push({
        project_id: spec.project_id,
        sort_order: i,
        section_key: spec.section_key,
        file_path: up.path,
        image_url: up.url,
        alt: spec.alt,
        caption: spec.caption,
        note: '',
      });
    }
    const { error: ssErr } = await supabase.from('project_screenshots').insert(uploadedScreenshots);
    if (ssErr) throw new Error(`project_screenshots seed failed: ${ssErr.message}`);
  }

  console.log('Seed complete! All content and assets have been uploaded to Supabase.');
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
