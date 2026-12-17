// Flagship products built with ZEBRACODE. They are always shown first in "Selected work",
// even when the projects API answers, because they are not in the database.
// Facts come from https://www.swiftmarket.app and https://zebracode.app (and its /fr, /sw, /rw pages).
// Every text field has a translation: <field>Fr, <field>Sw and <field>Rw.

export const featuredProjects = [
  {
    id: 'swiftmarket',
    slug: 'swiftmarket',
    title: 'SwiftMarket',
    year: '2026',
    status: 'Development',
    image: 'https://swiftmarket.app/og-image.png',
    tech: ['Next.js', 'React', 'Tailwind CSS', 'Cloudinary', 'Vercel', 'Mobile Money', 'WhatsApp', 'AI'],
    links: {
      live: 'https://www.swiftmarket.app',
      website: 'https://zebracode.app/swiftmarket/',
    },

    // ── English ──
    subtitle: 'The operating system for commerce in Africa',
    category: 'E-commerce Platform',
    role: 'Co-founder & Full-Stack Developer',
    duration: 'Since August 2026',
    team: 'ZEBRACODE team',
    description:
      'A commerce platform that lets African businesses sell online and on WhatsApp, get paid with Mobile Money, and manage products, orders, stock and delivery from one dashboard.',
    overview: `SwiftMarket is ZEBRACODE's flagship product: one platform where a business can open a store, sell, get paid, track inventory, deliver and grow. It is built for the way Africa already does business, with WhatsApp, Mobile Money and local delivery at the centre instead of bolted on.

The platform starts with Rwanda (Kinyarwanda, English and French, prices in RWF, MTN Mobile Money and Airtel Money) and is designed from day one to expand to other African markets. It is made of three applications: the public website, a merchant dashboard for store owners and a customer storefront for their shoppers. SwiftMarket is in development, and sign-up opens ahead of the Rwanda pilot.`,
    challenge: `Most merchants already sell online, but they do it across many disconnected tools held together by memory: WhatsApp messages, payment screenshots, manual stock checks, Mobile Money confirmations and phone calls to riders. Orders get lost and there are no central records.

The product also has to work where merchants and shoppers really are: on low-end Android phones and slow 3G connections, in local languages and with local payment methods.`,
    solution: `I work on a single platform that brings the storefront, catalogue, orders, payments, delivery and analytics together. Mobile Money is a first-class payment rail next to cards and PayPal, and every payment webhook is reconciled automatically.

Customers can browse, ask questions and order without leaving WhatsApp, while an AI assistant answers from the merchant's own product data and hands over to a person when needed. The storefront is mobile-first, with a load target under 2.5 seconds on a simulated 3G connection.`,
    features: [
      { title: 'Mobile-first storefront', description: 'A fast, beautiful online store a merchant can launch without a developer, then share by link.' },
      { title: 'WhatsApp commerce', description: 'Customers browse the catalogue, order and receive status updates without leaving the chat.' },
      { title: 'Payments made for Africa', description: 'MTN Mobile Money, Airtel Money, Visa, Mastercard and PayPal, with scheduled payouts and CSV/PDF ledgers.' },
      { title: 'Merchant dashboard', description: 'Sales, orders, customers and real-time inventory in one place, with low-stock alerts.' },
      { title: 'Smarter delivery', description: 'Delivery zones, rider assignment, order tracking and proof of delivery by photo, OTP or signature.' },
      { title: 'AI assistant', description: 'Writes product descriptions and marketing copy, answers shoppers and escalates to a human when it matters.' },
    ],
    architecture: [
      { layer: 'Website', tech: 'Next.js + Tailwind CSS (swiftmarket.app)' },
      { layer: 'Merchant app', tech: 'Next.js dashboard for store owners' },
      { layer: 'Storefront', tech: 'Next.js mobile-first customer storefront' },
      { layer: 'Media', tech: 'Cloudinary image uploads' },
      { layer: 'Hosting', tech: 'Vercel + Web Analytics' },
    ],
    metrics: {
      apps: { value: '3', label: 'Next.js applications' },
      payments: { value: '4', label: 'Payment methods' },
      languages: { value: '3', label: 'Languages' },
      speed: { value: '< 2.5s', label: 'Storefront load target on 3G' },
    },
    lessons: [
      'Build around the tools merchants already use, like WhatsApp and Mobile Money, instead of asking them to change habits.',
      'Separate apps for the merchant and the shopper keep each experience fast and focused.',
      'Performance budgets for low-end Android phones and 3G have to be set on day one.',
      'Localisation (Kinyarwanda, RWF, local delivery) is product work, not a final translation pass.',
    ],

    // ── Français ──
    subtitleFr: 'Le système d’exploitation du commerce en Afrique',
    categoryFr: 'Plateforme e-commerce',
    roleFr: 'Cofondateur et développeur full-stack',
    durationFr: 'Depuis août 2026',
    teamFr: 'Équipe ZEBRACODE',
    descriptionFr:
      'Une plateforme de commerce qui permet aux entreprises africaines de vendre en ligne et sur WhatsApp, d’être payées par Mobile Money et de gérer produits, commandes, stock et livraisons depuis un seul tableau de bord.',
    overviewFr: `SwiftMarket est le produit phare de ZEBRACODE : une seule plateforme où une entreprise peut ouvrir une boutique, vendre, être payée, suivre son stock, livrer et grandir. Elle est conçue pour la façon dont l’Afrique fait déjà du commerce, avec WhatsApp, le Mobile Money et la livraison locale au centre, et non ajoutés après coup.

La plateforme commence par le Rwanda (kinyarwanda, anglais et français, prix en RWF, MTN Mobile Money et Airtel Money) et est pensée dès le premier jour pour s’étendre à d’autres marchés africains. Elle se compose de trois applications : le site public, un tableau de bord pour les commerçants et une vitrine pour leurs clients. SwiftMarket est en développement, et les inscriptions ouvriront avant le pilote au Rwanda.`,
    challengeFr: `La plupart des commerçants vendent déjà en ligne, mais avec de nombreux outils déconnectés qui ne tiennent que par la mémoire : messages WhatsApp, captures d’écran de paiements, vérifications manuelles du stock, confirmations Mobile Money et appels aux livreurs. Des commandes se perdent et il n’existe aucun registre centralisé.

Le produit doit aussi fonctionner là où se trouvent vraiment commerçants et clients : sur des téléphones Android d’entrée de gamme et des connexions 3G lentes, dans les langues locales et avec les moyens de paiement locaux.`,
    solutionFr: `Je travaille sur une plateforme unique qui réunit la vitrine, le catalogue, les commandes, les paiements, la livraison et les statistiques. Le Mobile Money est un moyen de paiement à part entière, aux côtés des cartes et de PayPal, et chaque notification de paiement est rapprochée automatiquement.

Les clients peuvent parcourir le catalogue, poser leurs questions et commander sans quitter WhatsApp, tandis qu’un assistant IA répond à partir des données produits du commerçant et passe la main à une personne si nécessaire. La vitrine est pensée d’abord pour le mobile, avec un objectif de chargement inférieur à 2,5 secondes sur une connexion 3G simulée.`,
    featuresFr: [
      { title: 'Vitrine pensée pour le mobile', description: 'Une boutique en ligne rapide et soignée qu’un commerçant lance sans développeur, puis partage par un simple lien.' },
      { title: 'Commerce sur WhatsApp', description: 'Les clients parcourent le catalogue, commandent et reçoivent le suivi sans quitter la conversation.' },
      { title: 'Des paiements pensés pour l’Afrique', description: 'MTN Mobile Money, Airtel Money, Visa, Mastercard et PayPal, avec versements programmés et relevés CSV/PDF.' },
      { title: 'Tableau de bord commerçant', description: 'Ventes, commandes, clients et stock en temps réel au même endroit, avec alertes de stock faible.' },
      { title: 'Livraison plus intelligente', description: 'Zones de livraison, attribution des livreurs, suivi des commandes et preuve de livraison par photo, code OTP ou signature.' },
      { title: 'Assistant IA', description: 'Rédige les descriptions de produits et les textes marketing, répond aux clients et passe le relais à un humain quand il le faut.' },
    ],
    architectureFr: [
      { layer: 'Site web', tech: 'Next.js + Tailwind CSS (swiftmarket.app)' },
      { layer: 'App commerçant', tech: 'Tableau de bord Next.js pour les propriétaires de boutique' },
      { layer: 'Vitrine', tech: 'Vitrine client Next.js pensée pour le mobile' },
      { layer: 'Médias', tech: 'Envoi d’images avec Cloudinary' },
      { layer: 'Hébergement', tech: 'Vercel + Web Analytics' },
    ],
    metricsFr: {
      apps: { value: '3', label: 'Applications Next.js' },
      payments: { value: '4', label: 'Moyens de paiement' },
      languages: { value: '3', label: 'Langues' },
      speed: { value: '< 2,5 s', label: 'Objectif de chargement en 3G' },
    },
    lessonsFr: [
      'Construire autour des outils que les commerçants utilisent déjà, comme WhatsApp et le Mobile Money, plutôt que de leur demander de changer leurs habitudes.',
      'Des applications séparées pour le commerçant et pour le client gardent chaque expérience rapide et ciblée.',
      'Les budgets de performance pour les Android d’entrée de gamme et la 3G se fixent dès le premier jour.',
      'La localisation (kinyarwanda, RWF, livraison locale) est un travail produit, pas une traduction de dernière minute.',
    ],

    // ── Kiswahili ──
    subtitleSw: 'Mfumo endeshi wa biashara barani Afrika',
    categorySw: 'Jukwaa la biashara mtandaoni',
    roleSw: 'Mwanzilishi mwenza na msanidi programu full-stack',
    durationSw: 'Tangu Agosti 2026',
    teamSw: 'Timu ya ZEBRACODE',
    descriptionSw:
      'Jukwaa la biashara linalowawezesha wafanyabiashara wa Afrika kuuza mtandaoni na kupitia WhatsApp, kulipwa kwa pesa za simu, na kusimamia bidhaa, oda, stoo na usafirishaji kutoka dashibodi moja.',
    overviewSw: `SwiftMarket ni bidhaa kuu ya ZEBRACODE: jukwaa moja ambapo biashara inaweza kufungua duka, kuuza, kulipwa, kufuatilia stoo, kusafirisha na kukua. Limejengwa kwa namna Afrika inavyofanya biashara tayari, likiweka WhatsApp, pesa za simu na usafirishaji wa ndani katikati, si kama nyongeza.

Jukwaa linaanzia Rwanda (Kinyarwanda, Kiingereza na Kifaransa, bei kwa RWF, MTN Mobile Money na Airtel Money) na limeundwa tangu siku ya kwanza kupanuka hadi masoko mengine ya Afrika. Lina programu tatu: tovuti ya umma, dashibodi ya mfanyabiashara kwa wamiliki wa maduka, na duka la wateja kwa wanunuzi wao. SwiftMarket bado inaendelezwa, na usajili utafunguliwa kabla ya majaribio ya Rwanda.`,
    challengeSw: `Wafanyabiashara wengi tayari wanauza mtandaoni, lakini kwa kutumia zana nyingi zisizounganishwa zinazotegemea kumbukumbu tu: jumbe za WhatsApp, picha za skrini za malipo, ukaguzi wa stoo kwa mkono, uthibitisho wa pesa za simu na simu kwa wasafirishaji. Oda hupotea na hakuna kumbukumbu za pamoja.

Bidhaa pia lazima ifanye kazi pale walipo wafanyabiashara na wanunuzi kweli: kwenye simu za Android za bei nafuu na mitandao ya 3G iliyo polepole, kwa lugha za ndani na kwa njia za malipo za ndani.`,
    solutionSw: `Ninafanya kazi kwenye jukwaa moja linaloleta pamoja duka la mtandaoni, orodha ya bidhaa, oda, malipo, usafirishaji na takwimu. Pesa za simu ni njia kamili ya malipo kando ya kadi na PayPal, na kila taarifa ya malipo inalinganishwa kiotomatiki.

Wateja wanaweza kuvinjari, kuuliza maswali na kuagiza bila kuondoka WhatsApp, huku msaidizi wa AI akijibu kutokana na data ya bidhaa za mfanyabiashara mwenyewe na kumkabidhi mtu inapohitajika. Duka la wateja limeundwa kwa simu kwanza, likilenga kufunguka chini ya sekunde 2.5 kwenye mtandao wa 3G ulioigwa.`,
    featuresSw: [
      { title: 'Duka linaloanza na simu', description: 'Duka la mtandaoni la haraka na la kuvutia ambalo mfanyabiashara hulizindua bila msanidi programu, kisha hulishiriki kwa kiungo.' },
      { title: 'Biashara kupitia WhatsApp', description: 'Wateja huvinjari bidhaa, huagiza na hupokea taarifa za oda bila kuondoka kwenye mazungumzo.' },
      { title: 'Malipo yaliyoundwa kwa Afrika', description: 'MTN Mobile Money, Airtel Money, Visa, Mastercard na PayPal, pamoja na malipo yaliyopangwa na ripoti za CSV/PDF.' },
      { title: 'Dashibodi ya mfanyabiashara', description: 'Mauzo, oda, wateja na stoo kwa wakati halisi mahali pamoja, pamoja na tahadhari za stoo ndogo.' },
      { title: 'Usafirishaji bora zaidi', description: 'Maeneo ya usafirishaji, kupanga wasafirishaji, kufuatilia oda na uthibitisho wa kufikishwa kwa picha, OTP au sahihi.' },
      { title: 'Msaidizi wa AI', description: 'Huandika maelezo ya bidhaa na matangazo, hujibu wanunuzi na humpa mtu kazi inapobidi.' },
    ],
    architectureSw: [
      { layer: 'Tovuti', tech: 'Next.js + Tailwind CSS (swiftmarket.app)' },
      { layer: 'Programu ya mfanyabiashara', tech: 'Dashibodi ya Next.js kwa wamiliki wa maduka' },
      { layer: 'Duka la wateja', tech: 'Duka la Next.js linaloanza na simu' },
      { layer: 'Picha', tech: 'Kupakia picha kwa Cloudinary' },
      { layer: 'Uhifadhi', tech: 'Vercel + Web Analytics' },
    ],
    metricsSw: {
      apps: { value: '3', label: 'Programu za Next.js' },
      payments: { value: '4', label: 'Njia za malipo' },
      languages: { value: '3', label: 'Lugha' },
      speed: { value: '< 2.5s', label: 'Lengo la kufunguka kwenye 3G' },
    },
    lessonsSw: [
      'Jenga kuzunguka zana ambazo wafanyabiashara tayari wanatumia, kama WhatsApp na pesa za simu, badala ya kuwataka wabadili tabia.',
      'Programu tofauti kwa mfanyabiashara na kwa mnunuzi huifanya kila moja kuwa ya haraka na yenye lengo moja.',
      'Viwango vya kasi kwa simu za Android za bei nafuu na 3G lazima viwekwe siku ya kwanza.',
      'Kuweka bidhaa katika muktadha wa ndani (Kinyarwanda, RWF, usafirishaji wa ndani) ni kazi ya bidhaa, si tafsiri ya mwisho.',
    ],

    // ── Ikinyarwanda ──
    subtitleRw: 'Sisitemu y’ubucuruzi muri Afurika',
    categoryRw: 'Urubuga rw’ubucuruzi bwo kuri interineti',
    roleRw: 'Umwe mu bashinze, umuhanga mu gukora porogaramu (full-stack)',
    durationRw: 'Kuva mu kwezi kwa Kanama 2026',
    teamRw: 'Itsinda rya ZEBRACODE',
    descriptionRw:
      'Urubuga rw’ubucuruzi rufasha abacuruzi bo muri Afurika kugurisha kuri interineti no kuri WhatsApp, kwishyurwa na Mobile Money, no gucunga ibicuruzwa, ibyatumijwe, ububiko n’ibyoherezwa babinyujije ku kibaho kimwe.',
    overviewRw: `SwiftMarket ni igicuruzwa cy’ingenzi cya ZEBRACODE: urubuga rumwe aho ubucuruzi bushobora gufungura iduka, kugurisha, kwishyurwa, gukurikirana ububiko, kugeza ibicuruzwa ku bakiriya no gukura. Rwubatswe hashingiwe ku buryo Afurika isanzwe icuruza, WhatsApp, Mobile Money n’ibyoherezwa imbere mu gihugu biri ku isonga, aho kongerwaho nyuma.

Urubuga rutangirira mu Rwanda (Ikinyarwanda, Icyongereza n’Igifaransa, ibiciro mu RWF, MTN Mobile Money na Airtel Money) kandi rwateguwe kuva ku munsi wa mbere kwaguka no mu yandi masoko ya Afurika. Rugizwe na porogaramu eshatu: urubuga rusurwa na bose, ikibaho cy’umucuruzi gifasha ba nyir’amaduka, n’iduka ry’abakiriya rifasha abaguzi babo. SwiftMarket iracyakorwa, kandi kwiyandikisha bizafungurwa mbere y’igerageza rizakorerwa mu Rwanda.`,
    challengeRw: `Abacuruzi benshi basanzwe bagurisha kuri interineti, ariko bakoresha ibikoresho byinshi bitajyanye, bigendera gusa ku kwibuka: ubutumwa bwa WhatsApp, amafoto y’ibyishyuwe, kugenzura ububiko n’intoki, kwemeza Mobile Money no guhamagara abamotari. Ibyatumijwe birazimira kandi nta bubiko bw’amakuru buhuriweho buhari.

Igicuruzwa kigomba kandi gukorera aho abacuruzi n’abaguzi bari koko: kuri telefone za Android zihendutse no kuri interineti ya 3G itihuta, mu ndimi z’aho no hakoreshejwe uburyo bwo kwishyura bwaho.`,
    solutionRw: `Nkora ku rubuga rumwe ruhuriza hamwe iduka, urutonde rw’ibicuruzwa, ibyatumijwe, kwishyura, kugeza ibicuruzwa ku bakiriya n’imibare. Mobile Money ni uburyo bwo kwishyura bwuzuye iruhande rw’amakarita na PayPal, kandi buri butumwa bw’ubwishyu buhuzwa n’ibyatumijwe mu buryo bwikora.

Abakiriya bashobora kureba ibicuruzwa, kubaza ibibazo no gutumiza batavuye kuri WhatsApp, mu gihe umufasha wa AI asubiza ashingiye ku makuru y’ibicuruzwa by’umucuruzi ubwe, kandi agaha umuntu ijambo igihe bibaye ngombwa. Iduka ry’abakiriya ryakorewe mbere na mbere telefone, rigamije gufunguka mu munsi ya masegonda 2,5 kuri interineti ya 3G yigana.`,
    featuresRw: [
      { title: 'Iduka ryakorewe telefone', description: 'Iduka ryo kuri interineti ryihuta kandi ryiza umucuruzi afungura nta muhanga mu porogaramu akeneye, maze akarisangiza akoresheje umuyoboro.' },
      { title: 'Ubucuruzi kuri WhatsApp', description: 'Abakiriya bareba ibicuruzwa, batumiza kandi bakabona amakuru y’ibyo batumije batavuye mu kiganiro.' },
      { title: 'Kwishyura byakorewe Afurika', description: 'MTN Mobile Money, Airtel Money, Visa, Mastercard na PayPal, hamwe no kwishyura umucuruzi ku gihe cyateganyijwe na raporo za CSV/PDF.' },
      { title: 'Ikibaho cy’umucuruzi', description: 'Ibyagurishijwe, ibyatumijwe, abakiriya n’ububiko mu gihe nyacyo ahantu hamwe, n’imenyesha iyo ububiko bugiye gushira.' },
      { title: 'Kugeza ibicuruzwa ku bakiriya mu buryo bunoze', description: 'Uturere two kugezaho ibicuruzwa, guha akazi abamotari, gukurikirana ibyatumijwe n’ikimenyetso cy’uko byagejejwe: ifoto, OTP cyangwa umukono.' },
      { title: 'Umufasha wa AI', description: 'Yandika ibisobanuro by’ibicuruzwa n’ubutumwa bwo kwamamaza, asubiza abaguzi kandi agaha umuntu ijambo igihe bibaye ngombwa.' },
    ],
    architectureRw: [
      { layer: 'Urubuga', tech: 'Next.js + Tailwind CSS (swiftmarket.app)' },
      { layer: 'Porogaramu y’umucuruzi', tech: 'Ikibaho cya Next.js cya ba nyir’amaduka' },
      { layer: 'Iduka ry’abakiriya', tech: 'Iduka rya Next.js ryakorewe telefone' },
      { layer: 'Amafoto', tech: 'Kohereza amafoto hakoreshejwe Cloudinary' },
      { layer: 'Aho rwakiriwe', tech: 'Vercel + Web Analytics' },
    ],
    metricsRw: {
      apps: { value: '3', label: 'Porogaramu za Next.js' },
      payments: { value: '4', label: 'Uburyo bwo kwishyura' },
      languages: { value: '3', label: 'Indimi' },
      speed: { value: '< 2,5s', label: 'Intego yo gufunguka kuri 3G' },
    },
    lessonsRw: [
      'Kubaka ushingiye ku bikoresho abacuruzi basanzwe bakoresha, nka WhatsApp na Mobile Money, aho kubasaba guhindura imigenzereze yabo.',
      'Porogaramu zitandukanye z’umucuruzi n’iz’umuguzi zituma buri imwe yihuta kandi ikibanda ku cyo igenewe.',
      'Ingero z’umuvuduko kuri telefone za Android zihendutse na 3G zigomba gushyirwaho ku munsi wa mbere.',
      'Guhuza igicuruzwa n’aho kizakoreshwa (Ikinyarwanda, RWF, kugeza ibicuruzwa imbere mu gihugu) ni akazi k’igicuruzwa ubwacyo, si ubusemuzi bwa nyuma.',
    ],
  },

  {
    id: 'zebracode',
    slug: 'zebracode',
    title: 'ZEBRACODE',
    year: '2026',
    status: 'Production',
    image: 'https://zebracode.app/assets/og.png',
    tech: ['HTML', 'CSS', 'JavaScript', 'Cloudinary', 'Schema.org', 'Vercel'],
    links: {
      live: 'https://zebracode.app',
    },

    // ── English ──
    subtitle: 'Digital products, design and technology from Kigali',
    category: 'Company Website',
    role: 'Co-founder & Systems Lead',
    duration: 'Since November 2026',
    team: '7 founders',
    description:
      'The home of ZEBRACODE, the Kigali technology company I co-founded: 13 services, an Academy with 6 courses and the SwiftMarket product, in English, French, Swahili and Kinyarwanda.',
    overview: `ZEBRACODE designs and builds websites, apps and software for businesses, and helps people grow their digital skills, adopt AI and reach opportunities abroad. zebracode.app is where all of that comes together: services, products, the Academy, selected work and a clear way to start a project.

The site serves clients in Rwanda and worldwide, so every page exists in four languages, and each service explains exactly what it covers and how to request it. Visitors can start a project with a short form or message the team on WhatsApp, and the team replies within one business day.`,
    challenge: `One website had to speak to very different people: businesses that need a website or software, learners looking for courses, and students who need help with scholarships, study abroad or visas. It also had to work in English, French, Swahili and Kinyarwanda without four separate sites drifting apart.

Trust was the other challenge. A young company cannot show years of case studies, and inventing testimonials or passing off concepts as client work would break that trust.`,
    solution: `Thirteen focused service pages each explain the scope, the process and how to ask for the service, with a six-step process shown on the home page. The same structure is published at /, /fr, /sw and /rw with hreflang links, so search engines send each visitor to their language.

Every page carries schema.org data (Organization, FAQ and breadcrumbs) for rich search results. Concept designs are clearly labelled as concepts, and the testimonials section stays empty until real clients give permission.`,
    features: [
      { title: 'Thirteen service pages', description: 'From websites and mobile apps to AI training, flight tickets and visa assistance, each with its scope and how to request it.' },
      { title: 'ZEBRACODE Academy', description: 'Six practical courses: web and mobile development, UI/UX, programming, digital marketing and AI for business.' },
      { title: 'SwiftMarket product pages', description: 'The flagship e-commerce product, with features, a three-step start and Free, Basic and Pro plans.' },
      { title: 'Four languages', description: 'Every page in English, French, Swahili and Kinyarwanda, linked with hreflang for search engines.' },
      { title: 'Start a project in minutes', description: 'A short request form, a contact page and prefilled WhatsApp messages, with replies within one business day.' },
      { title: 'Search-ready and honest', description: 'Structured data for rich results, clearly labelled concept work and only real, permitted testimonials.' },
    ],
    architecture: [
      { layer: 'Website', tech: 'Static multi-page site (HTML, CSS, JavaScript)' },
      { layer: 'Languages', tech: '/, /fr, /sw, /rw with hreflang alternates' },
      { layer: 'SEO', tech: 'schema.org JSON-LD: Organization, FAQPage, BreadcrumbList' },
      { layer: 'Media', tech: 'Cloudinary video player for the animated logo' },
      { layer: 'Hosting', tech: 'Vercel with the zebracode.app domain' },
    ],
    metrics: {
      services: { value: '13', label: 'Services' },
      courses: { value: '6', label: 'Academy courses' },
      languages: { value: '4', label: 'Languages' },
      reply: { value: '1 day', label: 'Typical reply time' },
    },
    lessons: [
      'Clear service pages that say what is included convert better than one long list of everything.',
      'Plan multilingual structure up front: shared layouts with translated content keep four languages in sync.',
      'Honesty builds trust: label concept work and wait for real testimonials.',
      'Meet people where they already are, which in Rwanda often means WhatsApp.',
    ],

    // ── Français ──
    subtitleFr: 'Produits numériques, design et technologie depuis Kigali',
    categoryFr: 'Site d’entreprise',
    roleFr: 'Cofondateur et responsable des systèmes',
    durationFr: 'Depuis novembre 2026',
    teamFr: '7 fondateurs',
    descriptionFr:
      'Le site de ZEBRACODE, l’entreprise technologique de Kigali que j’ai cofondée : 13 services, une Academy de 6 cours et le produit SwiftMarket, en anglais, français, swahili et kinyarwanda.',
    overviewFr: `ZEBRACODE conçoit et développe des sites web, des applications et des logiciels pour les entreprises, et aide les gens à renforcer leurs compétences numériques, à adopter l’IA et à saisir des opportunités à l’étranger. zebracode.app réunit tout cela : services, produits, Academy, réalisations choisies et un moyen simple de lancer un projet.

Le site s’adresse à des clients au Rwanda et dans le monde entier : chaque page existe donc en quatre langues, et chaque service explique précisément ce qu’il couvre et comment le demander. Les visiteurs peuvent lancer un projet avec un court formulaire ou écrire à l’équipe sur WhatsApp, et l’équipe répond sous un jour ouvré.`,
    challengeFr: `Un seul site devait parler à des publics très différents : des entreprises qui ont besoin d’un site ou d’un logiciel, des apprenants à la recherche de cours, et des étudiants qui ont besoin d’aide pour une bourse, des études à l’étranger ou un visa. Il devait aussi fonctionner en anglais, français, swahili et kinyarwanda sans devenir quatre sites qui divergent.

La confiance était l’autre défi. Une jeune entreprise ne peut pas montrer des années d’études de cas, et inventer des témoignages ou présenter des concepts comme des projets clients briserait cette confiance.`,
    solutionFr: `Treize pages de services ciblées expliquent chacune le périmètre, la démarche et la façon de demander le service, avec un processus en six étapes présenté sur la page d’accueil. La même structure est publiée sur /, /fr, /sw et /rw avec des liens hreflang, afin que les moteurs de recherche orientent chaque visiteur vers sa langue.

Chaque page contient des données schema.org (Organization, FAQ et fil d’Ariane) pour des résultats enrichis. Les maquettes conceptuelles sont clairement présentées comme telles, et la section témoignages reste vide tant que de vrais clients n’ont pas donné leur accord.`,
    featuresFr: [
      { title: 'Treize pages de services', description: 'Des sites web et applications mobiles à la formation IA, aux billets d’avion et à l’aide pour les visas, chacune avec son périmètre et la façon de la demander.' },
      { title: 'ZEBRACODE Academy', description: 'Six cours pratiques : développement web et mobile, UI/UX, programmation, marketing digital et IA pour l’entreprise.' },
      { title: 'Pages produit SwiftMarket', description: 'Le produit e-commerce phare, avec ses fonctionnalités, un démarrage en trois étapes et les formules Free, Basic et Pro.' },
      { title: 'Quatre langues', description: 'Chaque page en anglais, français, swahili et kinyarwanda, reliée par hreflang pour les moteurs de recherche.' },
      { title: 'Lancer un projet en quelques minutes', description: 'Un court formulaire de demande, une page de contact et des messages WhatsApp préremplis, avec une réponse sous un jour ouvré.' },
      { title: 'Optimisé pour la recherche, et honnête', description: 'Données structurées pour des résultats enrichis, concepts clairement signalés et uniquement de vrais témoignages autorisés.' },
    ],
    architectureFr: [
      { layer: 'Site web', tech: 'Site statique multipage (HTML, CSS, JavaScript)' },
      { layer: 'Langues', tech: '/, /fr, /sw, /rw avec liens hreflang' },
      { layer: 'SEO', tech: 'JSON-LD schema.org : Organization, FAQPage, BreadcrumbList' },
      { layer: 'Médias', tech: 'Lecteur vidéo Cloudinary pour le logo animé' },
      { layer: 'Hébergement', tech: 'Vercel avec le domaine zebracode.app' },
    ],
    metricsFr: {
      services: { value: '13', label: 'Services' },
      courses: { value: '6', label: 'Cours de l’Academy' },
      languages: { value: '4', label: 'Langues' },
      reply: { value: '1 jour', label: 'Délai de réponse habituel' },
    },
    lessonsFr: [
      'Des pages de services claires, qui disent ce qui est inclus, convertissent mieux qu’une longue liste de tout ce qu’on sait faire.',
      'Prévoir la structure multilingue dès le départ : des gabarits communs avec du contenu traduit gardent les quatre langues synchronisées.',
      'L’honnêteté crée la confiance : signaler les concepts et attendre de vrais témoignages.',
      'Aller vers les gens là où ils sont déjà, ce qui au Rwanda veut souvent dire WhatsApp.',
    ],

    // ── Kiswahili ──
    subtitleSw: 'Bidhaa za kidijitali, usanifu na teknolojia kutoka Kigali',
    categorySw: 'Tovuti ya kampuni',
    roleSw: 'Mwanzilishi mwenza na kiongozi wa mifumo',
    durationSw: 'Tangu Novemba 2026',
    teamSw: 'Waanzilishi 7',
    descriptionSw:
      'Tovuti ya ZEBRACODE, kampuni ya teknolojia ya Kigali niliyoianzisha pamoja na wenzangu: huduma 13, Academy yenye kozi 6 na bidhaa ya SwiftMarket, kwa Kiingereza, Kifaransa, Kiswahili na Kinyarwanda.',
    overviewSw: `ZEBRACODE husanifu na kujenga tovuti, programu za simu na programu za kompyuta kwa biashara, na huwasaidia watu kukuza ujuzi wa kidijitali, kutumia AI na kufikia fursa nje ya nchi. zebracode.app ndipo yote haya yanapokutana: huduma, bidhaa, Academy, kazi zilizochaguliwa na njia rahisi ya kuanzisha mradi.

Tovuti inahudumia wateja nchini Rwanda na duniani kote, hivyo kila ukurasa upo kwa lugha nne, na kila huduma inaeleza wazi inachohusisha na jinsi ya kuiomba. Wageni wanaweza kuanzisha mradi kwa fomu fupi au kuiandikia timu kupitia WhatsApp, na timu hujibu ndani ya siku moja ya kazi.`,
    challengeSw: `Tovuti moja ilihitaji kuzungumza na watu tofauti sana: biashara zinazohitaji tovuti au programu, wanafunzi wanaotafuta kozi, na wale wanaohitaji msaada wa ufadhili wa masomo, kusoma nje ya nchi au viza. Pia ilibidi ifanye kazi kwa Kiingereza, Kifaransa, Kiswahili na Kinyarwanda bila kugeuka tovuti nne zinazotofautiana.

Uaminifu ulikuwa changamoto nyingine. Kampuni changa haiwezi kuonyesha miaka mingi ya kazi, na kubuni ushuhuda au kuonyesha dhana kama kazi za wateja kungeharibu uaminifu huo.`,
    solutionSw: `Kurasa kumi na tatu za huduma zilizolenga kila moja zinaeleza wigo, mchakato na jinsi ya kuomba huduma, pamoja na mchakato wa hatua sita unaoonyeshwa kwenye ukurasa wa mwanzo. Muundo uleule unachapishwa kwenye /, /fr, /sw na /rw pamoja na viungo vya hreflang, ili injini za utafutaji zimpeleke kila mgeni kwenye lugha yake.

Kila ukurasa una data ya schema.org (Organization, Maswali na njia ya ukurasa) kwa matokeo bora ya utafutaji. Miundo ya dhana imeonyeshwa wazi kuwa ni dhana, na sehemu ya ushuhuda inabaki tupu hadi wateja halisi watoe ruhusa.`,
    featuresSw: [
      { title: 'Kurasa kumi na tatu za huduma', description: 'Kuanzia tovuti na programu za simu hadi mafunzo ya AI, tiketi za ndege na msaada wa viza, kila moja na wigo wake na jinsi ya kuiomba.' },
      { title: 'ZEBRACODE Academy', description: 'Kozi sita za vitendo: utengenezaji wa tovuti na programu za simu, UI/UX, uandishi wa programu, masoko ya kidijitali na AI kwa biashara.' },
      { title: 'Kurasa za bidhaa ya SwiftMarket', description: 'Bidhaa kuu ya biashara mtandaoni, pamoja na vipengele vyake, kuanza kwa hatua tatu na mipango ya Free, Basic na Pro.' },
      { title: 'Lugha nne', description: 'Kila ukurasa kwa Kiingereza, Kifaransa, Kiswahili na Kinyarwanda, vimeunganishwa kwa hreflang kwa injini za utafutaji.' },
      { title: 'Anzisha mradi kwa dakika chache', description: 'Fomu fupi ya ombi, ukurasa wa mawasiliano na jumbe za WhatsApp zilizoandikwa tayari, na majibu ndani ya siku moja ya kazi.' },
      { title: 'Tayari kwa utafutaji, na mwaminifu', description: 'Data iliyopangwa kwa matokeo bora ya utafutaji, kazi za dhana zilizowekwa alama wazi na ushuhuda halisi wenye ruhusa pekee.' },
    ],
    architectureSw: [
      { layer: 'Tovuti', tech: 'Tovuti tuli ya kurasa nyingi (HTML, CSS, JavaScript)' },
      { layer: 'Lugha', tech: '/, /fr, /sw, /rw pamoja na viungo vya hreflang' },
      { layer: 'SEO', tech: 'JSON-LD ya schema.org: Organization, FAQPage, BreadcrumbList' },
      { layer: 'Video', tech: 'Kicheza video cha Cloudinary kwa nembo inayosonga' },
      { layer: 'Uhifadhi', tech: 'Vercel pamoja na kikoa cha zebracode.app' },
    ],
    metricsSw: {
      services: { value: '13', label: 'Huduma' },
      courses: { value: '6', label: 'Kozi za Academy' },
      languages: { value: '4', label: 'Lugha' },
      reply: { value: 'Siku 1', label: 'Muda wa kawaida wa kujibu' },
    },
    lessonsSw: [
      'Kurasa za huduma zilizo wazi kuhusu kilichojumuishwa huleta wateja zaidi kuliko orodha ndefu ya kila kitu.',
      'Panga muundo wa lugha nyingi mapema: violezo vya pamoja vyenye maudhui yaliyotafsiriwa huweka lugha nne sawa.',
      'Uaminifu hujenga imani: weka alama kwenye kazi za dhana na usubiri ushuhuda halisi.',
      'Wafikie watu pale walipo tayari, jambo ambalo nchini Rwanda mara nyingi humaanisha WhatsApp.',
    ],

    // ── Ikinyarwanda ──
    subtitleRw: 'Ibicuruzwa by’ikoranabuhanga, igishushanyo n’ikoranabuhanga biturutse i Kigali',
    categoryRw: 'Urubuga rw’ikigo',
    roleRw: 'Umwe mu bashinze, Umuyobozi wa Sisitemu',
    durationRw: 'Kuva mu kwezi k’Ugushyingo 2026',
    teamRw: 'Abashinze 7',
    descriptionRw:
      'Urubuga rwa ZEBRACODE, ikigo cy’ikoranabuhanga gikorera i Kigali nafatanyije gushinga: serivisi 13, Ishuri (Academy) rifite amasomo 6 n’igicuruzwa SwiftMarket, mu Cyongereza, Igifaransa, Igiswahili n’Ikinyarwanda.',
    overviewRw: `ZEBRACODE ishushanya kandi ikubaka imbuga, porogaramu na software ku bucuruzi, kandi ifasha abantu kongera ubumenyi mu ikoranabuhanga, gukoresha AI no kugera ku mahirwe yo mu mahanga. zebracode.app ni ho ibyo byose bihurira: serivisi, ibicuruzwa, Ishuri, ibyo twakoze byatoranyijwe n’uburyo bworoshye bwo gutangira umushinga.

Urubuga rufasha abakiriya bo mu Rwanda no ku isi hose, bityo buri paji iboneka mu ndimi enye, kandi buri serivisi isobanura neza icyo ikubiyemo n’uko wayisaba. Abarusura bashobora gutangira umushinga buzuza ifishi ngufi cyangwa bakandikira itsinda kuri WhatsApp, kandi itsinda risubiza mu munsi umwe w’akazi.`,
    challengeRw: `Urubuga rumwe rwagombaga kuvugana n’abantu batandukanye cyane: ubucuruzi bukeneye urubuga cyangwa software, abashaka kwiga amasomo, n’abanyeshuri bakeneye ubufasha kuri buruse, kwiga mu mahanga cyangwa viza. Rwagombaga kandi gukora mu Cyongereza, Igifaransa, Igiswahili n’Ikinyarwanda bitabaye imbuga enye zitandukana uko iminsi igenda.

Icyizere cyari indi mbogamizi. Ikigo gishya ntigishobora kwerekana imyaka myinshi y’imishinga, kandi guhimba ubuhamya cyangwa kwerekana ibitekerezo nk’akazi k’abakiriya byari gusenya icyo cyizere.`,
    solutionRw: `Paji cumi n’eshatu za serivisi, buri imwe isobanura ingano yayo, uko ikorwa n’uko wayisaba, hamwe n’intambwe esheshatu z’imikorere zigaragara ahabanza. Imiterere imwe ishyirwa kuri /, /fr, /sw na /rw hamwe n’imiyoboro ya hreflang, kugira ngo moteri zishakisha zohereze buri wese ku rurimi rwe.

Buri paji ifite amakuru ya schema.org (Organization, Ibibazo bikunze kubazwa n’inzira ya paji) kugira ngo igaragare neza mu bushakashatsi. Ibishushanyo by’ibitekerezo byanditseho neza ko ari ibitekerezo, kandi igice cy’ubuhamya gikomeza kuba ubusa kugeza abakiriya nyabo batanze uburenganzira.`,
    featuresRw: [
      { title: 'Paji cumi n’eshatu za serivisi', description: 'Kuva ku mbuga na porogaramu za telefone kugeza ku mahugurwa ya AI, amatike y’indege n’ubufasha bwa viza, buri imwe n’icyo ikubiyemo n’uko wayisaba.' },
      { title: 'ZEBRACODE Academy', description: 'Amasomo atandatu ngiro: gukora imbuga na porogaramu za telefone, UI/UX, gukora porogaramu, kwamamaza ku ikoranabuhanga na AI mu bucuruzi.' },
      { title: 'Paji z’igicuruzwa SwiftMarket', description: 'Igicuruzwa cy’ingenzi cy’ubucuruzi bwo kuri interineti, n’ibikiranga, intambwe eshatu zo gutangira na gahunda za Free, Basic na Pro.' },
      { title: 'Indimi enye', description: 'Buri paji mu Cyongereza, Igifaransa, Igiswahili n’Ikinyarwanda, zihujwe na hreflang ku moteri zishakisha.' },
      { title: 'Tangira umushinga mu minota mike', description: 'Ifishi ngufi y’ubusabe, paji yo kutwandikira n’ubutumwa bwa WhatsApp bwanditswe mbere, ugasubizwa mu munsi umwe w’akazi.' },
      { title: 'Rwiteguye gushakishwa, kandi ruvugisha ukuri', description: 'Amakuru ateguwe neza ku bisubizo by’ubushakashatsi, ibitekerezo byanditseho ko ari ibitekerezo n’ubuhamya nyabwo bwemewe gusa.' },
    ],
    architectureRw: [
      { layer: 'Urubuga', tech: 'Urubuga rufite paji nyinshi zidahinduka (HTML, CSS, JavaScript)' },
      { layer: 'Indimi', tech: '/, /fr, /sw, /rw hamwe na hreflang' },
      { layer: 'SEO', tech: 'JSON-LD ya schema.org: Organization, FAQPage, BreadcrumbList' },
      { layer: 'Amashusho', tech: 'Video player ya Cloudinary ku kirango kigenda' },
      { layer: 'Aho rwakiriwe', tech: 'Vercel n’izina rya zebracode.app' },
    ],
    metricsRw: {
      services: { value: '13', label: 'Serivisi' },
      courses: { value: '6', label: 'Amasomo y’Ishuri' },
      languages: { value: '4', label: 'Indimi' },
      reply: { value: 'Umunsi 1', label: 'Igihe gisanzwe cyo gusubiza' },
    },
    lessonsRw: [
      'Paji za serivisi zisobanura neza ibikubiyemo zikurura abakiriya kurusha urutonde rurerure rw’ibintu byose.',
      'Tegura imiterere y’indimi nyinshi hakiri kare: imiterere imwe ifite ibirimo byasemuwe ituma indimi enye zihora zihuye.',
      'Kuvugisha ukuri byubaka icyizere: andika ko ibitekerezo ari ibitekerezo kandi utegereze ubuhamya nyabwo.',
      'Sanga abantu aho basanzwe bari, kandi mu Rwanda akenshi ni kuri WhatsApp.',
    ],
  },
];

const featuredSlugs = new Set(featuredProjects.map((p) => p.slug));

/** Featured products first, then every other project (API or static), without duplicates. */
export function withFeaturedProjects(list = []) {
  return [...featuredProjects, ...list.filter((p) => !featuredSlugs.has(p.slug))];
}
