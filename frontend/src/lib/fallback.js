// Built-in copy of the content. The page shows this instantly, then swaps in
// the live data from MySQL (edited in the admin panel) as soon as it arrives.
import { settingsI18n, rowI18n } from '../../../shared/content-i18n.js';
import * as seed from '../../../backend/src/lib/seed-data.js';

const IMG = 'https://patrickonly.netlify.app/images/';
let id = 1;

const base = {
  profile: {
    short_name: 'Patrick Y.',
    full_name: 'YUMVAGUSENGA Patrick',
    headline: 'I build the systems that businesses in Rwanda run on, every day.',
    title: 'Full-Stack Developer & IT Specialist',
    roles: ['Full-Stack Developer', 'IT Specialist', 'System Administrator', 'UI/UX Designer', 'CEO of Future Innovatech'],
    tagline: 'I build modern web apps, business systems and IT infrastructure that help organisations in Rwanda and beyond work faster and grow.',
    about: [
      'I am YUMVAGUSENGA Patrick, a passionate full-stack developer and IT specialist with expertise in creating modern, responsive web applications and managing complex IT infrastructures.',
      'With a strong foundation in both front-end and back-end technologies, I develop solutions that are not only visually appealing but also highly functional and efficient. My experience includes working with various frameworks and languages to deliver seamless user experiences.',
      'Beyond web development, I specialize in Windows and Linux server administration, system development, and database management. My goal is to deliver comprehensive IT solutions that help businesses thrive in the digital landscape.',
    ],
    company_name: 'Future Innovatech Ltd',
    company_role: 'CEO',
    company_url: 'https://futureinnovatech.rw',
    company_logo_url: '',
    company_blurb: 'As CEO of Future Innovatech Ltd, I lead a team delivering software, management information systems, branding and IT support to businesses, schools and institutions.',
    email: 'yumvagusengapatrick14@gmail.com',
    phone: '+250781099825',
    whatsapp: '+250781099825',
    location: 'Rwanda',
    avatar_url: '',
    available: true,
    story_title: 'From a school project to a software company',
    story_text: [
      'My journey in technology started in 2024, during my final year of school. What began as curiosity quickly became a passion: I started building my own systems and software, learning by solving real problems for real people.',
      'I did not walk this road alone. IZERE HIRWA Roger and NSHUTI Emmanuel guided me, shared their knowledge and introduced me to the profession. Their support helped me grow from a student writing his first systems into a developer delivering software that businesses use every day.',
      'Today, as CEO of Future Innovatech Ltd, I keep the same mindset: learn fast, build carefully, and deliver technology that truly helps.',
    ],
  },
  journey: [
    ['2024', 'Started building systems and software', 'In my final year of school I built my first real systems and software, and discovered how technology can solve everyday problems for organisations.'],
    ['2024', 'Guided by mentors', 'IZERE HIRWA Roger and NSHUTI Emmanuel helped me grow my skills, gave me advice and introduced me to the world of professional software development.'],
    ['Since then', 'Building live systems', 'Designed and launched business systems used every day: the MAISHA system, a smart billing system, a student management MIS and more.'],
    ['Today', 'CEO of Future Innovatech Ltd', 'Leading Future Innovatech Ltd, delivering software, management information systems, websites, branding and IT support.'],
  ].map(([year_label, title, description]) => ({ id: id++, year_label, title, description })),
  mentors: [
    ['IZERE HIRWA Roger', 'Mentor', 'Helped me grow my skills, shared his experience and introduced me to professional software development.'],
    ['NSHUTI Emmanuel', 'Mentor', 'Guided and supported me from the start, and helped me learn how to turn ideas into working systems.'],
  ].map(([name, role, note]) => ({ id: id++, name, role, note, photo_url: '', link: '', group_key: 'mentorship', subtitle: '', story: '' })),
  posts: seed.posts.map((x) => ({ id: id++, cover_url: '', ...x })),
  milestones: seed.milestones.map((x) => ({ id: id++, image_url: '', gallery: '', link: '', ...x })),
  partners: seed.partners.map((x) => ({ id: id++, logo_url: '', ...x })),
  services: [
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
  ].map(([title, description, icon]) => ({ id: id++, title, description, icon })),
  skills: Object.entries({
    'Frontend Development': ['HTML5 & CSS3', 'JavaScript (ES6+)', 'React.js', 'Vue.js', 'Bootstrap', 'Tailwind CSS', 'Responsive Design', 'Next.js'],
    'Backend Development': ['Node.js', 'PHP', 'Laravel', 'Python', 'RESTful APIs', 'Version Control', 'JSON'],
    'Database & DevOps': ['MySQL', 'MongoDB', 'PostgreSQL', 'Firebase', 'Git & GitHub', 'SQLite'],
    'IT Infrastructure': ['Windows Server', 'Linux Administration', 'System Integration', 'Technical Support'],
    'Design & Management': ['Graphic Design', 'UI/UX Design', 'AI/ML Basics', 'Project Management', 'Technical Training'],
  }).flatMap(([category, list]) => list.map((name) => ({ id: id++, category, name }))),
  designs: [
    ['White Party Event', 'Event promotion design for White Guest House', IMG + 'WHITEPARTY.jpg'],
    ['Hot Saturday Event', 'Event promotion design for Burrows Bar', IMG + 'HOT%20SATURDAY%20.jpg'],
    ['Future InnovaTech', 'Company branding and logo design', IMG + 'FUTURE%20INNOVATECH%20LTD.png'],
    ['Business Incubation', 'Event poster design for Tumba College', IMG + 'COHORT%20IN%20BUSINESS%20INCUBATION.png'],
    ['Barista Course', 'Training course promotion design', IMG + 'Barista%20.png'],
    ['Maisha Systems Logo', 'Logo design for Maisha Systems', IMG + 'maishalogofinal.png'],
  ].map(([title, description, image_url]) => ({ id: id++, title, description, image_url, category_id: 902 })),
  projects: [
    ['MAISHA SYSTEM – Old Version', 'The first release of the MAISHA business management system.', 'https://verison1.maisha.rw/', 'Web System,PHP,MySQL'],
    ['MAISHA SYSTEM – Version Two', 'Version two: more interactive, with two themes and an improved interface.', 'https://version2.maisha.rw/', 'Web System,Themes,UI/UX'],
    ['Smart Billing System', 'Smart billing system for invoicing and payments.', 'https://test.maisha.rw/', 'Billing,Invoices,Payments'],
    ['Student Management MIS', 'Student management system for managing students and generating reports.', 'https://som.maisha.rw/', 'MIS,Education,Reports'],
    ['Meeting Calendar System (MIS)', 'Calendar meeting management integrated with the Student Management MIS.', 'https://som.futureinnovatech.rw/', 'MIS,Calendar,Integration'],
    ['Maisha Company Menu', 'Food menu for Maisha company — view meals and orders.', 'https://menu.maisha.rw/', 'Menu,Orders,Mobile'],
  ].map(([title, description, url, tags]) => ({ id: id++, title, description, url, tags, image_url: '', category_id: 901 })),
  categories: [
    { id: 901, name: 'Web & systems', kind: 'systems', description: 'Business systems, websites and apps that run every day.', i18n: { rw: { name: 'Imbuga na sisitemu' }, fr: { name: 'Web et systèmes' }, sw: { name: 'Tovuti na mifumo' } } },
    { id: 902, name: 'Graphic design', kind: 'gallery', description: 'Logos, posters and branding for events, schools and companies.', i18n: { rw: { name: 'Ibishushanyo' }, fr: { name: 'Design graphique' }, sw: { name: 'Usanifu wa picha' } } },
  ],
};

// Attach the built-in translations (French, Kinyarwanda, Kiswahili)
base.profile.translations = settingsI18n;
for (const t of ['services', 'skills', 'designs', 'projects', 'journey', 'mentors']) {
  base[t] = base[t].map((row) => ({ ...row, i18n: rowI18n(t, row) }));
}
export const fallback = base;
