export interface Testimonial {
  id: string
  name: string
  role: string
  company: string
  avatar?: string
  quote: string
  rating: 1 | 2 | 3 | 4 | 5
  /**
   * True when the entry is placeholder content. Demo testimonials are never
   * rendered as if they were real client feedback (spec 47).
   */
  isDemo: boolean
}
