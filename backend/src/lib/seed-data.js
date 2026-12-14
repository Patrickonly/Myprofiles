// Starting content, taken from the original profile at patrickonly.netlify.app.
// Everything here can be edited later from the admin panel.
import { APPEARANCE_DEFAULTS } from '../../../shared/appearance.js';

const IMG = 'https://patrickonly.netlify.app/images/';

export const settings = {
  short_name: 'Patrick Y.',
  full_name: 'YUMVAGUSENGA Patrick',
  headline: 'I build the systems that businesses in Rwanda run on, every day.',
  title: 'Full-Stack Developer & IT Specialist',
  roles: ['Full-Stack Software Developer', 'IT Specialist', 'System Administrator', 'UI/UX & Graphic Designer', 'CEO of Future Innovatech Ltd'],
  tagline:
    'I build modern web apps, business systems and IT infrastructure that help organisations in Rwanda and beyond work faster and grow.',
  about: [
    'I am YUMVAGUSENGA Patrick, a passionate full-stack developer and IT specialist with expertise in creating modern, responsive web applications and managing complex IT infrastructures.',
    'With a strong foundation in both front-end and back-end technologies, I develop solutions that are not only visually appealing but also highly functional and efficient. My experience includes working with various frameworks and languages to deliver seamless user experiences.',
    'Beyond web development, I specialize in Windows and Linux server administration, system development, and database management. My goal is to deliver comprehensive IT solutions that help businesses thrive in the digital landscape.',
  ],
  company_name: 'Future Innovatech Ltd',
  company_role: 'CEO',
  company_url: 'https://futureinnovatech.rw',
  company_email: 'patrick@futureinnovatech.rw',
  company_logo_url: '',
  company_blurb:
    'As CEO of Future Innovatech Ltd, I lead a team delivering software, management information systems, branding and IT support to businesses, schools and institutions.',
  email: 'yumvagusengapatrick14@gmail.com',
  phone: '+250781099825',
  whatsapp: '+250781099825',
  location: 'Rwanda',
  avatar_url: '',
  favicon_url: '',
  available: true,
  story_title: 'From a school project to a software company',
  story_text: [
    'My journey in technology started in 2024, during my final year of school. What began as curiosity quickly became a passion: I started building my own systems and software, learning by solving real problems for real people.',
    'I did not walk this road alone. IZERE HIRWA Roger and NSHUTI Emmanuel guided me, shared their knowledge and introduced me to the profession. Their support helped me grow from a student writing his first systems into a developer delivering software that businesses use every day.',
    'Today, as CEO of Future Innovatech Ltd, I keep the same mindset: learn fast, build carefully, and deliver technology that truly helps.',
  ],
  appearance: APPEARANCE_DEFAULTS,
  seo_description:
    'YUMVAGUSENGA Patrick — Full-Stack Developer, IT Specialist and CEO of Future Innovatech Ltd in Rwanda. Web & mobile apps, business systems (MIS), databases, DevOps and graphic design.',
};

export const services = [
  ['Software Development', 'Custom software solutions tailored to your business needs, including web applications, desktop applications, and system integrations.', 'code'],
  ['AI Development Services', 'Building intelligent systems with machine learning, computer vision, and natural language processing capabilities.', 'brain'],
  ['Mobile Application', 'Development of cross-platform and native mobile applications for iOS and Android devices.', 'smartphone'],
  ['Website Development', 'Creating responsive, SEO-friendly websites that deliver exceptional user experiences across all devices.', 'globe'],
  ['System Management', 'Comprehensive system management solutions for efficient operations, monitoring, and maintenance of IT infrastructure.', 'server'],
  ['Graphic Design', 'Professional design services including logos, branding materials, UI/UX design, and marketing collateral.', 'palette'],
  ['Database Management', 'Design, optimization, and maintenance of databases (MySQL, PostgreSQL, MongoDB, SQLite) to ensure data integrity and performance.', 'database'],
  ['DevOps & CI/CD', 'Automated deployment pipelines, server orchestration, and monitoring to streamline releases and keep systems reliable.', 'infinity'],
  ['API Development', 'RESTful API design and integration, authentication, and documentation for secure and scalable backend services.', 'plug'],
  ['IT Consulting & Support', 'Technical consulting, system integration, and on-going support to help your organization adopt best practices and maintain uptime.', 'headset'],
];

export const skills = {
  'Frontend Development': ['HTML5 & CSS3', 'JavaScript (ES6+)', 'React.js', 'Vue.js', 'Bootstrap', 'Tailwind CSS', 'Responsive Design', 'Next.js'],
  'Backend Development': ['Node.js', 'PHP', 'Laravel', 'Python', 'RESTful APIs', 'Version Control', 'JSON'],
  'Database & DevOps': ['MySQL', 'MongoDB', 'PostgreSQL', 'Firebase', 'Git & GitHub', 'SQLite'],
  'IT Infrastructure': ['Windows Server', 'Linux Administration', 'System Integration', 'Technical Support'],
  'Design & Management': ['Graphic Design', 'UI/UX Design', 'AI/ML Basics', 'Project Management', 'Technical Training'],
};

export const designs = [
  ['White Party Event', 'Event promotion design for White Guest House', IMG + 'WHITEPARTY.jpg'],
  ['Hot Saturday Event', 'Event promotion design for Burrows Bar', IMG + 'HOT%20SATURDAY%20.jpg'],
  ['Future InnovaTech', 'Company branding and logo design', IMG + 'FUTURE%20INNOVATECH%20LTD.png'],
  ['Business Incubation', 'Event poster design for Tumba College', IMG + 'COHORT%20IN%20BUSINESS%20INCUBATION.png'],
  ['Barista Course', 'Training course promotion design', IMG + 'Barista%20.png'],
  ['Maisha Systems Logo', 'Logo design for Maisha Systems', IMG + 'maishalogofinal.png'],
];

export const projects = [
  ['MAISHA SYSTEM – Old Version', 'The first release of the MAISHA business management system.', 'https://verison1.maisha.rw/', 'Web System,PHP,MySQL'],
  ['MAISHA SYSTEM – Version Two', 'Version two: more interactive, with two themes and an improved interface.', 'https://version2.maisha.rw/', 'Web System,Themes,UI/UX'],
  ['Smart Billing System', 'Smart billing system for invoicing and payments.', 'https://test.maisha.rw/', 'Billing,Invoices,Payments'],
  ['Student Management MIS', 'Student management system for managing students and generating reports.', 'https://som.maisha.rw/', 'MIS,Education,Reports'],
  ['Meeting Calendar System (MIS)', 'Calendar meeting management integrated with the Student Management MIS.', 'https://som.futureinnovatech.rw/', 'MIS,Calendar,Integration'],
  ['Maisha Company Menu', 'Food menu for Maisha company — view meals and orders.', 'https://menu.maisha.rw/', 'Menu,Orders,Mobile'],
];

export const journey = [
  ['2024', 'Started building systems and software', 'In my final year of school I built my first real systems and software, and discovered how technology can solve everyday problems for organisations.'],
  ['2024', 'Guided by mentors', 'IZERE HIRWA Roger and NSHUTI Emmanuel helped me grow my skills, gave me advice and introduced me to the world of professional software development.'],
  ['Since then', 'Building live systems', 'Designed and launched business systems used every day: the MAISHA system, a smart billing system, a student management MIS and more.'],
  ['Today', 'CEO of Future Innovatech Ltd', 'Leading Future Innovatech Ltd, delivering software, management information systems, websites, branding and IT support.'],
];

export const mentors = [
  ['IZERE HIRWA Roger', 'Mentor', 'Helped me grow my skills, shared his experience and introduced me to professional software development.'],
  ['NSHUTI Emmanuel', 'Mentor', 'Guided and supported me from the start, and helped me learn how to turn ideas into working systems.'],
];

// Tabs on the Work page. kind "systems" = live websites/systems with a link,
// kind "gallery" = pictures (posters, logos, branding). Add more in Admin → Work.
export const workCategories = [
  { name: 'Web & systems', kind: 'systems', description: 'Business systems, websites and apps that run every day.',
    i18n: { rw: { name: 'Imbuga na sisitemu' }, fr: { name: 'Web et systèmes' }, sw: { name: 'Tovuti na mifumo' } } },
  { name: 'Graphic design', kind: 'gallery', description: 'Logos, posters and branding for events, schools and companies.',
    i18n: { rw: { name: 'Ibishushanyo' }, fr: { name: 'Design graphique' }, sw: { name: 'Usanifu wa picha' } } },
];

// ── Writing (articles). Paragraphs are separated by an empty line. ──
export const posts = [
  {
    slug: 'started-in-my-last-year-of-school', series: 'Beginnings', published_on: '2024-11-01', read_min: 2, featured: 1,
    title: 'I started building software in my last year of school',
    excerpt: 'In 2024, in my final year of school, curiosity turned into my first real systems. Here is how it started and who helped me.',
    body: 'My journey in technology started in 2024, during my final year of school. What began as curiosity quickly became a passion: I started building my own systems and software, learning by solving real problems for real people.\n\nI did not walk this road alone. IZERE HIRWA Roger and NSHUTI Emmanuel guided me, shared their knowledge and introduced me to the profession.\n\nThe lesson I kept from that year: build something real, put it in front of the people who will use it, and learn from what they tell you.',
  },
  {
    slug: 'maisha-version-one-to-two', series: 'MAISHA', published_on: '2025-03-01', read_min: 2, featured: 1,
    title: 'MAISHA: from the first release to version two',
    excerpt: 'The first release of the MAISHA business management system, and what changed in version two: two themes and a clearer interface.',
    body: 'MAISHA started as a business management system for sales, clients and stock. The first release proved that the idea worked for the people using it every day.\n\nVersion two was about how it feels to use: more interactive screens, a light and a dark theme, and an interface that is easier to read at the counter.\n\nEach version taught me that the best improvements come from watching people work with the system.',
  },
  {
    slug: 'leading-future-innovatech', series: 'Leadership', published_on: '2026-01-15', read_min: 2, featured: 1,
    title: 'Why I lead Future Innovatech Ltd',
    excerpt: 'From a student writing his first systems to the CEO of a company that delivers software, systems and IT support.',
    body: 'Future Innovatech Ltd delivers software, management information systems, branding and IT support to businesses, schools and institutions.\n\nAs CEO, I keep the same mindset I had when I started: learn fast, build carefully, and deliver technology that truly helps.',
  },
];

// ── Awards & education. gallery = image links, one per line (graduation photos). ──
export const milestones = [
  { kind: 'education', title: 'Bachelor of Technology (A0) in Information Technology', org: '', date_label: '', result: '', summary: 'Degree-level studies in information technology: software engineering, networks, databases and systems administration.', story: '' },
  { kind: 'education', title: 'Bachelor of Technology (A0) in Energy', org: '', date_label: '', result: '', summary: 'Bachelor of Technology degree (A0) in Energy.', story: '' },
  { kind: 'education', title: 'Advanced Diploma (A1) in Information Technology', org: '', date_label: '', result: '', summary: 'Advanced diploma in information technology, building on my software development foundation with IT infrastructure and support.', story: '' },
  { kind: 'education', title: 'Advanced Level (A2) in Software Development', org: '', date_label: '', result: '', summary: 'Where my journey as a developer began: programming, web development and databases.', story: '' },
];

// ── Companies and organisations worked with (logos) ──
export const partners = [
  { name: 'Future Innovatech Ltd', url: 'https://futureinnovatech.rw', note: 'My company: software, systems and IT support' },
];
