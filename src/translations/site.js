// Copy for the redesigned public portfolio (home page, case studies, footer).
// Every language has the same shape; English is the fallback for any missing key.
// Edit the facts here (Now section, FAQ answers) as they change.

export const siteCopy = {
  en: {
    nav: { lightTheme: 'Switch to light theme', darkTheme: 'Switch to dark theme', about: 'About', services: 'Services', work: 'Work', experience: 'Experience', contact: 'Contact', talk: "Talk with me", menu: 'Menu', close: 'Close menu', search: 'Search' },
    sound: { turnOn: 'Turn sound on', turnOff: 'Turn sound off', on: 'Sound on', off: 'Sound off' },
    archer: { show: 'Show the archer', hide: 'Hide the archer', hint: 'Click anywhere and the archer shoots there' },
    hero: {
      kigaliTime: 'Time in Kigali',
      available: "Open to roles and product partnerships",
      role: "Full-Stack Software Engineer & UI/UX Designer · Training Manager at Timtom Aviation",
      lead: "Turning ideas into",
      accent: "reliable digital products.",
      viewWork: "Explore my work",
      getInTouch: "Let's connect",
      stackNote: 'Shipping production systems end to end, from database schema to the last pixel of the interface.',
      stats: {"years": "Years building software (since 2021)", "repos": "Public GitHub repositories", "caseStudies": "Case studies on this site", "languages": "Languages I work in"},
      scroll: 'Scroll',
      description: "I design and build web platforms end to end, and I manage training at Timtom Aviation in Kigali, where I also lead the school's digital platform, TAS-One.",
    },
    intro: {
      "label": "Opening animation",
      "loading": "Loading",
      "skip": "Skip intro",
      "enter": "Enter portfolio",
      "soundOn": "Sound on",
      "soundOff": "Sound off",
      "replay": "Replay intro",
      "roleA": "Software Engineer",
      "roleB": "UI/UX Designer",
      "tagline": "Turning ideas into reliable digital products.",
      "chapters": [
        "Focus",
        "Draw",
        "Release",
        "Impact",
        "Identity"
      ],
      "ringsTitle": "Precision target",
      "ringsHint": "Hover, focus or tap a ring",
      "ring": "Ring",
      "rings": [
        "Software engineering",
        "UI/UX design",
        "Problem solving",
        "Innovation",
        "Digital solutions"
      ]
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
      inProgress: 'In progress', completed: 'Completed', view: "View",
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
      filter: 'Filter projects',
      label: 'Selected work', title: "Things I have", accent: "built.",
      intro: "Products and platforms I have designed and built, from commerce to the platform behind an aviation school.",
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
        { label: "Building", title: "TAS-One, the Timtom Aviation School platform", body: "The school's digital platform for training, academic administration and operations." },
        { label: "Running", title: "Aviation training at Timtom Aviation", body: "Coordinating training and academic administration as Training Manager in Kigali." },
        { label: "Open to", title: "Roles and product partnerships", body: "Full-time and remote roles, and teams that need a full-stack engineer and designer." },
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
      copyEmail: 'Copy email address', github: 'Open GitHub', talk: "Talk with me", language: 'Language', empty: 'No results.', hint: 'to open',
    },
    project: {
      gallery: 'Gallery', screenshot: 'screenshot', moreProjects: 'More projects',
      linkLabels: { github: 'GitHub', live: 'Live site', docs: 'Docs', company: 'Company', demo: 'Demo', website: 'Case study' },
      back: 'All projects', overview: 'Overview', challenge: 'The challenge', solution: 'The solution', features: 'Key features',
      architecture: 'Architecture', stack: 'Tech stack', lessons: 'Lessons learned', results: 'Results', links: 'Links',
      role: 'Role', duration: 'Duration', team: 'Team', year: 'Year', prev: 'Previous', next: 'Next',
      notFound: 'Project not found', notFoundBody: "The project you're looking for doesn't exist or has moved.", home: 'Back to home', loading: 'Loading project…',
      pageNotFound: 'Page not found', pageNotFoundBody: "This page doesn't exist or has moved.",
      cta: 'Want something like this?', ctaBody: "Tell me about your project and I'll reply within a working day.", ctaButton: 'Start a conversation',
    },
    talk: {"button": "Talk with me", "title": "Talk with me", "online": "At my desk", "away": "Away, replies soon", "typing": "Hodal is typing", "greeting": "Hi, I'm Hodal. Thanks for stopping by.", "greetingAgain": "Let's start fresh.", "askTopic": "What would you like to talk about?", "topics": {"project": "Start a project", "hire": "Hire me", "collab": "Collaborate", "hello": "Just saying hi"}, "askMessage": {"project": "Tell me about it: what are you building, and roughly when do you need it?", "hire": "Tell me about the role and the team you're hiring for.", "collab": "What do you have in mind? I love building with good people.", "hello": "Hello! What's on your mind?"}, "ack": {"project": "That sounds exciting.", "hire": "Thanks, I'd love to hear more.", "collab": "Nice, I like the sound of that.", "hello": "Love that."}, "askName": "What's your name?", "askEmail": "Nice to meet you, {name}. Where should I send my reply?", "sending": "Perfect, sending this to my inbox now.", "sendingShort": "Sending…", "sent": "Done, {name}. Your message is in my inbox.", "failed": "I couldn't deliver that just now. Try again, or send it by email.", "retry": "Try again", "viaEmail": "Send by email", "another": "Start a new conversation", "restart": "Start over", "close": "Close chat", "send": "Send", "enterHint": "Enter to send, Shift + Enter for a new line", "elsewhere": "Or reach me on", "placeholders": {"message": "Type your message…", "name": "Your name", "email": "you@company.com"}, "errors": {"short": "A little more detail, please (10+ characters).", "name": "Please tell me your name.", "email": "That email looks off. Try again?"}},
    cv: {
      download: 'Download CV', short: 'CV', preparing: 'Preparing…', subject: 'CV request',
      missing: "My latest CV is being updated right now. Send me an email and I'll share the newest version with you today.",
      request: 'Request it by email',
    },
    status: { Production: 'Production', Development: 'In development', 'Academic Project': 'Academic', Completed: 'Completed' },
  },
};
