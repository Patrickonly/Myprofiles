// Translations of the starting content (French, Kinyarwanda, Kiswahili).
// English stays in the main tables. Used by the server to fill the database
// and by the website as a built-in copy. Everything can be edited later in Admin.
// Kinyarwanda and Kiswahili texts should be read by a native speaker before going live.

export const LANGS = ['en', 'rw', 'fr', 'sw'];

export const settingsI18n = {
  fr: {
    title: 'Développeur Full-Stack et spécialiste IT',
    headline: 'Je construis les systèmes sur lesquels les entreprises du Rwanda s’appuient, chaque jour.',
    tagline: 'Je conçois des applications web modernes, des systèmes de gestion et des infrastructures informatiques qui aident les organisations au Rwanda et au-delà à travailler plus vite et à grandir.',
    about: [
      'Je suis YUMVAGUSENGA Patrick, développeur full-stack et spécialiste IT passionné, expert dans la création d’applications web modernes et responsives et dans la gestion d’infrastructures informatiques complexes.',
      'Grâce à de solides bases en front-end comme en back-end, je développe des solutions à la fois attrayantes, fonctionnelles et efficaces. J’ai travaillé avec de nombreux frameworks et langages pour offrir des expériences fluides aux utilisateurs.',
      'Au-delà du développement web, je suis spécialisé dans l’administration de serveurs Windows et Linux, le développement de systèmes et la gestion de bases de données. Mon objectif : fournir des solutions informatiques complètes qui aident les entreprises à réussir dans le monde numérique.',
    ],
    company_role: 'PDG',
    company_blurb: 'En tant que PDG de Future Innovatech Ltd, je dirige une équipe qui fournit des logiciels, des systèmes d’information de gestion, du branding et du support informatique aux entreprises, écoles et institutions.',
    story_title: 'D’un projet d’école à une entreprise de logiciels',
    story_text: [
      'Mon parcours dans la technologie a commencé en 2024, pendant ma dernière année d’école. Ce qui était de la curiosité est vite devenu une passion : j’ai commencé à créer mes propres systèmes et logiciels, en apprenant à résoudre de vrais problèmes pour de vraies personnes.',
      'Je n’ai pas fait ce chemin seul. IZERE HIRWA Roger et NSHUTI Emmanuel m’ont guidé, ont partagé leurs connaissances et m’ont fait découvrir le métier. Grâce à leur soutien, l’élève qui écrivait ses premiers systèmes est devenu un développeur qui livre des logiciels utilisés chaque jour par des entreprises.',
      'Aujourd’hui, en tant que PDG de Future Innovatech Ltd, je garde le même état d’esprit : apprendre vite, construire avec soin et livrer une technologie qui aide vraiment.',
    ],
    location: 'Rwanda',
    seo_description: 'YUMVAGUSENGA Patrick, développeur full-stack, spécialiste IT et PDG de Future Innovatech Ltd au Rwanda. Applications web et mobiles, systèmes de gestion, bases de données, DevOps et design.',
  },
  rw: {
    title: 'Umuhanga mu gukora porogaramu za mudasobwa n’ikoranabuhanga',
    headline: 'Nubaka sisitemu ibigo byo mu Rwanda bikoresha buri munsi.',
    tagline: 'Nkora porogaramu za murandasi zigezweho, sisitemu z’ubucuruzi n’ibikorwa remezo by’ikoranabuhanga bifasha ibigo byo mu Rwanda no hanze yarwo gukora vuba no gutera imbere.',
    about: [
      'Nitwa YUMVAGUSENGA Patrick. Ndi umuhanga mu gukora porogaramu (full-stack) n’umuhanga mu ikoranabuhanga, nkunda gukora imbuga za murandasi zigezweho zikora neza kuri telefoni no kuri mudasobwa, no gucunga ibikorwa remezo by’ikoranabuhanga.',
      'Mfite ubumenyi bukomeye ku gice kigaragara (front-end) no ku gice cy’imbere (back-end), bityo nkora ibisubizo bisa neza kandi bikora neza. Nakoresheje indimi n’ibikoresho bitandukanye kugira ngo abakoresha bagire uburambe bwiza.',
      'Uretse imbuga za murandasi, mfite ubuhanga mu gucunga seriveri za Windows na Linux, gukora sisitemu no gucunga ububiko bw’amakuru. Intego yanjye ni ugutanga ibisubizo byuzuye by’ikoranabuhanga bifasha ibigo gutera imbere mu isi y’ikoranabuhanga.',
    ],
    company_role: 'Umuyobozi Mukuru',
    company_blurb: 'Nk’Umuyobozi Mukuru wa Future Innovatech Ltd, nyobora itsinda rikora porogaramu, sisitemu zo gucunga amakuru, ibirango n’ubufasha mu ikoranabuhanga ku bigo by’ubucuruzi, amashuri n’ibindi bigo.',
    story_title: 'Kuva ku mushinga w’ishuri kugeza ku kigo cy’ikoranabuhanga',
    story_text: [
      'Urugendo rwanjye mu ikoranabuhanga rwatangiye mu 2024, mu mwaka wanjye wa nyuma w’ishuri. Ibyari amatsiko byahise biba ishyaka: natangiye gukora sisitemu na porogaramu zanjye bwite, niga binyuze mu gukemura ibibazo nyabyo by’abantu nyabo.',
      'Uru rugendo sinarugenze njyenyine. IZERE HIRWA Roger na NSHUTI Emmanuel baranyoboye, bansangiza ubumenyi bwabo kandi banyinjiza muri uyu mwuga. Ubufasha bwabo bwatumye umunyeshuri wakoraga sisitemu ze za mbere aba umuhanga ukora porogaramu ibigo bikoresha buri munsi.',
      'Uyu munsi, nk’Umuyobozi Mukuru wa Future Innovatech Ltd, ngumana uwo mutima: kwiga vuba, kubaka nitonze, no gutanga ikoranabuhanga rifasha koko.',
    ],
    location: 'Rwanda',
    seo_description: 'YUMVAGUSENGA Patrick, umuhanga mu gukora porogaramu n’ikoranabuhanga, Umuyobozi Mukuru wa Future Innovatech Ltd mu Rwanda. Imbuga za murandasi, porogaramu za telefoni, sisitemu z’ubucuruzi n’ibishushanyo.',
  },
  sw: {
    title: 'Msanidi Programu wa Full-Stack na Mtaalamu wa TEHAMA',
    headline: 'Ninajenga mifumo ambayo biashara nchini Rwanda zinaitegemea kila siku.',
    tagline: 'Ninatengeneza programu za kisasa za mtandaoni, mifumo ya biashara na miundombinu ya TEHAMA inayosaidia taasisi nchini Rwanda na kwingineko kufanya kazi haraka na kukua.',
    about: [
      'Mimi ni YUMVAGUSENGA Patrick, msanidi programu wa full-stack na mtaalamu wa TEHAMA mwenye shauku, mwenye ujuzi wa kutengeneza programu za kisasa za mtandaoni zinazofanya kazi kwenye kila kifaa na kusimamia miundombinu tata ya TEHAMA.',
      'Nikiwa na msingi imara wa front-end na back-end, ninatengeneza suluhisho zinazopendeza na zinazofanya kazi kwa ufanisi. Nimefanya kazi na mifumo na lugha mbalimbali ili kuwapa watumiaji uzoefu mzuri.',
      'Mbali na uundaji wa tovuti, nina utaalamu katika usimamizi wa seva za Windows na Linux, uundaji wa mifumo na usimamizi wa hifadhidata. Lengo langu ni kutoa suluhisho kamili za TEHAMA zinazosaidia biashara kustawi katika ulimwengu wa kidijitali.',
    ],
    company_role: 'Mkurugenzi Mtendaji',
    company_blurb: 'Kama Mkurugenzi Mtendaji wa Future Innovatech Ltd, ninaongoza timu inayotoa programu, mifumo ya taarifa za usimamizi, chapa na msaada wa TEHAMA kwa biashara, shule na taasisi.',
    story_title: 'Kutoka mradi wa shule hadi kampuni ya programu',
    story_text: [
      'Safari yangu ya teknolojia ilianza mwaka 2024, katika mwaka wangu wa mwisho wa shule. Kilichoanza kama udadisi kiligeuka haraka kuwa shauku: nilianza kutengeneza mifumo na programu zangu mwenyewe, nikijifunza kwa kutatua matatizo halisi ya watu halisi.',
      'Sikutembea njia hii peke yangu. IZERE HIRWA Roger na NSHUTI Emmanuel waliniongoza, wakashiriki ujuzi wao na kunitambulisha kwenye taaluma hii. Msaada wao ulinikuza kutoka mwanafunzi anayeandika mifumo yake ya kwanza hadi msanidi anayetoa programu zinazotumiwa na biashara kila siku.',
      'Leo, kama Mkurugenzi Mtendaji wa Future Innovatech Ltd, ninaendelea na mtazamo uleule: kujifunza haraka, kujenga kwa uangalifu, na kutoa teknolojia inayosaidia kweli.',
    ],
    location: 'Rwanda',
    seo_description: 'YUMVAGUSENGA Patrick, msanidi programu wa full-stack, mtaalamu wa TEHAMA na Mkurugenzi Mtendaji wa Future Innovatech Ltd nchini Rwanda. Tovuti, programu za simu, mifumo ya biashara, hifadhidata na usanifu.',
  },
};

// Keyed by the English title (or name) so existing databases can be matched too
const s = (fr, rw, sw) => ({ fr, rw, sw });

export const servicesI18n = {
  'Software Development': s(
    { title: 'Développement logiciel', description: 'Des logiciels sur mesure adaptés à votre activité : applications web, applications de bureau et intégrations de systèmes.' },
    { title: 'Gukora porogaramu', description: 'Porogaramu zikorewe ibyo ikigo cyawe gikeneye: imbuga za murandasi, porogaramu za mudasobwa no guhuza sisitemu.' },
    { title: 'Uundaji wa programu', description: 'Programu zilizoundwa kulingana na mahitaji ya biashara yako, zikiwemo programu za mtandaoni, za kompyuta na uunganishaji wa mifumo.' }),
  'AI Development Services': s(
    { title: 'Développement en IA', description: 'Des systèmes intelligents avec apprentissage automatique, vision par ordinateur et traitement du langage naturel.' },
    { title: 'Ubwenge bw’ubukorano (AI)', description: 'Gukora sisitemu zifite ubwenge zikoresha kwiga kw’imashini, kumenya amashusho no gusobanukirwa indimi.' },
    { title: 'Huduma za Akili Bandia (AI)', description: 'Kujenga mifumo yenye akili kwa kutumia ujifunzaji wa mashine, utambuzi wa picha na uchakataji wa lugha asilia.' }),
  'Mobile Application': s(
    { title: 'Applications mobiles', description: 'Développement d’applications mobiles natives et multiplateformes pour iOS et Android.' },
    { title: 'Porogaramu za telefoni', description: 'Gukora porogaramu za telefoni zikora kuri iOS na Android.' },
    { title: 'Programu za simu', description: 'Uundaji wa programu za simu za iOS na Android, za asili na zinazofanya kazi kwenye mifumo yote.' }),
  'Website Development': s(
    { title: 'Création de sites web', description: 'Des sites responsives et optimisés pour le référencement, agréables sur tous les appareils.' },
    { title: 'Gukora imbuga za murandasi', description: 'Imbuga zikora neza ku bikoresho byose kandi zigaragara neza kuri Google.' },
    { title: 'Uundaji wa tovuti', description: 'Tovuti zinazofanya kazi kwenye kila kifaa na zilizoboreshwa kwa injini za utafutaji.' }),
  'System Management': s(
    { title: 'Gestion des systèmes', description: 'Une gestion complète des systèmes : exploitation, surveillance et maintenance de votre infrastructure informatique.' },
    { title: 'Gucunga sisitemu', description: 'Gucunga, gukurikirana no kwita ku bikorwa remezo by’ikoranabuhanga kugira ngo bikore neza.' },
    { title: 'Usimamizi wa mifumo', description: 'Usimamizi kamili wa mifumo: uendeshaji, ufuatiliaji na matengenezo ya miundombinu ya TEHAMA.' }),
  'Graphic Design': s(
    { title: 'Design graphique', description: 'Logos, identité visuelle, design UI/UX et supports marketing professionnels.' },
    { title: 'Ibishushanyo', description: 'Ibirango (logo), isura y’ikigo, igishushanyo cya porogaramu (UI/UX) n’ibikoresho byo kwamamaza.' },
    { title: 'Usanifu wa picha', description: 'Nembo, utambulisho wa chapa, usanifu wa UI/UX na vifaa vya masoko vya kitaalamu.' }),
  'Database Management': s(
    { title: 'Gestion de bases de données', description: 'Conception, optimisation et maintenance de bases de données (MySQL, PostgreSQL, MongoDB, SQLite) pour des données fiables et rapides.' },
    { title: 'Gucunga ububiko bw’amakuru', description: 'Gutegura, kunoza no kwita ku bubiko bw’amakuru (MySQL, PostgreSQL, MongoDB, SQLite) kugira ngo amakuru abe yizewe kandi yihuse.' },
    { title: 'Usimamizi wa hifadhidata', description: 'Kubuni, kuboresha na kutunza hifadhidata (MySQL, PostgreSQL, MongoDB, SQLite) ili data iwe salama na ya haraka.' }),
  'DevOps & CI/CD': s(
    { title: 'DevOps et CI/CD', description: 'Déploiements automatisés, orchestration des serveurs et supervision pour des mises en ligne fiables.' },
    { title: 'DevOps na CI/CD', description: 'Gushyira porogaramu kuri murandasi mu buryo bwikora, gucunga seriveri no kuzikurikirana kugira ngo zikore neza.' },
    { title: 'DevOps na CI/CD', description: 'Usambazaji wa kiotomatiki, uratibu wa seva na ufuatiliaji ili mifumo iwe ya kuaminika.' }),
  'API Development': s(
    { title: 'Développement d’API', description: 'Conception et intégration d’API REST, authentification et documentation pour des services sécurisés et évolutifs.' },
    { title: 'Gukora API', description: 'Gutegura no guhuza API za REST, kwemeza abakoresha no kwandika inyandiko zisobanura, kugira ngo serivisi zibe zizewe.' },
    { title: 'Uundaji wa API', description: 'Kubuni na kuunganisha API za REST, uthibitishaji na nyaraka kwa huduma salama zinazoweza kukua.' }),
  'IT Consulting & Support': s(
    { title: 'Conseil et support IT', description: 'Conseil technique, intégration de systèmes et assistance continue pour adopter les bonnes pratiques et rester en ligne.' },
    { title: 'Inama n’ubufasha mu ikoranabuhanga', description: 'Inama za tekiniki, guhuza sisitemu n’ubufasha buhoraho kugira ngo ikigo cyawe gikoreshe uburyo bwiza kandi gikomeze gukora.' },
    { title: 'Ushauri na msaada wa TEHAMA', description: 'Ushauri wa kiufundi, uunganishaji wa mifumo na msaada endelevu ili taasisi yako ifuate mbinu bora na iendelee kufanya kazi.' }),
};

export const skillCategoriesI18n = {
  'Frontend Development': s('Développement front-end', 'Igice kigaragara (Front-end)', 'Uundaji wa sehemu ya mbele (Front-end)'),
  'Backend Development': s('Développement back-end', 'Igice cy’imbere (Back-end)', 'Uundaji wa sehemu ya nyuma (Back-end)'),
  'Database & DevOps': s('Bases de données et DevOps', 'Ububiko bw’amakuru na DevOps', 'Hifadhidata na DevOps'),
  'IT Infrastructure': s('Infrastructure informatique', 'Ibikorwa remezo by’ikoranabuhanga', 'Miundombinu ya TEHAMA'),
  'Design & Management': s('Design et gestion', 'Ibishushanyo n’imicungire', 'Usanifu na usimamizi'),
};
export const skillNamesI18n = {
  'Responsive Design': s('Design responsive', 'Igishushanyo gihuza ibikoresho byose', 'Usanifu unaoendana na vifaa'),
  'Version Control': s('Gestion de versions', 'Gucunga verisiyo', 'Udhibiti wa matoleo'),
  'Linux Administration': s('Administration Linux', 'Gucunga Linux', 'Usimamizi wa Linux'),
  'System Integration': s('Intégration de systèmes', 'Guhuza sisitemu', 'Uunganishaji wa mifumo'),
  'Technical Support': s('Support technique', 'Ubufasha bwa tekiniki', 'Msaada wa kiufundi'),
  'Graphic Design': s('Design graphique', 'Ibishushanyo', 'Usanifu wa picha'),
  'UI/UX Design': s('Design UI/UX', 'Igishushanyo cya UI/UX', 'Usanifu wa UI/UX'),
  'AI/ML Basics': s('Bases de l’IA/ML', 'Ibanze bya AI/ML', 'Misingi ya AI/ML'),
  'Project Management': s('Gestion de projet', 'Gucunga imishinga', 'Usimamizi wa miradi'),
  'Technical Training': s('Formation technique', 'Amahugurwa ya tekiniki', 'Mafunzo ya kiufundi'),
};

export const designsI18n = {
  'White Party Event': s(
    { title: 'Soirée White Party', description: 'Affiche d’événement pour White Guest House' },
    { title: 'Ibirori bya White Party', description: 'Ipositeri yamamaza ibirori bya White Guest House' },
    { title: 'Tukio la White Party', description: 'Bango la tukio kwa White Guest House' }),
  'Hot Saturday Event': s(
    { title: 'Soirée Hot Saturday', description: 'Affiche d’événement pour Burrows Bar' },
    { title: 'Ibirori bya Hot Saturday', description: 'Ipositeri yamamaza ibirori bya Burrows Bar' },
    { title: 'Tukio la Hot Saturday', description: 'Bango la tukio kwa Burrows Bar' }),
  'Future InnovaTech': s(
    { title: 'Future InnovaTech', description: 'Identité visuelle et logo de l’entreprise' },
    { title: 'Future InnovaTech', description: 'Isura y’ikigo n’ikirango (logo)' },
    { title: 'Future InnovaTech', description: 'Utambulisho wa chapa na nembo ya kampuni' }),
  'Business Incubation': s(
    { title: 'Incubation d’entreprises', description: 'Affiche d’événement pour Tumba College' },
    { title: 'Iterambere ry’imishinga', description: 'Ipositeri y’igikorwa cya Tumba College' },
    { title: 'Uatamizi wa biashara', description: 'Bango la tukio kwa Tumba College' }),
  'Barista Course': s(
    { title: 'Formation barista', description: 'Affiche de promotion d’une formation' },
    { title: 'Amasomo ya Barista', description: 'Ipositeri yamamaza amahugurwa' },
    { title: 'Kozi ya Barista', description: 'Tangazo la kozi ya mafunzo' }),
  'Maisha Systems Logo': s(
    { title: 'Logo Maisha Systems', description: 'Création du logo de Maisha Systems' },
    { title: 'Ikirango cya Maisha Systems', description: 'Ikirango (logo) nakoreye Maisha Systems' },
    { title: 'Nembo ya Maisha Systems', description: 'Usanifu wa nembo ya Maisha Systems' }),
};

export const projectsI18n = {
  'MAISHA SYSTEM – Old Version': s(
    { title: 'MAISHA SYSTEM – Ancienne version', description: 'La première version du système de gestion MAISHA.' },
    { title: 'MAISHA SYSTEM – Verisiyo ya mbere', description: 'Verisiyo ya mbere ya sisitemu yo gucunga ubucuruzi ya MAISHA.' },
    { title: 'MAISHA SYSTEM – Toleo la zamani', description: 'Toleo la kwanza la mfumo wa usimamizi wa biashara wa MAISHA.' }),
  'MAISHA SYSTEM – Version Two': s(
    { title: 'MAISHA SYSTEM – Version 2', description: 'Deuxième version : plus interactive, avec deux thèmes et une interface améliorée.' },
    { title: 'MAISHA SYSTEM – Verisiyo ya kabiri', description: 'Verisiyo ya kabiri: ikoreshwa byoroshye, ifite amabara abiri n’isura nshya.' },
    { title: 'MAISHA SYSTEM – Toleo la pili', description: 'Toleo la pili: linalovutia zaidi, lenye mandhari mbili na kiolesura kilichoboreshwa.' }),
  'Smart Billing System': s(
    { title: 'Système de facturation intelligent', description: 'Système de facturation pour les factures et les paiements.' },
    { title: 'Sisitemu y’inyemezabuguzi', description: 'Sisitemu yo gukora inyemezabuguzi no kwakira ubwishyu.' },
    { title: 'Mfumo wa ankara', description: 'Mfumo wa kisasa wa ankara na malipo.' }),
  'Student Management MIS': s(
    { title: 'MIS de gestion des élèves', description: 'Système de gestion des élèves et de génération de rapports.' },
    { title: 'Sisitemu yo gucunga abanyeshuri', description: 'Sisitemu yo gucunga abanyeshuri no gukora raporo.' },
    { title: 'Mfumo wa usimamizi wa wanafunzi', description: 'Mfumo wa kusimamia wanafunzi na kutoa ripoti.' }),
  'Meeting Calendar System (MIS)': s(
    { title: 'Calendrier des réunions (MIS)', description: 'Gestion des réunions, intégrée au MIS de gestion des élèves.' },
    { title: 'Ingengabihe y’inama (MIS)', description: 'Gutegura no gucunga inama, bihujwe na sisitemu yo gucunga abanyeshuri.' },
    { title: 'Kalenda ya mikutano (MIS)', description: 'Usimamizi wa mikutano, umeunganishwa na mfumo wa wanafunzi.' }),
  'Maisha Company Menu': s(
    { title: 'Menu de Maisha Company', description: 'Menu de restauration de Maisha : voir les plats et les commandes.' },
    { title: 'Menu ya Maisha Company', description: 'Urutonde rw’amafunguro rwa Maisha: reba amafunguro n’ibyatumijwe.' },
    { title: 'Menyu ya Maisha Company', description: 'Menyu ya chakula ya Maisha: tazama vyakula na oda.' }),
};

export const journeyI18n = {
  'Started building systems and software': s(
    { year_label: '2024', title: 'Mes premiers systèmes et logiciels', description: 'Pendant ma dernière année d’école, j’ai créé mes premiers vrais systèmes et logiciels, et découvert comment la technologie résout des problèmes concrets.' },
    { year_label: '2024', title: 'Natangiye gukora sisitemu na porogaramu', description: 'Mu mwaka wa nyuma w’ishuri nakoze sisitemu na porogaramu zanjye za mbere, mbona uko ikoranabuhanga rikemura ibibazo bya buri munsi.' },
    { year_label: '2024', title: 'Nilianza kutengeneza mifumo na programu', description: 'Katika mwaka wangu wa mwisho wa shule nilitengeneza mifumo na programu zangu za kwanza, nikagundua jinsi teknolojia inavyotatua matatizo ya kila siku.' }),
  'Guided by mentors': s(
    { year_label: '2024', title: 'Guidé par des mentors', description: 'IZERE HIRWA Roger et NSHUTI Emmanuel m’ont aidé à progresser, m’ont conseillé et m’ont fait découvrir le développement logiciel professionnel.' },
    { year_label: '2024', title: 'Nayobowe n’abajyanama', description: 'IZERE HIRWA Roger na NSHUTI Emmanuel bamfashije kongera ubumenyi, bampa inama kandi banyinjiza mu mwuga wo gukora porogaramu.' },
    { year_label: '2024', title: 'Niliongozwa na washauri', description: 'IZERE HIRWA Roger na NSHUTI Emmanuel walinisaidia kukuza ujuzi wangu, wakanishauri na kunitambulisha kwenye uundaji wa programu wa kitaalamu.' }),
  'Building live systems': s(
    { year_label: 'Depuis', title: 'Des systèmes en production', description: 'Conception et lancement de systèmes utilisés chaque jour : le système MAISHA, un système de facturation, un MIS de gestion des élèves et plus encore.' },
    { year_label: 'Nyuma yaho', title: 'Gukora sisitemu zikoreshwa', description: 'Nakoze kandi ntangiza sisitemu zikoreshwa buri munsi: sisitemu ya MAISHA, iy’inyemezabuguzi, iyo gucunga abanyeshuri n’izindi.' },
    { year_label: 'Tangu hapo', title: 'Kujenga mifumo inayotumika', description: 'Nimebuni na kuzindua mifumo inayotumika kila siku: mfumo wa MAISHA, mfumo wa ankara, mfumo wa wanafunzi na mingineyo.' }),
  'CEO of Future Innovatech Ltd': s(
    { year_label: 'Aujourd’hui', title: 'PDG de Future Innovatech Ltd', description: 'À la tête de Future Innovatech Ltd : logiciels, systèmes d’information de gestion, sites web, branding et support informatique.' },
    { year_label: 'Uyu munsi', title: 'Umuyobozi Mukuru wa Future Innovatech Ltd', description: 'Nyobora Future Innovatech Ltd: porogaramu, sisitemu zo gucunga amakuru, imbuga za murandasi, ibirango n’ubufasha mu ikoranabuhanga.' },
    { year_label: 'Leo', title: 'Mkurugenzi Mtendaji wa Future Innovatech Ltd', description: 'Ninaongoza Future Innovatech Ltd: programu, mifumo ya taarifa za usimamizi, tovuti, chapa na msaada wa TEHAMA.' }),
};

export const mentorsI18n = {
  'IZERE HIRWA Roger': s(
    { role: 'Mentor', note: 'Il m’a aidé à développer mes compétences, a partagé son expérience et m’a fait découvrir le développement logiciel professionnel.' },
    { role: 'Umujyanama', note: 'Yamfashije kongera ubumenyi, ansangiza ubunararibonye bwe kandi anyinjiza mu mwuga wo gukora porogaramu.' },
    { role: 'Mshauri', note: 'Alinisaidia kukuza ujuzi wangu, akashiriki uzoefu wake na kunitambulisha kwenye uundaji wa programu wa kitaalamu.' }),
  'NSHUTI Emmanuel': s(
    { role: 'Mentor', note: 'Il m’a guidé et soutenu dès le début, et m’a appris à transformer des idées en systèmes qui fonctionnent.' },
    { role: 'Umujyanama', note: 'Yanyoboye kandi anshyigikira kuva mu ntangiriro, anyigisha guhindura ibitekerezo sisitemu zikora.' },
    { role: 'Mshauri', note: 'Aliniongoza na kuniunga mkono tangu mwanzo, akanifundisha kugeuza mawazo kuwa mifumo inayofanya kazi.' }),
};

/** Translations for one row, matched by its English title/name */
export function rowI18n(table, row) {
  if (table === 'skills') {
    const cat = skillCategoriesI18n[row.category];
    const nm = skillNamesI18n[row.name];
    if (!cat && !nm) return null;
    const out = {};
    for (const l of ['fr', 'rw', 'sw']) out[l] = { ...(cat ? { category: cat[l] } : {}), ...(nm ? { name: nm[l] } : {}) };
    return out;
  }
  const map = { services: servicesI18n, designs: designsI18n, projects: projectsI18n, journey: journeyI18n, mentors: mentorsI18n }[table];
  return map?.[table === 'mentors' ? row.name : row.title] || null;
}
