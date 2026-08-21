import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** i18n key for the page title. Omit on routes that set their own head. */
    titleKey?: string
    /** i18n key for the meta description (spec 37). */
    descriptionKey?: string
    requiresAuth?: boolean
    /** 'blank' drops the navbar/footer chrome for focused flows. */
    layout?: 'default' | 'blank'
  }
}
