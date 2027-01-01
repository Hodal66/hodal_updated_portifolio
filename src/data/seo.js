import { config } from './config';
import { SITE_URL } from './routes';

export { SITE_URL };
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og/hodal-muheto.png`;

export const HOME_TITLE = 'Hodal Muheto – Software Engineer & UI/UX Designer, Kigali';
export const HOME_DESCRIPTION =
  'Hodal Muheto (Muheto Hodal) is a full-stack software engineer, UI/UX designer and aviation training manager in Kigali, Rwanda. Projects, case studies and CV.';

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** Person + WebSite + ProfilePage for the home page. */
export function homeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: config.name,
        alternateName: config.alternateName,
        url: `${SITE_URL}/`,
        image: DEFAULT_OG_IMAGE,
        jobTitle: 'Training Manager',
        worksFor: { '@type': 'Organization', name: 'Timtom Aviation Ltd', url: 'https://www.timtomaviation.com/' },
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'IPRC Kigali' },
        email: `mailto:${config.email}`,
        telephone: config.phone.replace(/\s/g, ''),
        address: { '@type': 'PostalAddress', addressLocality: 'Kigali', addressCountry: 'RW' },
        knowsLanguage: ['en', 'rw', 'fr', 'sw'],
        knowsAbout: [
          'Full-stack web development',
          'UI/UX design',
          'React',
          'Node.js',
          'Spring Boot',
          'Aviation training',
          'Digital transformation',
        ],
        sameAs: [`https://${config.github}`, `https://www.${config.linkedin.replace(/^www\./, '')}`],
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: config.name,
        inLanguage: 'en',
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfilePage',
        url: `${SITE_URL}/`,
        name: HOME_TITLE,
        mainEntity: { '@id': PERSON_ID },
      },
    ],
  };
}

/** Explicit keywords, else the tech stack, else the category. Never an empty string. */
const keywordsOf = (project) => {
  const list = [...(project.keywords || []), ...(project.tech || [])];
  if (!list.length && project.category) list.push(project.category);
  return [...new Set(list)].join(', ');
};

/** A case study: SoftwareApplication for live apps, CreativeWork otherwise, plus breadcrumbs. */
export function projectJsonLd(project, { title, description }) {
  const url = absoluteUrl(`/project/${project.slug}`);
  const live = project.links?.live;
  const work = {
    '@type': live ? 'SoftwareApplication' : 'CreativeWork',
    '@id': `${url}#work`,
    name: title,
    description,
    url,
    author: { '@id': PERSON_ID },
    creator: { '@id': PERSON_ID },
    ...(keywordsOf(project) ? { keywords: keywordsOf(project) } : {}),
    ...(project.year ? { dateCreated: String(project.year).slice(0, 4) } : {}),
    ...(live ? { applicationCategory: 'WebApplication', operatingSystem: 'Web', sameAs: live } : {}),
    ...(project.links?.github ? { codeRepository: project.links.github } : {}),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      work,
      { '@type': 'Person', '@id': PERSON_ID, name: config.name, url: `${SITE_URL}/` },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_URL}/#work` },
          { '@type': 'ListItem', position: 3, name: title, item: url },
        ],
      },
    ],
  };
}
