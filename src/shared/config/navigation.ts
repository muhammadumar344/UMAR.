export interface NavItem {
  /** i18n key under `nav`. */
  key: string
  to: string
}

/** Primary navigation (spec 9). Labels are resolved per locale. */
export const navItems: NavItem[] = [
  { key: 'home', to: '/' },
  { key: 'work', to: '/work' },
  { key: 'videos', to: '/videos' },
  { key: 'services', to: '/services' },
  { key: 'about', to: '/about' },
  { key: 'resume', to: '/resume' },
  { key: 'contact', to: '/contact' },
]
