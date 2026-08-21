export type SkillCategory = 'Frontend' | 'Backend' | 'Database' | 'Tools' | 'AI'

export type SkillLevel = 'core' | 'strong' | 'working'

/** Description comes from `skills.items.<id>`; the product name is not translated. */
export interface Skill {
  id: string
  name: string
  category: SkillCategory
  level: SkillLevel
}
