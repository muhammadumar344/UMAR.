/** Collision-safe enough for client-generated records; the backend will own IDs later. */
export const createId = (prefix = 'id'): string => {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

  return `${prefix}_${random}`
}
