/**
 * The facts of the resume. Sentences are under `resume` in the message files.
 *
 * This page is public, so a phone number, a home address and the name of a
 * school do not belong here.
 */
export const resume = {
  name: 'Muhammadumar Sirojiddinov',

  links: [
    { icon: 'github', label: 'GitHub', url: 'https://github.com/muhammadumar344' },
    {
      icon: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/muhammadumar-sirojiddinov-878057373',
    },
  ],

  /** Ids of the works made for real use, newest first. Concepts are not listed. */
  works: ['lumocrm', 'schoolfunds', 'mebel', 'unitedoils', 'levelup', 'postapp', 'ecobazar'],

  skills: [
    {
      key: 'frontend',
      items: [
        'HTML',
        'CSS',
        'JavaScript',
        'TypeScript',
        'Vue.js',
        'React',
        'Tailwind CSS',
        'Bootstrap',
        'Three.js',
      ],
    },
    { key: 'backend', items: ['Node.js', 'Express', 'REST API', 'Socket.IO', 'JWT'] },
    { key: 'database', items: ['MongoDB', 'PostgreSQL', 'Firebase'] },
    { key: 'tools', items: ['Git', 'GitHub', 'GitLab', 'Figma', 'Postman', 'Cloudinary'] },
  ],

  languages: ['uz', 'en'],
} as const

/** The same resume on paper, one file for each language. */
export const resumeFile = (locale: string): string => `/rezyume/umar-rezyume-${locale}.pdf`
