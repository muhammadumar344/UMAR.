import type { Project } from '@shared/types'

/**
 * Project structure: which projects exist, their technologies, links and status.
 *
 * All prose — summary, case study, challenges, results — lives in the i18n
 * message files under `projects.<id>` (see src/shared/i18n/locales/).
 *
 * TODO(umar): add real cover images to /public/projects/ and point `cover.src`
 * at them; cards fall back to a generated gradient while `src` is ''. Fill in
 * `liveUrl` / `repoUrl` where they exist — buttons stay hidden while empty.
 */
export const projects: Project[] = [
  {
    id: 'levelup',
    slug: 'levelup',
    name: 'LevelUp',
    category: 'Web Application',
    year: '2025',
    status: 'completed',
    technologies: ['Vue', 'TypeScript', 'Node.js', 'MongoDB', 'Tailwind'],
    featured: true,
    hasCaseStudy: true,
    cover: { src: '', alt: 'LevelUp' },
    gallery: [],
    source: 'static',
  },
  {
    id: 'postapp',
    slug: 'postapp',
    name: 'PostApp',
    category: 'Web Application',
    year: '2025',
    status: 'completed',
    technologies: ['Vue', 'TypeScript', 'Express', 'MongoDB'],
    featured: true,
    hasCaseStudy: true,
    cover: { src: '', alt: 'PostApp' },
    gallery: [],
    source: 'static',
  },
  {
    id: 'schoolfunds',
    slug: 'schoolfunds',
    name: 'SchoolFunds',
    category: 'Web Application',
    year: '2024',
    status: 'completed',
    technologies: ['Vue', 'TypeScript', 'Node.js', 'PostgreSQL'],
    featured: true,
    hasCaseStudy: true,
    cover: { src: '', alt: 'SchoolFunds' },
    gallery: [],
    source: 'static',
  },
  {
    id: 'ecobazar',
    slug: 'ecobazar',
    name: 'EcoBazar',
    category: 'Website',
    year: '2024',
    status: 'completed',
    technologies: ['Vue', 'TypeScript', 'Tailwind', 'REST API'],
    featured: true,
    hasCaseStudy: true,
    cover: { src: '', alt: 'EcoBazar' },
    gallery: [],
    source: 'static',
  },
  {
    id: 'gymate',
    slug: 'gymate',
    name: 'Gymate',
    category: 'Web Application',
    year: '2026',
    status: 'in-progress',
    technologies: ['Vue', 'TypeScript', 'Node.js', 'MongoDB'],
    featured: true,
    hasCaseStudy: true,
    cover: { src: '', alt: 'Gymate' },
    gallery: [],
    source: 'static',
  },
]

/** Technologies shown in the infinite marquee (spec 14). Brand names, untranslated. */
export const marqueeTechnologies: string[] = [
  'Vue.js',
  'TypeScript',
  'Node.js',
  'MongoDB',
  'PostgreSQL',
  'Three.js',
  'Tailwind',
  'Express',
  'Firebase',
  'Git',
]
