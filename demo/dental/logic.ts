/**
 * Everything the page decides, with no DOM in it. Prices and slots belong to an
 * invented clinic.
 */
export type Symptom = 'cold' | 'constant' | 'broken' | 'gum' | 'color' | 'missing'

export type ToothKind = 'incisor' | 'canine' | 'premolar' | 'molar' | 'wisdom'

export interface Recommendation {
  service: string
  detail: string
  /** So‘m. */
  from: number
  to: number
  minutes: number
}

export const symptoms: { id: Symptom; label: string }[] = [
  { id: 'cold', label: 'Sovuq yoki shirindan zirqiraydi' },
  { id: 'constant', label: 'Tinmay og‘riydi' },
  { id: 'broken', label: 'Singan yoki uchgan' },
  { id: 'gum', label: 'Milki qonaydi' },
  { id: 'color', label: 'Rangi o‘zgargan' },
  { id: 'missing', label: 'Bu tish yo‘q' },
]

/** FDI numbering: the first digit is the quadrant, the second the position. */
export const toothKind = (tooth: number): ToothKind => {
  const position = tooth % 10
  if (position <= 2) return 'incisor'
  if (position === 3) return 'canine'
  if (position <= 5) return 'premolar'
  return position === 8 ? 'wisdom' : 'molar'
}

const quadrantNames = ['', 'Yuqori o‘ng', 'Yuqori chap', 'Pastki chap', 'Pastki o‘ng']
const positionNames = [
  '',
  'markaziy kurak tish',
  'yon kurak tish',
  'qoziq tish',
  'birinchi kichik oziq tish',
  'ikkinchi kichik oziq tish',
  'birinchi katta oziq tish',
  'ikkinchi katta oziq tish',
  'aql tishi',
]

export const toothName = (tooth: number): string =>
  `${quadrantNames[Math.floor(tooth / 10)]}, ${positionNames[tooth % 10]}`

const checkup: Recommendation = {
  service: 'Ko‘rik',
  detail: 'Shifokor ko‘radi, rentgen oladi va nima qilish kerakligini aytadi.',
  from: 100_000,
  to: 100_000,
  minutes: 40,
}

export const recommend = (tooth: number, symptom: Symptom): Recommendation => {
  const kind = toothKind(tooth)
  const isFront = kind === 'incisor' || kind === 'canine'

  switch (symptom) {
    case 'cold':
      return {
        service: 'Kariesni davolash',
        detail: 'Zararlangan joy tozalanadi va tish rangidagi plomba qo‘yiladi.',
        from: isFront ? 400_000 : 350_000,
        to: isFront ? 650_000 : 600_000,
        minutes: 60,
      }

    case 'constant':
      if (kind === 'wisdom') {
        return {
          service: 'Aql tishini olish',
          detail: 'Og‘riqsizlantirib olinadi. Ertasi kuni holingizni so‘raymiz.',
          from: 400_000,
          to: 900_000,
          minutes: 60,
        }
      }
      return {
        service: 'Kanal davolash',
        detail: 'Asab olinadi, kanallar mikroskop ostida tozalanib yopiladi.',
        // More roots, more work.
        from: kind === 'molar' ? 900_000 : kind === 'premolar' ? 700_000 : 500_000,
        to: kind === 'molar' ? 1_400_000 : kind === 'premolar' ? 1_000_000 : 800_000,
        minutes: kind === 'molar' ? 90 : 60,
      }

    case 'broken':
      return isFront
        ? {
            service: 'Estetik restavratsiya',
            detail: 'Tish shakli bir qabulda qayta tiklanadi, rangi qo‘shnisiga moslanadi.',
            from: 600_000,
            to: 900_000,
            minutes: 90,
          }
        : {
            service: 'Toj qo‘yish',
            detail: 'Tish toj bilan qoplanadi. Ikki marta kelasiz: o‘lchov va o‘rnatish.',
            from: 1_200_000,
            to: 2_200_000,
            minutes: 60,
          }

    case 'gum':
      return {
        service: 'Professional tozalash',
        detail: 'Milk ostidagi tosh olinadi. Qonash odatda bir hafta ichida to‘xtaydi.',
        from: 350_000,
        to: 500_000,
        minutes: 60,
      }

    case 'color':
      return isFront
        ? {
            service: 'Oqartirish',
            detail: 'Avval tozalanadi, keyin rang 3–4 pog‘ona ochiladi.',
            from: 1_500_000,
            to: 1_800_000,
            minutes: 90,
          }
        : checkup

    case 'missing':
      // Many people never grow wisdom teeth, or had them out. Nothing to replace.
      return kind === 'wisdom'
        ? {
            ...checkup,
            detail: 'Aql tishining yo‘qligi odatiy hol, o‘rnini to‘ldirish shart emas.',
          }
        : {
            service: 'Implant',
            detail: 'Implant qo‘yiladi, u bitib ketgach ustiga toj o‘rnatiladi.',
            from: 5_000_000,
            to: 8_000_000,
            minutes: 90,
          }
  }
}

const OPENS = 9
const CLOSES = 19

const dayStart = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

/**
 * Hours still free on a given day. The clinic is invented, so "taken" hours come
 * from the date itself: the same day always shows the same gaps.
 */
export const freeSlots = (date: Date, now: Date): string[] => {
  const start = dayStart(date)
  if (date.getDay() === 0 || start < dayStart(now)) return []

  const seed = date.getDate() * 7 + date.getMonth() * 3
  // Leave an hour to get there.
  const earliest = now.getTime() + 60 * 60 * 1000
  const slots: string[] = []

  for (let half = OPENS * 2; half < CLOSES * 2; half += 1) {
    const time = start + half * 30 * 60 * 1000
    if (time < earliest) continue
    if ((half * 5 + seed) % 7 < 3) continue
    slots.push(`${String(Math.floor(half / 2)).padStart(2, '0')}:${half % 2 ? '30' : '00'}`)
  }

  return slots
}

export const formatSum = (value: number): string =>
  `${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`

export const formatRange = ({ from, to }: Recommendation): string =>
  from === to ? formatSum(from) : `${formatSum(from).replace(' so‘m', '')} – ${formatSum(to)}`
