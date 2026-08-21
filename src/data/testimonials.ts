import type { Testimonial } from '@shared/types'

/**
 * Real client feedback goes here. The section hides itself while this array is
 * empty (spec 51) — that is deliberate. Never publish `demoTestimonials` as if
 * it were real feedback (spec 47).
 */
export const testimonials: Testimonial[] = []

/** Shape reference / layout preview only. Not rendered in production. */
export const demoTestimonials: Testimonial[] = [
  {
    id: 'demo-1',
    name: 'Client name',
    role: 'Founder',
    company: 'Company',
    quote:
      'Placeholder review text used to check the layout. Replace this entry with real feedback before launch.',
    rating: 5,
    isDemo: true,
  },
]
