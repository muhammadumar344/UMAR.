import type { Skill, SkillCategory } from '@shared/types'

export const skillCategories: SkillCategory[] = ['Frontend', 'Backend', 'Database', 'Tools', 'AI']

/**
 * Which technologies to show and how to group them. The client-value sentence
 * for each lives in `skills.items.<id>` in the i18n message files.
 */
export const skills: Skill[] = [
  { id: 'vue', name: 'Vue.js', category: 'Frontend', level: 'core' },
  { id: 'typescript', name: 'TypeScript', category: 'Frontend', level: 'core' },
  { id: 'javascript', name: 'JavaScript', category: 'Frontend', level: 'core' },
  { id: 'tailwind', name: 'Tailwind CSS', category: 'Frontend', level: 'core' },
  { id: 'threejs', name: 'Three.js', category: 'Frontend', level: 'strong' },
  { id: 'nodejs', name: 'Node.js', category: 'Backend', level: 'strong' },
  { id: 'express', name: 'Express', category: 'Backend', level: 'strong' },
  { id: 'rest-api', name: 'REST API', category: 'Backend', level: 'strong' },
  { id: 'mongodb', name: 'MongoDB', category: 'Database', level: 'strong' },
  { id: 'postgresql', name: 'PostgreSQL', category: 'Database', level: 'working' },
  { id: 'firebase', name: 'Firebase', category: 'Database', level: 'working' },
  { id: 'git', name: 'Git', category: 'Tools', level: 'core' },
  { id: 'vite', name: 'Vite', category: 'Tools', level: 'core' },
  { id: 'figma', name: 'Figma', category: 'Tools', level: 'working' },
  { id: 'ai-apis', name: 'AI APIs', category: 'AI', level: 'strong' },
  { id: 'ai-automation', name: 'AI Automation', category: 'AI', level: 'working' },
]
