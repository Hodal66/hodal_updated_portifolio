// Copy for the redesigned public portfolio (home page, case studies, footer).
// Every language has the same shape; English is the fallback for any missing key.
// Edit the facts here (Now section, FAQ answers) as they change.

export const siteCopy = {
  en: {
    nav: { about: 'About', services: 'Services', work: 'Work', experience: 'Experience', contact: 'Contact', login: 'Client login', menu: 'Menu', close: 'Close menu', search: 'Search' },
    hero: {
      available: 'Available for new projects',
      role: 'Full-Stack Developer & UI/UX Engineer',
      lead: 'Crafting digital experiences',
      accent: 'that matter.',
      viewWork: 'View my work',
      getInTouch: 'Get in touch',
      stackNote: 'Shipping production systems end to end, from database schema to the last pixel of the interface.',
      stats: ['Years of experience', 'Projects completed', 'Technologies', 'Happy clients'],
      scroll: 'Scroll',
    },
    services: {
      label: 'What I do', meta: 'Services', title: 'Ideas into', accent: 'impact.',
      intro: 'One partner from first sketch to production. Engage me for the whole product, or for the part you need most.',
      items: [
        { title: 'Full-stack products', summary: 'Complete web platforms, from data model to deployed interface.', points: ['MVPs and production SaaS platforms', 'Dashboards, portals and admin tools', 'Real-time features with WebSockets'] },
        { title: 'Backend & APIs', summary: 'Services that stay fast, secure and maintainable as you grow.', points: ['REST and GraphQL API design', 'Spring Boot and Node.js services', 'Authentication, roles and integrations'] },
        { title: 'UI/UX design', summary: 'Interfaces researched, prototyped and built by the same hands.', points: ['User flows, wireframes and prototypes', 'Design systems and component libraries', 'Accessibility and usability reviews'] },
        { title: 'Cloud & DevOps', summary: 'Infrastructure that ships every commit with confidence.', points: ['Docker, Nginx and Linux servers', 'CI/CD pipelines and automated checks', 'Cloud hosting, monitoring and backups'] },
      ],
    },
    about: {
      label: 'About', title: 'Dependable under the hood.', accent: 'Effortless on the surface.',
      location: 'Location', email: 'Email', phone: 'Phone', education: 'Education', certifications: 'Certifications',
      inProgress: 'In progress', completed: 'Completed',
    },
    skills: {
      label: 'Skills', meta: 'Toolkit', title: 'A toolkit chosen for', accent: 'reliability.',
      intro: 'Tools I reach for daily and trust in production, across the interface, the API, the data and the pipeline that ships it.',
      groups: {
        frontend: { name: 'Frontend', note: 'Accessible, fast interfaces with typed state and design-system discipline.' },
        backend: { name: 'Backend', note: 'Secure, well-structured services and APIs built to scale with the product.' },
        data: { name: 'Database & Cloud', note: 'Relational and document data modelling, hosted on managed infrastructure.' },
        devops: { name: 'DevOps & Tools', note: 'Reproducible environments and automated pipelines from commit to deploy.' },
      },
    },
    work: {
      label: 'Selected work', title: 'Systems in', accent: 'production.',
      intro: 'Recent engagements, from enterprise platforms to the internal tools that run small businesses.',
      all: 'All', caseStudy: 'View case study', showAll: 'Show all projects', showLess: 'Show fewer', empty: 'No projects in this category yet.',
    },
    process: {
      label: 'How I work', meta: 'Process', title: 'Four steps,', accent: 'no surprises.',
      intro: "Every engagement follows the same rhythm, so you always know what's happening and what comes next.",
      steps: [
        { title: 'Understand', body: 'We map goals, users and constraints, and agree on what success looks like before anything is built.', out: 'Scope & estimate' },
        { title: 'Design', body: 'Flows, wireframes and a clickable prototype, validated with you and, ideally, real users.', out: 'Prototype' },
        { title: 'Build', body: 'Regular releases to a staging link, with clean code, tests and a demo you can click through.', out: 'Working software' },
        { title: 'Operate', body: 'Launch, monitoring and ongoing support, so the product keeps improving after go-live.', out: 'Support plan' },
      ],
    },
    experience: { label: 'Experience', title: "Where I've been", accent: 'building.' },
    shipped: {
      label: 'Recently shipped', live: 'Live from GitHub', meta: 'GitHub', title: 'Fresh from the', accent: 'repo.',
      noDescription: 'No description yet.', loading: 'Loading repositories…', error: "GitHub didn't answer right now. Browse everything on my profile.", updated: 'Updated',
      intro: "Pulled live from GitHub. What I've been pushing lately.", publicRepos: 'Public repos', followers: 'Followers', inLastYear: 'Contributions in the last year', dayStreak: 'Day streak', busiestDay: 'Busiest day', noContributions: 'No contributions on {date}', contributionsOn: '{n} contributions on {date}', less: 'Less', more: 'More',
    },
    now: {
      label: 'Now', meta: 'Updated', title: "What I'm focused on", accent: 'right now.',
      items: [
        { label: 'Building', title: 'A client workspace for this site', body: 'Projects, messages, meetings and files for HodalTech clients, behind the client login.' },
        { label: 'Running', title: 'HodalTech and ZebraCode', body: 'Client websites, apps and software from Kigali, with the ZebraCode team.' },
        { label: 'Looking for', title: 'New product partnerships', body: 'Startups, NGOs and businesses that need a full-stack partner, remote or in Kigali.' },
      ],
    },
    faq: {
      label: 'FAQ', meta: 'Good to know', title: 'Questions,', accent: 'answered.',
      items: [
        { q: 'Are you available for new projects?', a: 'Yes. I take on a limited number of engagements at a time so each one gets real attention. Send a short note about your project and I will tell you when I can start.' },
        { q: 'Do you work remotely?', a: 'Yes. I work on Kigali time (CAT, GMT+2), which overlaps well with Europe and part of the US day. In-person work is welcome in Kigali.' },
        { q: 'What kinds of projects do you take on?', a: 'Web platforms and SaaS products, dashboards and portals, APIs and backend services, and UI/UX design for existing products, from a fixed-scope MVP to a long-term retainer.' },
        { q: 'What is the best way to reach you?', a: 'Use the form below or email me directly with a few lines about the project and your timeline. For something urgent, call or WhatsApp the number on this page.' },
      ],
    },
    contact: {
      label: 'Contact', meta: "Let's talk", title: 'Have a project in mind?', accent: "Let's build it.",
      inKigali: 'in Kigali',
      reply: {
        working: "I'm at my desk, so expect a reply within a few hours.",
        evening: "It's evening here, so I'll reply tomorrow morning.",
        early: "It's early here, so I'll reply later this morning.",
        weekend: "It's the weekend here, so I'll reply on Monday.",
      },
      channels: { email: 'Email', phone: 'Phone', github: 'GitHub', linkedin: 'LinkedIn' },
      copy: 'Copy', copied: 'Copied',
      form: {
        name: 'Full name', namePh: 'Jane Uwase', email: 'Email', emailPh: 'jane@company.com', message: 'Message',
        messagePh: 'A few lines about your project, timeline and budget…', send: 'Send message', sending: 'Sending…',
        sentTitle: 'Message received.', sentBody: "Thanks for reaching out. I'll get back to you soon.", another: 'Send another message',
        error: 'Something went wrong. Please try again, or email me directly.',
        required: 'Required', invalidEmail: 'Enter a valid email address', tooShort: 'At least 10 characters, please',
      },
    },
    footer: { rights: 'Designed and built in Kigali.', top: 'Back to top' },
    palette: {
      placeholder: 'Type a command or search…', sections: 'Go to', actions: 'Actions', theme: 'Toggle light / dark theme',
      copyEmail: 'Copy email address', github: 'Open GitHub', login: 'Client login', language: 'Language', empty: 'No results.', hint: 'to open',
    },
    project: {
      back: 'All projects', overview: 'Overview', challenge: 'The challenge', solution: 'The solution', features: 'Key features',
      architecture: 'Architecture', stack: 'Tech stack', lessons: 'Lessons learned', results: 'Results', links: 'Links',
      role: 'Role', duration: 'Duration', team: 'Team', year: 'Year', prev: 'Previous', next: 'Next',
      notFound: 'Project not found', notFoundBody: "The project you're looking for doesn't exist or has moved.", home: 'Back to home', loading: 'Loading project…',
      cta: 'Want something like this?', ctaBody: "Tell me about your project and I'll reply within a working day.", ctaButton: 'Start a conversation',
    },
    status: { Production: 'Production', Development: 'In development', 'Academic Project': 'Academic', Completed: 'Completed' },
  },

  fr: {
    nav: { about: 'À propos', services: 'Services', work: 'Projets', experience: 'Expérience', contact: 'Contact', login: 'Espace client', menu: 'Menu', close: 'Fermer le menu', search: 'Rechercher' },
    hero: {
      available: 'Disponible pour de nouveaux projets',
      role: 'Développeur Full-Stack & Ingénieur UI/UX',
      lead: 'Créer des expériences numériques',
      accent: 'qui comptent.',
      viewWork: 'Voir mes projets',
      getInTouch: 'Me contacter',
      stackNote: "Des systèmes en production livrés de bout en bout, du schéma de base de données au dernier pixel de l'interface.",
      stats: ["Années d'expérience", 'Projets réalisés', 'Technologies', 'Clients satisfaits'],
      scroll: 'Défiler',
    },
    services: {
      label: 'Ce que je fais', meta: 'Services', title: "Des idées à", accent: "l'impact.",
      intro: "Un seul partenaire, de la première esquisse à la production. Confiez-moi tout le produit, ou la partie dont vous avez le plus besoin.",
      items: [
        { title: 'Produits full-stack', summary: "Des plateformes web complètes, du modèle de données à l'interface en ligne.", points: ['MVP et plateformes SaaS en production', "Tableaux de bord, portails et outils d'administration", 'Fonctionnalités temps réel avec WebSockets'] },
        { title: 'Backend & API', summary: 'Des services rapides, sûrs et maintenables à mesure que vous grandissez.', points: ['Conception d’API REST et GraphQL', 'Services Spring Boot et Node.js', 'Authentification, rôles et intégrations'] },
        { title: 'Design UI/UX', summary: 'Des interfaces étudiées, prototypées et développées par la même personne.', points: ['Parcours utilisateurs, maquettes et prototypes', 'Design systems et bibliothèques de composants', "Revues d'accessibilité et d'ergonomie"] },
        { title: 'Cloud & DevOps', summary: 'Une infrastructure qui livre chaque commit en confiance.', points: ['Docker, Nginx et serveurs Linux', 'Pipelines CI/CD et contrôles automatisés', 'Hébergement cloud, supervision et sauvegardes'] },
      ],
    },
    about: {
      label: 'À propos', title: 'Fiable sous le capot.', accent: 'Simple en surface.',
      location: 'Lieu', email: 'E-mail', phone: 'Téléphone', education: 'Formation', certifications: 'Certifications',
      inProgress: 'En cours', completed: 'Terminé',
    },
    skills: {
      label: 'Compétences', meta: 'Outils', title: 'Des outils choisis pour leur', accent: 'fiabilité.',
      intro: "Les outils que j'utilise chaque jour et en qui j'ai confiance en production : interface, API, données et déploiement.",
      groups: {
        frontend: { name: 'Frontend', note: 'Des interfaces rapides et accessibles, avec un état typé et un design system rigoureux.' },
        backend: { name: 'Backend', note: 'Des services et API sûrs et bien structurés, prêts à grandir avec le produit.' },
        data: { name: 'Bases de données & Cloud', note: 'Modélisation relationnelle et documentaire, sur une infrastructure gérée.' },
        devops: { name: 'DevOps & Outils', note: 'Environnements reproductibles et pipelines automatisés du commit au déploiement.' },
      },
    },
    work: {
      label: 'Projets choisis', title: 'Des systèmes en', accent: 'production.',
      intro: "Des missions récentes, des plateformes d'entreprise aux outils internes des petites entreprises.",
      all: 'Tous', caseStudy: "Voir l'étude de cas", showAll: 'Voir tous les projets', showLess: 'Voir moins', empty: 'Aucun projet dans cette catégorie.',
    },
    process: {
      label: 'Ma méthode', meta: 'Processus', title: 'Quatre étapes,', accent: 'sans surprise.',
      intro: 'Chaque mission suit le même rythme : vous savez toujours où on en est et ce qui vient ensuite.',
      steps: [
        { title: 'Comprendre', body: 'Nous définissons objectifs, utilisateurs et contraintes, et ce que réussir veut dire, avant de construire.', out: 'Périmètre & devis' },
        { title: 'Concevoir', body: 'Parcours, maquettes et prototype cliquable, validés avec vous et, si possible, de vrais utilisateurs.', out: 'Prototype' },
        { title: 'Construire', body: 'Des livraisons régulières sur un lien de test, avec un code propre, des tests et une démo.', out: 'Logiciel fonctionnel' },
        { title: 'Exploiter', body: 'Mise en ligne, supervision et support continu, pour que le produit progresse après le lancement.', out: 'Plan de support' },
      ],
    },
    experience: { label: 'Expérience', title: "Là où j'ai", accent: 'construit.' },
    shipped: {
      label: 'Récemment publié', live: 'En direct de GitHub', meta: 'GitHub', title: 'Tout frais du', accent: 'dépôt.',
      noDescription: 'Pas encore de description.', loading: 'Chargement des dépôts…', error: "GitHub ne répond pas pour l'instant. Tout est visible sur mon profil.", updated: 'Mis à jour',
      intro: 'En direct de GitHub. Ce que je publie ces derniers temps.', publicRepos: 'Dépôts publics', followers: 'Abonnés', inLastYear: 'Contributions sur un an', dayStreak: 'Jours de suite', busiestDay: 'Jour record', noContributions: 'Aucune contribution le {date}', contributionsOn: '{n} contributions le {date}', less: 'Moins', more: 'Plus',
    },
    now: {
      label: 'En ce moment', meta: 'Mis à jour', title: 'Ce sur quoi je travaille', accent: 'en ce moment.',
      items: [
        { label: 'Je construis', title: 'Un espace client pour ce site', body: "Projets, messages, réunions et fichiers pour les clients HodalTech, derrière l'espace client." },
        { label: 'Je dirige', title: 'HodalTech et ZebraCode', body: "Sites, applications et logiciels pour nos clients, depuis Kigali, avec l'équipe ZebraCode." },
        { label: 'Je cherche', title: 'De nouveaux partenariats produit', body: "Start-ups, ONG et entreprises qui ont besoin d'un partenaire full-stack, à distance ou à Kigali." },
      ],
    },
    faq: {
      label: 'FAQ', meta: 'Bon à savoir', title: 'Vos questions,', accent: 'mes réponses.',
      items: [
        { q: 'Êtes-vous disponible pour de nouveaux projets ?', a: "Oui. Je prends un nombre limité de missions à la fois pour que chacune reçoive toute mon attention. Décrivez votre projet en quelques lignes et je vous dirai quand je peux commencer." },
        { q: 'Travaillez-vous à distance ?', a: "Oui. Je travaille à l'heure de Kigali (CAT, GMT+2), qui recoupe bien l'Europe et une partie de la journée américaine. Le présentiel est possible à Kigali." },
        { q: 'Quels types de projets acceptez-vous ?', a: "Plateformes web et SaaS, tableaux de bord et portails, API et services backend, et design UI/UX de produits existants, du MVP au forfait jusqu'à l'accompagnement long terme." },
        { q: 'Quel est le meilleur moyen de vous joindre ?', a: "Le formulaire ci-dessous ou un e-mail direct avec quelques lignes sur le projet et vos délais. En cas d'urgence, appelez ou écrivez sur WhatsApp au numéro de cette page." },
      ],
    },
    contact: {
      label: 'Contact', meta: 'Parlons-en', title: 'Un projet en tête ?', accent: 'Construisons-le.',
      inKigali: 'à Kigali',
      reply: {
        working: 'Je suis à mon bureau : réponse dans quelques heures.',
        evening: "C'est le soir ici : je répondrai demain matin.",
        early: "Il est tôt ici : je répondrai plus tard dans la matinée.",
        weekend: "C'est le week-end ici : je répondrai lundi.",
      },
      channels: { email: 'E-mail', phone: 'Téléphone', github: 'GitHub', linkedin: 'LinkedIn' },
      copy: 'Copier', copied: 'Copié',
      form: {
        name: 'Nom complet', namePh: 'Jeanne Uwase', email: 'E-mail', emailPh: 'jeanne@entreprise.com', message: 'Message',
        messagePh: 'Quelques lignes sur votre projet, vos délais et votre budget…', send: 'Envoyer le message', sending: 'Envoi…',
        sentTitle: 'Message reçu.', sentBody: 'Merci pour votre message. Je vous réponds très vite.', another: 'Envoyer un autre message',
        error: "Une erreur s'est produite. Réessayez, ou écrivez-moi directement.",
        required: 'Obligatoire', invalidEmail: 'Entrez une adresse e-mail valide', tooShort: 'Au moins 10 caractères, s’il vous plaît',
      },
    },
    footer: { rights: 'Conçu et développé à Kigali.', top: 'Haut de page' },
    palette: {
      placeholder: 'Tapez une commande ou cherchez…', sections: 'Aller à', actions: 'Actions', theme: 'Basculer thème clair / sombre',
      copyEmail: "Copier l'adresse e-mail", github: 'Ouvrir GitHub', login: 'Espace client', language: 'Langue', empty: 'Aucun résultat.', hint: 'pour ouvrir',
    },
    project: {
      back: 'Tous les projets', overview: 'Aperçu', challenge: 'Le défi', solution: 'La solution', features: 'Fonctionnalités clés',
      architecture: 'Architecture', stack: 'Technologies', lessons: 'Leçons apprises', results: 'Résultats', links: 'Liens',
      role: 'Rôle', duration: 'Durée', team: 'Équipe', year: 'Année', prev: 'Précédent', next: 'Suivant',
      notFound: 'Projet introuvable', notFoundBody: "Le projet que vous cherchez n'existe pas ou a été déplacé.", home: "Retour à l'accueil", loading: 'Chargement du projet…',
      cta: 'Vous voulez quelque chose de similaire ?', ctaBody: 'Parlez-moi de votre projet, je réponds sous un jour ouvré.', ctaButton: 'Lancer la conversation',
    },
    status: { Production: 'En production', Development: 'En développement', 'Academic Project': 'Académique', Completed: 'Terminé' },
  },

  sw: {
    nav: { about: 'Kunihusu', services: 'Huduma', work: 'Kazi', experience: 'Uzoefu', contact: 'Mawasiliano', login: 'Ingia (wateja)', menu: 'Menyu', close: 'Funga menyu', search: 'Tafuta' },
    hero: {
      available: 'Ninapatikana kwa miradi mipya',
      role: 'Msanidi wa Full-Stack na Mhandisi wa UI/UX',
      lead: 'Kuunda uzoefu wa kidijitali',
      accent: 'wenye maana.',
      viewWork: 'Tazama kazi zangu',
      getInTouch: 'Wasiliana nami',
      stackNote: 'Ninatengeneza mifumo kamili ya uzalishaji, kutoka muundo wa hifadhidata hadi pikseli ya mwisho ya kiolesura.',
      stats: ['Miaka ya uzoefu', 'Miradi iliyokamilika', 'Teknolojia', 'Wateja walioridhika'],
      scroll: 'Shuka',
    },
    services: {
      label: 'Ninachofanya', meta: 'Huduma', title: 'Mawazo kuwa', accent: 'matokeo.',
      intro: 'Mshirika mmoja kutoka mchoro wa kwanza hadi uzalishaji. Nipe bidhaa nzima, au sehemu unayoihitaji zaidi.',
      items: [
        { title: 'Bidhaa za full-stack', summary: 'Majukwaa kamili ya wavuti, kutoka muundo wa data hadi kiolesura kilicho hewani.', points: ['MVP na majukwaa ya SaaS', 'Dashibodi, lango na zana za utawala', 'Vipengele vya wakati halisi kwa WebSockets'] },
        { title: 'Backend na API', summary: 'Huduma zinazobaki haraka, salama na rahisi kutunza unapokua.', points: ['Ubunifu wa API za REST na GraphQL', 'Huduma za Spring Boot na Node.js', 'Uthibitishaji, majukumu na miunganisho'] },
        { title: 'Ubunifu wa UI/UX', summary: 'Violesura vilivyofanyiwa utafiti, mfano na kujengwa na mtu mmoja.', points: ['Mitiririko ya watumiaji, michoro na mifano', 'Mifumo ya muundo na maktaba za vijenzi', 'Ukaguzi wa ufikivu na utumiaji'] },
        { title: 'Wingu na DevOps', summary: 'Miundombinu inayotoa kila commit kwa uhakika.', points: ['Docker, Nginx na seva za Linux', 'Mifumo ya CI/CD na ukaguzi wa kiotomatiki', 'Uhifadhi wa wingu, ufuatiliaji na nakala rudufu'] },
      ],
    },
    about: {
      label: 'Kunihusu', title: 'Imara ndani.', accent: 'Rahisi kwa nje.',
      location: 'Mahali', email: 'Barua pepe', phone: 'Simu', education: 'Elimu', certifications: 'Vyeti',
      inProgress: 'Inaendelea', completed: 'Imekamilika',
    },
    skills: {
      label: 'Ujuzi', meta: 'Zana', title: 'Zana zilizochaguliwa kwa', accent: 'uaminifu.',
      intro: 'Zana ninazotumia kila siku na kuziamini katika uzalishaji: kiolesura, API, data na usambazaji.',
      groups: {
        frontend: { name: 'Frontend', note: 'Violesura vya haraka na vinavyofikika, vyenye nidhamu ya mfumo wa muundo.' },
        backend: { name: 'Backend', note: 'Huduma na API salama zilizopangwa vizuri, tayari kukua na bidhaa.' },
        data: { name: 'Hifadhidata na Wingu', note: 'Uundaji wa data ya uhusiano na nyaraka, kwenye miundombinu inayosimamiwa.' },
        devops: { name: 'DevOps na Zana', note: 'Mazingira yanayorudiwa na mifumo ya kiotomatiki kutoka commit hadi usambazaji.' },
      },
    },
    work: {
      label: 'Kazi teule', title: 'Mifumo iliyo', accent: 'hewani.',
      intro: 'Kazi za hivi karibuni, kutoka majukwaa ya makampuni hadi zana za ndani za biashara ndogo.',
      all: 'Zote', caseStudy: 'Tazama uchambuzi', showAll: 'Onyesha miradi yote', showLess: 'Onyesha michache', empty: 'Hakuna miradi katika kundi hili bado.',
    },
    process: {
      label: 'Jinsi ninavyofanya kazi', meta: 'Mchakato', title: 'Hatua nne,', accent: 'bila mshangao.',
      intro: 'Kila kazi hufuata mdundo mmoja, hivyo unajua kila wakati kinachoendelea na kinachofuata.',
      steps: [
        { title: 'Kuelewa', body: 'Tunaweka malengo, watumiaji na vikwazo, na kukubaliana mafanikio ni nini kabla ya kujenga.', out: 'Upeo na makadirio' },
        { title: 'Kubuni', body: 'Mitiririko, michoro na mfano unaobofyeka, unaothibitishwa nawe na watumiaji halisi.', out: 'Mfano' },
        { title: 'Kujenga', body: 'Matoleo ya mara kwa mara kwenye kiungo cha majaribio, yenye msimbo safi, majaribio na onyesho.', out: 'Programu inayofanya kazi' },
        { title: 'Kuendesha', body: 'Uzinduzi, ufuatiliaji na msaada endelevu, ili bidhaa iendelee kuboreka baada ya kuzinduliwa.', out: 'Mpango wa msaada' },
      ],
    },
    experience: { label: 'Uzoefu', title: 'Nilipokuwa', accent: 'nikijenga.' },
    shipped: {
      label: 'Iliyotolewa karibuni', live: 'Moja kwa moja kutoka GitHub', meta: 'GitHub', title: 'Mpya kutoka', accent: 'hazina.',
      noDescription: 'Hakuna maelezo bado.', loading: 'Inapakia hazina…', error: 'GitHub haijajibu sasa hivi. Tazama kila kitu kwenye wasifu wangu.', updated: 'Imesasishwa',
      intro: 'Moja kwa moja kutoka GitHub. Ninachosukuma hivi karibuni.', publicRepos: 'Hazina za umma', followers: 'Wafuasi', inLastYear: 'Michango mwaka uliopita', dayStreak: 'Siku mfululizo', busiestDay: 'Siku yenye shughuli nyingi', noContributions: 'Hakuna michango tarehe {date}', contributionsOn: 'Michango {n} tarehe {date}', less: 'Kidogo', more: 'Zaidi',
    },
    now: {
      label: 'Sasa', meta: 'Imesasishwa', title: 'Ninachoshughulikia', accent: 'sasa hivi.',
      items: [
        { label: 'Ninajenga', title: 'Eneo la wateja la tovuti hii', body: 'Miradi, ujumbe, mikutano na faili kwa wateja wa HodalTech, nyuma ya kuingia kwa wateja.' },
        { label: 'Ninaendesha', title: 'HodalTech na ZebraCode', body: 'Tovuti, programu na mifumo kwa wateja kutoka Kigali, pamoja na timu ya ZebraCode.' },
        { label: 'Ninatafuta', title: 'Ushirikiano mpya wa bidhaa', body: 'Kampuni changa, NGO na biashara zinazohitaji mshirika wa full-stack, kwa mbali au Kigali.' },
      ],
    },
    faq: {
      label: 'Maswali', meta: 'Vizuri kujua', title: 'Maswali,', accent: 'yamejibiwa.',
      items: [
        { q: 'Je, unapatikana kwa miradi mipya?', a: 'Ndiyo. Ninachukua kazi chache kwa wakati mmoja ili kila moja ipate umakini kamili. Nitumie maelezo mafupi ya mradi na nitakuambia lini naweza kuanza.' },
        { q: 'Je, unafanya kazi kwa mbali?', a: 'Ndiyo. Ninafanya kazi kwa saa za Kigali (CAT, GMT+2), zinazoendana vizuri na Ulaya na sehemu ya siku ya Marekani. Kazi ya ana kwa ana inawezekana Kigali.' },
        { q: 'Unachukua miradi ya aina gani?', a: 'Majukwaa ya wavuti na SaaS, dashibodi na lango, API na huduma za backend, na ubunifu wa UI/UX kwa bidhaa zilizopo, kutoka MVP hadi ushirikiano wa muda mrefu.' },
        { q: 'Njia bora ya kuwasiliana nawe ni ipi?', a: 'Tumia fomu hapa chini au nitumie barua pepe yenye maelezo mafupi ya mradi na muda wako. Kwa jambo la haraka, piga simu au WhatsApp kwa namba iliyo kwenye ukurasa huu.' },
      ],
    },
    contact: {
      label: 'Mawasiliano', meta: 'Tuzungumze', title: 'Una mradi akilini?', accent: 'Tuujenge.',
      inKigali: 'Kigali',
      reply: {
        working: 'Niko kazini, hivyo tarajia jibu ndani ya masaa machache.',
        evening: 'Ni jioni hapa, nitajibu kesho asubuhi.',
        early: 'Ni mapema hapa, nitajibu baadaye asubuhi hii.',
        weekend: 'Ni wikendi hapa, nitajibu Jumatatu.',
      },
      channels: { email: 'Barua pepe', phone: 'Simu', github: 'GitHub', linkedin: 'LinkedIn' },
      copy: 'Nakili', copied: 'Imenakiliwa',
      form: {
        name: 'Jina kamili', namePh: 'Jane Uwase', email: 'Barua pepe', emailPh: 'jane@kampuni.com', message: 'Ujumbe',
        messagePh: 'Maelezo mafupi kuhusu mradi wako, muda na bajeti…', send: 'Tuma ujumbe', sending: 'Inatuma…',
        sentTitle: 'Ujumbe umepokelewa.', sentBody: 'Asante kwa kuwasiliana. Nitakujibu hivi karibuni.', another: 'Tuma ujumbe mwingine',
        error: 'Kuna hitilafu. Jaribu tena, au nitumie barua pepe moja kwa moja.',
        required: 'Inahitajika', invalidEmail: 'Weka barua pepe sahihi', tooShort: 'Angalau herufi 10, tafadhali',
      },
    },
    footer: { rights: 'Imebuniwa na kujengwa Kigali.', top: 'Rudi juu' },
    palette: {
      placeholder: 'Andika amri au tafuta…', sections: 'Nenda', actions: 'Vitendo', theme: 'Badilisha mandhari angavu / giza',
      copyEmail: 'Nakili barua pepe', github: 'Fungua GitHub', login: 'Ingia (wateja)', language: 'Lugha', empty: 'Hakuna matokeo.', hint: 'kufungua',
    },
    project: {
      back: 'Miradi yote', overview: 'Muhtasari', challenge: 'Changamoto', solution: 'Suluhisho', features: 'Vipengele muhimu',
      architecture: 'Usanifu', stack: 'Teknolojia', lessons: 'Mafunzo', results: 'Matokeo', links: 'Viungo',
      role: 'Jukumu', duration: 'Muda', team: 'Timu', year: 'Mwaka', prev: 'Uliopita', next: 'Unaofuata',
      notFound: 'Mradi haukupatikana', notFoundBody: 'Mradi unaoutafuta haupo au umehamishwa.', home: 'Rudi mwanzo', loading: 'Inapakia mradi…',
      cta: 'Unataka kitu kama hiki?', ctaBody: 'Niambie kuhusu mradi wako na nitajibu ndani ya siku moja ya kazi.', ctaButton: 'Anza mazungumzo',
    },
    status: { Production: 'Hewani', Development: 'Inaendelezwa', 'Academic Project': 'Kitaaluma', Completed: 'Imekamilika' },
  },

  rw: {
    nav: { about: 'Ibyanjye', services: 'Serivisi', work: 'Imishinga', experience: 'Uburambe', contact: 'Twandikire', login: 'Kwinjira (abakiriya)', menu: 'Menu', close: 'Funga menu', search: 'Shakisha' },
    hero: {
      available: 'Niteguye imishinga mishya',
      role: 'Umuhanga wa Full-Stack n’Umuhanga wa UI/UX',
      lead: 'Nkora ibikorwa by’ikoranabuhanga',
      accent: 'bifite akamaro.',
      viewWork: 'Reba imishinga yanjye',
      getInTouch: 'Twandikire',
      stackNote: 'Nkora sisitemu zikoreshwa koko kuva ku miterere ya database kugeza ku kantu ka nyuma k’ishusho.',
      stats: ['Imyaka y’uburambe', 'Imishinga yarangiye', 'Ikoranabuhanga', 'Abakiriya banyuzwe'],
      scroll: 'Manuka',
    },
    services: {
      label: 'Ibyo nkora', meta: 'Serivisi', title: 'Ibitekerezo bihinduka', accent: 'umusaruro.',
      intro: 'Umufatanyabikorwa umwe kuva ku gishushanyo cya mbere kugeza igihe ibicuruzwa bikoreshwa. Mpa umushinga wose, cyangwa igice ukeneye cyane.',
      items: [
        { title: 'Ibicuruzwa bya full-stack', summary: 'Imbuga zuzuye, kuva ku miterere y’amakuru kugeza ku ishusho iri kuri internet.', points: ['MVP n’imbuga za SaaS', 'Dashboards, portals n’ibikoresho by’ubuyobozi', 'Ibikorwa bihita bigaragara (WebSockets)'] },
        { title: 'Backend na API', summary: 'Serivisi zihuta, zizewe kandi zoroshye kwitaho uko ukura.', points: ['Gushushanya API za REST na GraphQL', 'Serivisi za Spring Boot na Node.js', 'Kwinjira, inshingano n’ihuzwa rya sisitemu'] },
        { title: 'Igishushanyo cya UI/UX', summary: 'Amashusho yakorewe ubushakashatsi, akagerageza kandi akubakwa n’umuntu umwe.', points: ['Inzira z’abakoresha, ibishushanyo n’icyitegererezo', 'Design systems n’amasomero y’ibice', 'Isuzuma ry’uburyo byoroshye gukoresha'] },
        { title: 'Cloud na DevOps', summary: 'Ibikorwa remezo bisohora buri commit mu buryo bwizewe.', points: ['Docker, Nginx na seriveri za Linux', 'CI/CD n’igenzura ryikora', 'Kubika kuri cloud, gukurikirana na backups'] },
      ],
    },
    about: {
      label: 'Ibyanjye', title: 'Bikomeye imbere.', accent: 'Byoroshye inyuma.',
      location: 'Aho ndi', email: 'Imeri', phone: 'Telefoni', education: 'Amashuri', certifications: 'Impamyabushobozi',
      inProgress: 'Biracyakomeza', completed: 'Byarangiye',
    },
    skills: {
      label: 'Ubumenyi', meta: 'Ibikoresho', title: 'Ibikoresho byatoranyijwe kubera', accent: 'kwizerwa.',
      intro: 'Ibikoresho nkoresha buri munsi kandi nizera mu bikorwa nyabyo: ishusho, API, amakuru n’uburyo bwo gusohora.',
      groups: {
        frontend: { name: 'Frontend', note: 'Amashusho yihuta kandi yoroshye gukoresha, afite gahunda ihamye.' },
        backend: { name: 'Backend', note: 'Serivisi na API zizewe kandi ziteguye gukura hamwe n’igicuruzwa.' },
        data: { name: 'Database na Cloud', note: 'Gutunganya amakuru ku bikorwa remezo bicungwa neza.' },
        devops: { name: 'DevOps n’ibikoresho', note: 'Uburyo bwikora kuva kuri commit kugeza igihe bisohotse.' },
      },
    },
    work: {
      label: 'Imishinga yatoranyijwe', title: 'Sisitemu zikoreshwa', accent: 'koko.',
      intro: 'Imishinga ya vuba, kuva ku mbuga z’ibigo binini kugeza ku bikoresho by’imbere by’ubucuruzi buto.',
      all: 'Yose', caseStudy: 'Reba umushinga', showAll: 'Erekana imishinga yose', showLess: 'Erekana mike', empty: 'Nta mushinga uri muri iki cyiciro.',
    },
    process: {
      label: 'Uko nkora', meta: 'Inzira', title: 'Intambwe enye,', accent: 'nta gutungurana.',
      intro: 'Buri mushinga ukurikiza injyana imwe, ku buryo uhora uzi ibiri gukorwa n’ibikurikiraho.',
      steps: [
        { title: 'Gusobanukirwa', body: 'Tureba intego, abakoresha n’imbogamizi, tukemeranya intsinzi icyo ari cyo mbere yo kubaka.', out: 'Ingano n’igiciro' },
        { title: 'Gushushanya', body: 'Inzira, ibishushanyo n’icyitegererezo gikanda, byemezwa nawe n’abakoresha nyabo.', out: 'Icyitegererezo' },
        { title: 'Kubaka', body: 'Gusohora kenshi ku murongo w’igerageza, code isukuye, ibizamini n’imurika.', out: 'Porogaramu ikora' },
        { title: 'Gukurikirana', body: 'Gutangiza, gukurikirana no gufasha, kugira ngo igicuruzwa gikomeze gutera imbere.', out: 'Gahunda yo gufasha' },
      ],
    },
    experience: { label: 'Uburambe', title: 'Aho nubatse', accent: 'ibintu.' },
    shipped: {
      label: 'Ibyasohotse vuba', live: 'Biturutse kuri GitHub', meta: 'GitHub', title: 'Bishya muri', accent: 'repo.',
      noDescription: 'Nta bisobanuro biraboneka.', loading: 'Birimo gufungura…', error: 'GitHub ntisubiza ubu. Reba byose kuri profile yanjye.', updated: 'Byavuguruwe',
      intro: 'Biturutse kuri GitHub. Ibyo maze iminsi nshyiraho.', publicRepos: 'Repo rusange', followers: 'Abankurikira', inLastYear: 'Imisanzu mu mwaka ushize', dayStreak: 'Iminsi ikurikiranye', busiestDay: 'Umunsi wakozwemo byinshi', noContributions: 'Nta musanzu ku itariki {date}', contributionsOn: 'Imisanzu {n} ku itariki {date}', less: 'Bike', more: 'Byinshi',
    },
    now: {
      label: 'Ubu', meta: 'Byavuguruwe', title: 'Ibyo nibandaho', accent: 'ubu.',
      items: [
        { label: 'Ndubaka', title: 'Umwanya w’abakiriya kuri uru rubuga', body: 'Imishinga, ubutumwa, inama n’amadosiye by’abakiriya ba HodalTech.' },
        { label: 'Nyobora', title: 'HodalTech na ZebraCode', body: 'Imbuga, apps na porogaramu z’abakiriya, i Kigali, hamwe n’itsinda rya ZebraCode.' },
        { label: 'Ndashaka', title: 'Ubufatanye bushya', body: 'Ibigo bishya, imiryango n’ubucuruzi bikeneye umufatanyabikorwa wa full-stack, kure cyangwa i Kigali.' },
      ],
    },
    faq: {
      label: 'Ibibazo', meta: 'Ibyo kumenya', title: 'Ibibazo,', accent: 'n’ibisubizo.',
      items: [
        { q: 'Uraboneka ku mishinga mishya?', a: 'Yego. Mfata imishinga mike icyarimwe kugira ngo buri umwe witabweho neza. Nyandikira muri make ku mushinga wawe nkubwire igihe nshobora gutangira.' },
        { q: 'Ukora uri kure?', a: 'Yego. Nkora ku isaha ya Kigali (CAT, GMT+2), ihura neza n’u Burayi n’igice cy’umunsi wa Amerika. Gukorera hamwe i Kigali birashoboka.' },
        { q: 'Ni iyihe mishinga ukora?', a: 'Imbuga na SaaS, dashboards na portals, API na serivisi za backend, n’igishushanyo cya UI/UX ku bicuruzwa bisanzwe, kuva kuri MVP kugeza ku bufatanye burambye.' },
        { q: 'Ni gute nakubona vuba?', a: 'Koresha ifishi iri hasi cyangwa unyandikire imeri irimo amakuru make ku mushinga n’igihe. Niba byihutirwa, hamagara cyangwa WhatsApp kuri nimero iri kuri uru rupapuro.' },
      ],
    },
    contact: {
      label: 'Twandikire', meta: 'Tuganire', title: 'Ufite umushinga?', accent: 'Reka tuwubake.',
      inKigali: 'i Kigali',
      reply: {
        working: 'Ndi ku kazi, uzabona igisubizo mu masaha make.',
        evening: 'Ni nimugoroba hano, nzasubiza ejo mu gitondo.',
        early: 'Ni kare hano, nzasubiza nyuma muri iki gitondo.',
        weekend: 'Ni mu mpera z’icyumweru hano, nzasubiza ku wa mbere.',
      },
      channels: { email: 'Imeri', phone: 'Telefoni', github: 'GitHub', linkedin: 'LinkedIn' },
      copy: 'Koporora', copied: 'Byakoporowe',
      form: {
        name: 'Amazina yombi', namePh: 'Jane Uwase', email: 'Imeri', emailPh: 'jane@ikigo.com', message: 'Ubutumwa',
        messagePh: 'Amakuru make ku mushinga wawe, igihe n’ingengo y’imari…', send: 'Ohereza ubutumwa', sending: 'Birimo koherezwa…',
        sentTitle: 'Ubutumwa bwakiriwe.', sentBody: 'Murakoze kutwandikira. Nzabasubiza vuba.', another: 'Ohereza ubundi butumwa',
        error: 'Habaye ikibazo. Ongera ugerageze, cyangwa unyandikire imeri.',
        required: 'Birakenewe', invalidEmail: 'Andika imeri nyayo', tooShort: 'Nibura inyuguti 10',
      },
    },
    footer: { rights: 'Byashushanyijwe kandi byubakiwe i Kigali.', top: 'Subira hejuru' },
    palette: {
      placeholder: 'Andika itegeko cyangwa ushakishe…', sections: 'Jya kuri', actions: 'Ibikorwa', theme: 'Hindura urumuri / umwijima',
      copyEmail: 'Koporora imeri', github: 'Fungura GitHub', login: 'Kwinjira (abakiriya)', language: 'Ururimi', empty: 'Nta bisubizo.', hint: 'gufungura',
    },
    project: {
      back: 'Imishinga yose', overview: 'Incamake', challenge: 'Imbogamizi', solution: 'Igisubizo', features: 'Ibiranga by’ingenzi',
      architecture: 'Imiterere', stack: 'Ikoranabuhanga', lessons: 'Amasomo', results: 'Umusaruro', links: 'Imiyoboro',
      role: 'Inshingano', duration: 'Igihe', team: 'Itsinda', year: 'Umwaka', prev: 'Ubanza', next: 'Ukurikira',
      notFound: 'Umushinga ntubonetse', notFoundBody: 'Umushinga ushaka ntubaho cyangwa wimuwe.', home: 'Subira ahabanza', loading: 'Birimo gufungura…',
      cta: 'Urashaka ikintu nk’iki?', ctaBody: 'Mbwira ku mushinga wawe nzagusubiza mu munsi umwe w’akazi.', ctaButton: 'Tangira ikiganiro',
    },
    status: { Production: 'Irakoreshwa', Development: 'Iri gukorwa', 'Academic Project': 'Uw’ishuri', Completed: 'Wararangiye' },
  },
};
