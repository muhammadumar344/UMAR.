import type { Certificate } from '@shared/types'

/**
 * The certificates that come with the site. More can be added in the admin
 * panel. One without a picture is shown as a line of text.
 */
const certificate = (
  id: string,
  title: string,
  issuer: string,
  date: string,
  image = '',
): Certificate => ({ id, title, issuer, date, image, link: '', createdAt: '' })

export const certificates: Certificate[] = [
  certificate(
    'claude-101',
    'Claude 101',
    'Claude Academy',
    '2026-12-22',
    '/certificates/claude-101-1194.webp',
  ),
  certificate('web-star-backend', 'Backend Development', 'Web Star IT Academy', '2025'),
  certificate('web-star-frontend', 'Frontend Development', 'Web Star IT Academy', '2023'),
  certificate('web-star-kids', 'Kids', 'Web Star IT Academy', '2022'),
]
