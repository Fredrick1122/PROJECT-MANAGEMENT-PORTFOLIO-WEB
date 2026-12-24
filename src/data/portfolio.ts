import headshotHero from '../assets/images/headshot-hero.jpg';
import headshotAbout from '../assets/images/headshot-about.jpg';

// Project 1: Client Operations Hub (real ClickUp screenshots from Client_Operations_Hub_Portfolio.pdf)
import hub01Dashboard from '../assets/images/hub-01-dashboard.jpg';
import hub02LeadsPipeline from '../assets/images/hub-02-leads-pipeline.jpg';
import hub03WonOpportunity from '../assets/images/hub-03-won-opportunity.jpg';
import hub04OnboardingTracker from '../assets/images/hub-04-onboarding-tracker.jpg';
import hub05OnboardingRecord from '../assets/images/hub-05-onboarding-record.jpg';
import hub06DeliveryTimeline from '../assets/images/hub-06-delivery-timeline.png';
import hub07AutomationDueDate from '../assets/images/hub-07-automation-due-date.png';
import hub08AutomationReminder from '../assets/images/hub-08-automation-reminder.png';
import hub09SopLibrary from '../assets/images/hub-09-sop-library.jpg';
import hub10SopTask from '../assets/images/hub-10-sop-task.jpg';
import hub11SopDoc from '../assets/images/hub-11-sop-doc.jpg';
import hub12SopSales from '../assets/images/hub-12-sop-sales.png';
import hub13SopDelivery from '../assets/images/hub-13-sop-delivery.png';

// Project 2: NexusTech Solutions (real ClickUp screenshots from NexusTech_Portfolio.pdf)
import nexus01Dashboard from '../assets/images/nexus-01-dashboard.jpg';
import nexus02Workload from '../assets/images/nexus-02-workload.jpg';
import nexus03HealthReport from '../assets/images/nexus-03-health-report.jpg';
import nexus04PriorityTasks from '../assets/images/nexus-04-priority-tasks.jpg';
import nexus05TasksDue from '../assets/images/nexus-05-tasks-due.jpg';
import nexus06TaskList from '../assets/images/nexus-06-task-list.jpg';
import nexus07ProductBacklog from '../assets/images/nexus-07-product-backlog.jpg';
import nexus08SprintBoard from '../assets/images/nexus-08-sprint-board.jpg';
import nexus09Dependency from '../assets/images/nexus-09-dependency.jpg';
import nexus10Automations from '../assets/images/nexus-10-automations.jpg';
import nexus11NotificationReview from '../assets/images/nexus-11-notification-review.jpg';
import nexus12NotificationReminder from '../assets/images/nexus-12-notification-reminder.jpg';

// Official tool logos downloaded from requested sources
import logoJira from '../assets/logos/jira.svg';
import logoClickUp from '../assets/logos/clickup.svg';
import logoAsana from '../assets/logos/asana.svg';
import logoConfluence from '../assets/logos/confluence.svg';
import logoMonday from '../assets/logos/monday.png';
import logoTrello from '../assets/logos/trello.svg';
import logoNotion from '../assets/logos/notion.svg';
import logoAirtable from '../assets/logos/airtable.svg';

import type { RoutePath } from '../hooks/useHashRoute';

export interface ScreenshotItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  note?: string;
}

export interface KeyFigure {
  value: string;
  label: string;
  sampleNote?: string;
}

export type ProjectCategory = 'All' | 'ClickUp' | 'Agile' | 'Event planning';

export const PROJECT_FILTERS: ProjectCategory[] = [
  'All',
  'ClickUp',
  'Agile',
  'Event planning',
];

// Set to public asset URL when Gabriel-Lamptey-CV.pdf is attached.
// Currently null because Gabriel-Lamptey-CV.pdf was not included in the attached files.
export const CV_ASSET_PATH: string | null = null;
export const CV_DOWNLOAD_FILENAME = 'Gabriel-Lamptey-CV.pdf';
export const PORTFOLIO_PDF_FILENAME = 'Gabriel-Lamptey-Portfolio.pdf';

export interface ProjectSummary {
  id: 'client-operations-hub' | 'nexustech' | 'summitworks';
  route: RoutePath;
  label: string;
  dateLabel: string;
  title: string;
  shortTitle: string;
  oneLineSummary: string;
  toolTags: string[];
  categories: Exclude<ProjectCategory, 'All'>[];
  coverImage?: string;
  coverAlt?: string;
  caseStudyPdf?: {
    url: string;
    filename: string;
  };
}

export const HERO_FIGURES = [
  { value: 5, suffix: '', label: 'Years in project management' },
  { value: 3, suffix: '', label: 'Portfolio projects' },
  { value: 25, prefix: 'Up to ', suffix: '', label: 'Typical team size (10–25)' },
];

export const DELIVERY_STEPS = [
  {
    step: '01',
    title: 'Initiate',
    description:
      'Align on objectives, stakeholders, constraints, and governance before work begins.',
  },
  {
    step: '02',
    title: 'Plan',
    description:
      'Build scopes, schedules, backlogs, dependencies, budgets, and risk logs.',
  },
  {
    step: '03',
    title: 'Execute',
    description:
      'Coordinate cross-functional teams, sprint ceremonies, and structured handovers.',
  },
  {
    step: '04',
    title: 'Monitor',
    description:
      'Track progress, blockers, priorities, and status through shared dashboards and reviews.',
  },
  {
    step: '05',
    title: 'Close',
    description:
      'Complete handover documentation, verify deliverables, and confirm operational readiness.',
  },
];

export const PROFILE = {
  fullName: 'Gabriel Nii Lante Lamptey',
  shortName: 'Gabriel Lamptey',
  title: 'Project Manager | Scrum Master | IT & Digital Project Delivery',
  tagline:
    'Turning ideas into structured delivery through effective planning, collaborative teams, and disciplined project execution.',
  badges: [
    'PMP Certified',
    '5 years in project management',
    'Accra, Ghana',
    'Open to remote and hybrid',
  ],
  heroImage: headshotHero,
  aboutImage: headshotAbout,
  aboutParagraphs: [
    'I am a PMP-certified Project Manager and Scrum Master focused on IT project management, technical project management, Agile delivery, and digital transformation. My work centers on turning complex initiatives into organized delivery systems through practical planning, backlog management, stakeholder coordination, risk management, scheduling, dashboards, and cross-functional team coordination.',
    'Across technology, finance, events, and education, I support teams of 10–25 using Agile, Scrum, Kanban, Waterfall, and Hybrid approaches. I am pursuing Project Manager, IT Project Manager, Technical Project Manager, Digital Project Manager, and Scrum Master roles in Ghana and international remote markets.',
  ],
  targetRoles: [
    'Project Manager',
    'IT Project Manager',
    'Technical Project Manager',
    'Digital Project Manager',
    'Scrum Master',
  ],
  contact: {
    email: 'gabriellamptey116@gmail.com',
    phones: [
      { display: '+233 20 583 3373', href: 'tel:+233205833373' },
      { display: '+233 25 649 5315', href: 'tel:+233256495315' },
    ],
    linkedin: 'https://www.linkedin.com/in/gabriel-lamptey',
    location: 'Accra, Ghana | Open to remote and hybrid opportunities',
  },
};

export const EXPERIENCE_ITEMS = [
  {
    label: 'Years of experience',
    value: '5 years in project management',
  },
  {
    label: 'Certification',
    value: 'Project Management Professional (PMP)',
  },
  {
    label: 'Industries',
    value: 'Technology, Finance, Events, Education',
  },
  {
    label: 'Typical team size',
    value: '10–25 team members',
  },
  {
    label: 'Budget coordination',
    value:
      'Experience with project budget planning and coordination, including an event budget proposal of GHS 278,111.50',
  },
  {
    label: 'Methodologies',
    value: 'Agile, Scrum, Kanban, Waterfall, Hybrid',
  },
  {
    label: 'Core skills',
    value:
      'Project planning, backlog management, sprint planning, stakeholder coordination, risk management, scheduling, dashboards',
  },
];

export const TOOL_ITEMS = [
  { name: 'Jira', logo: logoJira, fallbackInitials: 'Jr', color: '#0052CC' },
  { name: 'ClickUp', logo: logoClickUp, fallbackInitials: 'CU', color: '#7B68EE' },
  { name: 'Asana', logo: logoAsana, fallbackInitials: 'As', color: '#F06A6A' },
  { name: 'Confluence', logo: logoConfluence, fallbackInitials: 'Cf', color: '#172B4D' },
  { name: 'monday.com', logo: logoMonday, fallbackInitials: 'mo', color: '#FF3D57' },
  { name: 'Trello', logo: logoTrello, fallbackInitials: 'Tr', color: '#0052CC' },
  { name: 'Notion', logo: logoNotion, fallbackInitials: 'No', color: '#000000' },
  { name: 'Airtable', logo: logoAirtable, fallbackInitials: 'At', color: '#18BFFF' },
];

export const PROJECTS: ProjectSummary[] = [
  {
    id: 'client-operations-hub',
    route: '/projects/client-operations-hub',
    label: 'Self-directed portfolio project',
    dateLabel: 'December 2026',
    title: 'Client Operations Hub',
    shortTitle: 'Client Operations Hub',
    oneLineSummary:
      'A connected ClickUp workspace from sales lead to service delivery.',
    toolTags: ['ClickUp', 'Dashboards', 'Automations', 'SOP Library'],
    categories: ['ClickUp'],
    coverImage: hub01Dashboard,
    coverAlt:
      'Client Operations Overview dashboard in ClickUp showing active onboarding, open sales pipeline, delivery tasks, and project register',
    caseStudyPdf: {
      url: '/assets/aistudio/Client_Operations_Hub_Portfolio_702ab876.pdf',
      filename: 'Client-Operations-Hub-Portfolio.pdf',
    },
  },
  {
    id: 'nexustech',
    route: '/projects/nexustech',
    label: 'Self-directed portfolio project',
    dateLabel: 'December 2026',
    title: 'NexusTech Solutions',
    shortTitle: 'NexusTech Solutions',
    oneLineSummary:
      'Agile software delivery: backlog, sprints and executive reporting.',
    toolTags: ['ClickUp', 'Agile / Scrum', 'Sprint Board', 'Reporting'],
    categories: ['ClickUp', 'Agile'],
    coverImage: nexus01Dashboard,
    coverAlt:
      'NexusTech Solutions Executive Dashboard in ClickUp displaying 16 total tasks, workload by status, priority breakdown, and health report',
    caseStudyPdf: {
      url: '/assets/aistudio/NexusTech_Portfolio_b8d55552.pdf',
      filename: 'NexusTech-Portfolio.pdf',
    },
  },
  {
    id: 'summitworks',
    route: '/projects/summitworks',
    label: 'Portfolio case study',
    dateLabel: '2026',
    title: 'SummitWorks Business & Innovation Conference 2027',
    shortTitle: 'SummitWorks Conference 2027',
    oneLineSummary:
      'Project plan for a 300-attendee conference in Accra.',
    toolTags: ['ClickUp', 'Gantt chart', 'Dashboards', 'Risk register'],
    categories: ['ClickUp', 'Event planning'],
  },
];

export const PROJECT_HUB = {
  role: 'Designed and implemented the workspace in ClickUp (December 2026)',
  tools: ['ClickUp', 'Dashboards', 'Custom fields', 'Dependencies', 'Automations', 'ClickUp Docs'],
  objective:
    'Connect sales, client onboarding, service delivery, and operating procedures inside one ClickUp workspace, with one management view for leadership.',
  responsibilities: [
    'Architected four linked operating areas: Sales and Leads, Client Onboarding, Service Delivery, and SOPs and Operations.',
    'Configured the six-stage Leads Pipeline and linked the won opportunity to its onboarding and delivery records.',
    'Built the Client Onboarding Tracker with six statuses, custom client fields, and a seven-step onboarding checklist.',
    'Sequenced eight dependent delivery subtasks on the Active Client Projects timeline.',
    'Configured two status-triggered automations on the onboarding tracker for due date setup and follow-up reminders.',
    'Authored three version 1.0 SOPs in ClickUp Docs, each paired with a review task and an eight-item quality checklist.',
  ],
  challenge:
    'Keeping the handover from a won sales opportunity into client onboarding and active service delivery visible in one connected system.',
  approach:
    'Rather than tracking leads, checklists, timelines, and procedures separately, every record is connected inside ClickUp. Won opportunities carry custom deal value and lead source fields and link directly to both onboarding and project delivery records. Managers monitor status, upcoming delivery tasks, and pipeline mix from one consolidated overview dashboard.',
  keyFigures: [
    { value: '1', label: 'Active client onboarding', sampleNote: 'Sample data' },
    { value: '$8,600', label: 'Open sales pipeline', sampleNote: 'Sample data' },
    { value: '$1,800', label: 'Agreed project value', sampleNote: 'Sample data' },
    { value: '6', label: 'Pipeline stages (1 lead each)' },
  ] as KeyFigure[],
  sampleDataDisclaimer:
    'BrightPath Academy, its contact, and all monetary values ($8,600 open pipeline and $1,800 agreed project value) are illustrative sample data created for this portfolio build.',
  pipelineStages: ['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost'],
  onboardingStatuses: [
    'New Client',
    'Welcome Sent',
    'Awaiting Information',
    'Setup in Progress',
    'Orientation Scheduled',
    'Onboarding Complete',
  ],
  onboardingChecklist: [
    'Confirm service agreement and project details',
    'Send welcome email to client',
    'Collect client and project requirements',
    'Confirm project scope and deliverables',
    'Agree communication channels and key contacts',
    'Schedule project kickoff meeting',
    'Prepare project workspace and access',
  ],
  deliverySubtasks: [
    'Review project requirements and client brief',
    'Prepare website sitemap and structure',
    'Create website wireframes',
    'Design website user interface',
    'Develop responsive website pages',
    'Conduct website testing and quality assurance',
    'Present website for client review and revisions',
    'Launch website and complete project handover',
  ],
  sops: [
    {
      id: 'SOP-001',
      title: 'Client Onboarding SOP — From Lead Conversion to Project Kickoff',
      version: '1.0',
      status: 'In Review',
    },
    {
      id: 'SOP-002',
      title: 'Lead Management and Sales Handover SOP',
      version: '1.0',
      status: 'In Review',
    },
    {
      id: 'SOP-003',
      title: 'Project Delivery and Client Communication SOP',
      version: '1.0',
      status: 'In Review',
    },
  ],
  screenshots: {
    dashboard: [
      {
        id: 'hub-01',
        src: hub01Dashboard,
        alt: 'Client Operations Overview management dashboard in ClickUp showing active onboarding, $8,600 open pipeline sample value, $1,800 agreed project value, delivery register, and upcoming tasks',
        caption:
          'Management dashboard: onboarding, pipeline, delivery register, and upcoming tasks on one screen (BrightPath Academy and dollar figures are sample data).',
      },
    ],
    pipeline: [
      {
        id: 'hub-02',
        src: hub02LeadsPipeline,
        alt: 'Leads Pipeline board in ClickUp with six stages: New Lead, Contacted, Qualified, Proposal Sent, Won, and Lost',
        caption:
          'Leads Pipeline board in ClickUp showing all six stages, with one illustrative inquiry per stage.',
      },
      {
        id: 'hub-03',
        src: hub03WonOpportunity,
        alt: 'Won opportunity task for BrightPath Academy showing Won status, illustrative $1,800 estimate, Referral lead source, and related links',
        caption:
          'Won opportunity record (sample data: BrightPath Academy, $1,800 estimate, Referral source) linked to onboarding and delivery tasks.',
      },
    ],
    onboarding: [
      {
        id: 'hub-04',
        src: hub04OnboardingTracker,
        alt: 'Client Onboarding Tracker list in ClickUp showing six statuses and the open BrightPath Academy task with seven subtasks',
        caption:
          'Client Onboarding Tracker with six statuses, custom client fields, and seven onboarding subtasks.',
      },
      {
        id: 'hub-05',
        src: hub05OnboardingRecord,
        alt: 'Onboarding task detail view for BrightPath Academy with contact details hidden and subtasks visible',
        caption:
          'Onboarding record showing client metadata and checklist items (sample contact details masked).',
      },
    ],
    delivery: [
      {
        id: 'hub-06',
        src: hub06DeliveryTimeline,
        alt: 'Active Client Projects timeline in ClickUp with eight dependent subtasks for BrightPath Academy website development due December 22, 2026',
        caption:
          'Delivery timeline with eight sequenced subtasks linked by dependencies (sample project due December 22, 2026; $1,800 illustrative value).',
      },
    ],
    automations: [
      {
        id: 'hub-07',
        src: hub07AutomationDueDate,
        alt: 'ClickUp automation rule setting due date to two days after trigger date when status changes from New Client to Welcome Sent',
        caption:
          'Due date setup: when status changes from New Client to Welcome Sent, the due date is set two days after the trigger date.',
      },
      {
        id: 'hub-08',
        src: hub08AutomationReminder,
        alt: 'ClickUp automation rule adding a follow-up comment when status changes from Welcome Sent to Awaiting Information',
        caption:
          'Follow-up reminder: when status changes from Welcome Sent to Awaiting Information, ClickBot adds a reminder comment.',
      },
    ],
    sops: [
      {
        id: 'hub-09',
        src: hub09SopLibrary,
        alt: 'SOP Library in ClickUp grouped by document status showing three version 1.0 SOPs in In Review status',
        caption:
          'SOP Library grouped by document status: three version 1.0 procedures, all In Review with 8 of 8 quality checks completed.',
      },
      {
        id: 'hub-10',
        src: hub10SopTask,
        alt: 'SOP task in ClickUp with three approval subtasks, linked document, and eight completed quality checks',
        caption:
          'SOP review task linked to its ClickUp Doc with approval path subtasks and an eight-item checklist.',
      },
      {
        id: 'hub-11',
        src: hub11SopDoc,
        alt: 'SOP-001 Client Onboarding SOP document in ClickUp Docs showing Version 1.0 and In Review status',
        caption:
          'SOP-001: Client Onboarding SOP (Version 1.0, In Review — formal approval pending).',
      },
      {
        id: 'hub-12',
        src: hub12SopSales,
        alt: 'SOP-002 Lead Management and Sales Handover SOP document in ClickUp Docs showing Version 1.0 and In Review status',
        caption:
          'SOP-002: Lead Management & Sales Handover SOP (Version 1.0, In Review).',
      },
      {
        id: 'hub-13',
        src: hub13SopDelivery,
        alt: 'SOP-003 Project Delivery and Client Communication SOP document in ClickUp Docs showing Version 1.0 and In Review status',
        caption:
          'SOP-003: Project Delivery & Client Communication SOP (Version 1.0, In Review).',
      },
    ],
  },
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
};

export const PROJECT_NEXUS = {
  role: 'Designed and configured the workspace in ClickUp (December 2026)',
  tools: ['ClickUp', 'Agile / Scrum', 'Story Points', 'Dependencies', 'Automations', 'Executive Reporting'],
  objective:
    'Give product work one clear home across backlog management, sprint execution, blocker visibility, and executive reporting.',
  responsibilities: [
    'Structured ClickUp across Product Management, Development, Reporting, and Delivery Controls.',
    'Configured a prioritized product backlog with task types (Feature, Bug, Improvement, Technical Debt), priorities, and Story Points.',
    'Set up the Sprint 1 planning board across To Do, In Progress, In Review, and Done stages.',
    'Mapped the database access prerequisite blocking the registration API task to surface delays early.',
    'Configured the Executive Dashboard with workload charts, priority breakdown, overdue tasks, and a manual AMBER health report.',
    'Set up and tested ClickUp workflow automations with notification screenshots confirming execution.',
  ],
  challenge:
    'Requirements, sprint tasks, blockers, and reporting easily become fragmented across disconnected lists and views.',
  approach:
    'I organized the workspace into four connected layers—Product Management, Development, Reporting, and Delivery Controls—following a six-step delivery flow from Backlog to Report. Dependencies link technical prerequisites directly to blocked sprint work, while the Executive Dashboard brings metrics and written status context into one screen.',
  keyFigures: [
    { value: '16', label: 'Total tasks' },
    { value: '15', label: 'Open tasks' },
    { value: '1', label: 'Completed' },
    { value: '1', label: 'Overdue' },
    { value: '18', label: 'Story Points in backlog' },
  ] as KeyFigure[],
  architectureCards: [
    {
      number: '1',
      title: 'Product Management',
      description: 'Product Backlog, Sprint Planning, and Product Roadmap.',
    },
    {
      number: '2',
      title: 'Development',
      description: 'Development Tasks, Bug Tracking, and Release Management.',
    },
    {
      number: '3',
      title: 'Reporting',
      description: 'Sprint Dashboard and Executive Dashboard.',
    },
    {
      number: '4',
      title: 'Delivery Controls',
      description: 'Task types, priorities, Story Points, dependencies, and status workflows.',
    },
  ],
  workflowSteps: [
    { step: 'Backlog', detail: 'Work items classified and estimated' },
    { step: 'Prioritize', detail: 'Priority and Story Points set' },
    { step: 'Plan sprint', detail: 'Sprint scope committed' },
    { step: 'Execute', detail: 'To Do to In Progress' },
    { step: 'Review', detail: 'In Review stage' },
    { step: 'Report', detail: 'Dashboards for managers' },
  ],
  screenshots: {
    dashboard: [
      {
        id: 'nexus-01',
        src: nexus01Dashboard,
        alt: 'NexusTech Solutions Executive Dashboard in ClickUp showing 16 total tasks, 15 open, 1 completed, 1 overdue, charts, task lists, and health report',
        caption:
          'Executive Dashboard consolidating task totals, workload, priorities, due tasks, and written project health.',
      },
    ],
    workload: [
      {
        id: 'nexus-02',
        src: nexus02Workload,
        alt: 'Workload by Status and Priority Breakdown pie charts showing 8 To Do, 5 Backlog, 1 In Progress, 1 In Review, 1 Done, and 1 Urgent, 4 High, 1 Normal',
        caption:
          'Workload by status (16 tasks across five statuses) and priority breakdown (1 Urgent, 4 High, 1 Normal).',
      },
    ],
    health: [
      {
        id: 'nexus-03',
        src: nexus03HealthReport,
        alt: 'Executive Project Health Report Notes card showing status AMBER AT RISK due to database access delay',
        caption:
          'Manual Executive Project Health Report (Notes card): status AMBER — database access delay threatens the Sprint 1 goal.',
      },
      {
        id: 'nexus-04',
        src: nexus04PriorityTasks,
        alt: 'Priority Tasks card grouped by Urgent and High showing Risk and Issue Register overdue',
        caption:
          'Priority Tasks card highlighting the overdue Urgent Risk and Issue Register and four High priority items.',
      },
      {
        id: 'nexus-05',
        src: nexus05TasksDue,
        alt: 'Tasks Due This Week card grouped by list',
        caption:
          'Tasks Due This Week view grouped by list, with assignee, due date, and priority columns.',
      },
      {
        id: 'nexus-06',
        src: nexus06TaskList,
        alt: 'Task List card grouped by list and status across Development Tasks and Executive Dashboard',
        caption:
          'Task List view showing Development Tasks and Executive Dashboard items side by side.',
      },
    ],
    backlog: [
      {
        id: 'nexus-07',
        src: nexus07ProductBacklog,
        alt: 'Product Backlog list in ClickUp with 5 items totaling 18 Story Points across Feature, Bug, Improvement, and Technical Debt task types',
        caption:
          'Product Backlog with 5 classified, prioritized items totaling 18 Story Points (separate from Sprint 1’s 15 committed points).',
      },
    ],
    sprintBoard: [
      {
        id: 'nexus-08',
        src: nexus08SprintBoard,
        alt: 'Sprint Workflow board in ClickUp with To Do, In Progress, In Review, and Done columns',
        caption:
          'Sprint planning board across To Do, In Progress, In Review, and Done, displaying Story Points on each card.',
      },
    ],
    dependency: [
      {
        id: 'nexus-09',
        src: nexus09Dependency,
        alt: 'Task relationship view showing Build registration API waiting on database access',
        caption:
          'Dependency view: Build registration API is flagged as waiting on database access provisioning.',
      },
    ],
    automations: [
      {
        id: 'nexus-10',
        src: nexus10Automations,
        alt: 'Automations configuration list on Sprint Planning showing Send Due Date Reminders and Review notification enabled',
        caption:
          'Two workflow automations switched on at the Sprint Planning list before test execution.',
      },
      {
        id: 'nexus-11',
        src: nexus11NotificationReview,
        alt: 'ClickUp inbox notification showing ClickBot assigned Build registration API to the reviewer',
        caption:
          'Test notification: ClickBot assigned Build registration API to the reviewer after it entered In Review.',
      },
      {
        id: 'nexus-12',
        src: nexus12NotificationReminder,
        alt: 'Email notification test showing ClickBot posted a Client Information Reminder comment on Client Onboarding Tracker',
        caption:
          'Test notification: ClickBot posted the Client Information Reminder comment on the onboarding tracker task.',
      },
    ],
  },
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
};

export const PROJECT_SUMMIT = {
  role: 'Project Manager / ClickUp Project Implementation Lead',
  label: 'Portfolio case study',
  year: '2026',
  eventDate: 'March 25, 2027',
  location: 'Accra, Ghana',
  tools: ['ClickUp', 'Gantt chart', 'Dashboards', 'Risk register'],
  objective:
    'Develop a structured project management plan for a 300-attendee business and innovation conference scheduled for March 25, 2027, in Accra.',
  responsibilities: [
    'Defined the project charter and work breakdown structure for conference planning.',
    'Developed the ClickUp project structure across event workstreams.',
    'Created a 10-milestone schedule and established task dependencies.',
    'Developed a 10-risk register to support operational readiness.',
    'Built financial and risk-readiness dashboards for stakeholder visibility.',
    'Supported budget planning, sponsorship planning, and committee coordination.',
  ],
  challenge:
    'Coordinating multiple workstreams, budget assumptions, sponsorship planning, event milestones, operational risks, and stakeholder responsibilities across one event plan.',
  biggestChallengeOvercome:
    'Establishing visibility and accountability across interdependent event workstreams.',
  approach:
    'Built a centralized ClickUp project management plan connecting schedule milestones, dependencies, risk tracking, budget planning assumptions, and executive dashboards so committees share a single source of truth ahead of the March 25, 2027 conference.',
  keyFigures: [
    { value: '300', label: 'Planned attendees' },
    { value: '10', label: 'Milestones' },
    { value: '10', label: 'Risks logged' },
    { value: 'Mar 25, 2027', label: 'Scheduled event date' },
  ] as KeyFigure[],
  scopeItems: [
    { key: 'charter', title: 'Project charter' },
    { key: 'wbs', title: 'Work breakdown structure' },
    { key: 'schedule', title: 'Project schedule' },
    { key: 'dependencies', title: 'Dependencies' },
    { key: 'risk', title: 'Risk register' },
    { key: 'budget', title: 'Budget planning' },
    { key: 'committees', title: 'Committee coordination' },
    { key: 'dashboards', title: 'Executive dashboards' },
  ],
  actionSteps: [
    { step: '1', label: 'Developed a ClickUp project structure' },
    { step: '2', label: 'Created a 10-milestone schedule' },
    { step: '3', label: 'Established dependencies' },
    { step: '4', label: 'Developed a 10-risk register' },
    { step: '5', label: 'Built financial and risk-readiness dashboards' },
  ],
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
};

export const ALL_HUB_LIGHTBOX: ScreenshotItem[] = [
  ...PROJECT_HUB.screenshots.dashboard,
  ...PROJECT_HUB.screenshots.pipeline,
  ...PROJECT_HUB.screenshots.onboarding,
  ...PROJECT_HUB.screenshots.delivery,
  ...PROJECT_HUB.screenshots.automations,
  ...PROJECT_HUB.screenshots.sops,
];

export const ALL_NEXUS_LIGHTBOX: ScreenshotItem[] = [
  ...PROJECT_NEXUS.screenshots.dashboard,
  ...PROJECT_NEXUS.screenshots.workload,
  ...PROJECT_NEXUS.screenshots.health,
  ...PROJECT_NEXUS.screenshots.backlog,
  ...PROJECT_NEXUS.screenshots.sprintBoard,
  ...PROJECT_NEXUS.screenshots.dependency,
  ...PROJECT_NEXUS.screenshots.automations,
];
