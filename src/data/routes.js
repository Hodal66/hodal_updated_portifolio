import { projects } from './config';
import { withFeaturedProjects } from './featuredProjects';

/** One place for the public base URL, so a domain move is a one-line change. */
export const SITE_URL = 'https://hodalmuheto.zebracode.app';

/** Public pages that are pre-rendered to static HTML and listed in the sitemap. */
export function prerenderRoutes() {
  const list = withFeaturedProjects(projects);
  return ['/', ...list.map((p) => `/project/${p.slug}`)];
}
