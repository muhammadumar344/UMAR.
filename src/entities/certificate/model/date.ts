import { formatDate } from '@shared/lib/format'
import { localeMeta, type Locale } from '@shared/i18n'

/** "2026-12-22" -> "22-dek, 2026". A bare year stays a year, a month gets no day. */
export const formatCertificateDate = (date: string, locale: string): string => {
  if (date.length === 4) return date

  const { tag } = localeMeta[locale as Locale]
  if (date.length === 7) {
    return new Intl.DateTimeFormat(tag, { month: 'long', year: 'numeric' }).format(
      new Date(`${date}-15`),
    )
  }
  return formatDate(date, tag)
}
