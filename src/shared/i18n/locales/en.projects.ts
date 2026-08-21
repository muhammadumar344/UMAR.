/** Translatable project content, keyed by project id (see src/data/projects.ts). */
export const enProjects = {
  levelup: {
    summary: 'A learning platform that turns course progress into something people finish.',
    statement: 'Learning platforms lose people at lesson three. This one was built around that.',
    overview:
      'LevelUp is a course platform where students track progress, complete lessons and keep a visible streak. The product goal was retention, so the interface is built around momentum rather than a catalogue.',
    problem:
      'Most course tools present a long list of lessons and leave motivation to the user. Drop-off happens early, and once a student loses their place they rarely come back.',
    solution:
      'A dashboard that opens on the next action instead of a menu, with progress, streaks and completion state visible at all times. Content is chunked so a session always ends on a finished unit.',
    role: 'Full-stack — data model, API, frontend architecture and interface design.',
    challenges: [
      'Keeping progress state consistent across devices without a heavy sync layer.',
      'Rendering long course structures without paying for it in load time.',
      'Designing a progress model that works for both short and multi-week courses.',
    ],
    process: [
      'Modelled courses, units and progress as separate concerns so content edits never invalidate student history.',
      'Built the REST API first, then the interface against real endpoints instead of mocks.',
      'Added optimistic updates so marking a lesson complete feels instant.',
    ],
    features: [
      'Progress tracking with streaks',
      'Role-based access for students and authors',
      'Course authoring interface',
      'Responsive lesson player',
    ],
    results: [
      { label: 'Focus', value: 'Retention-first UX' },
      { label: 'Scope', value: 'Full-stack build' },
      { label: 'Status', value: 'Shipped' },
    ],
    architecture:
      'Vue 3 SPA talking to an Express REST API over MongoDB. Progress writes are queued client-side and reconciled on reconnect.',
  },

  postapp: {
    summary: 'A social publishing app with a feed that stays fast as content grows.',
    statement: 'A feed is easy to build and hard to keep fast.',
    overview:
      'PostApp is a publishing and social feed application: users write posts, follow authors and interact in a timeline that has to stay responsive as the dataset grows.',
    problem:
      'Naive feed implementations fetch everything and re-render constantly. Performance degrades exactly when a product starts working.',
    solution:
      'Cursor-based pagination, virtualised rendering for long lists and a normalised client cache so a post updates in one place and every view reflects it.',
    role: 'Full-stack — API design, data modelling and the entire frontend.',
    challenges: [
      'Pagination that stays correct while new content arrives at the top.',
      'Keeping interaction state in sync across multiple views of the same post.',
      'Image handling that does not block the feed from rendering.',
    ],
    process: [
      'Chose cursor pagination over offset to avoid duplicate and skipped posts.',
      'Normalised entities in the store so likes and edits propagate automatically.',
      'Lazy-loaded media with explicit dimensions to stop layout shift.',
    ],
    features: [
      'Authentication and user profiles',
      'Post creation with media',
      'Follow system and personalised feed',
      'Comments and reactions',
    ],
    results: [
      { label: 'Focus', value: 'Feed performance' },
      { label: 'Scope', value: 'Full-stack build' },
      { label: 'Status', value: 'Shipped' },
    ],
    architecture:
      'Express + MongoDB API with cursor pagination, consumed by a Vue 3 frontend with a normalised Pinia cache.',
  },

  schoolfunds: {
    summary: 'Fee and payment tracking for schools, replacing spreadsheets that stopped scaling.',
    statement: 'Money records have to be right. That constraint drove every decision here.',
    overview:
      'SchoolFunds tracks student fees, payments and outstanding balances, giving administrators a live picture of what has been collected instead of a spreadsheet reconciled by hand.',
    problem:
      'Fee tracking in spreadsheets breaks down at scale: no audit trail, no permissions, and no reliable answer to who still owes what.',
    solution:
      'A relational data model with an append-only payment history, so balances are derived rather than edited, and every change stays traceable.',
    role: 'Full-stack — database schema, backend logic and admin interface.',
    challenges: [
      'Modelling partial payments, refunds and adjustments without losing history.',
      'Reporting queries that stay fast across a full academic year of records.',
      'An interface non-technical staff can use without training.',
    ],
    process: [
      'Designed the schema around immutable transactions with derived balances.',
      'Added indexed reporting queries instead of computing totals in the client.',
      'Kept the admin UI to a small number of screens with obvious actions.',
    ],
    features: [
      'Student and class records',
      'Payment history with audit trail',
      'Outstanding balance reporting',
      'Role-based admin access',
    ],
    results: [
      { label: 'Focus', value: 'Data integrity' },
      { label: 'Scope', value: 'Full-stack build' },
      { label: 'Status', value: 'Shipped' },
    ],
    architecture:
      'PostgreSQL schema with immutable payment rows and derived balances, exposed through a Node REST API to a Vue admin client.',
  },

  ecobazar: {
    summary: 'An organic marketplace storefront built for browsing and conversion.',
    statement: 'A store is a conversion funnel wearing a catalogue costume.',
    overview:
      'EcoBazar is an e-commerce storefront for organic products, covering catalogue browsing, filtering, cart and checkout flow.',
    problem:
      'Product discovery is where most storefronts lose the sale — slow filters, unclear categories and a cart that hides the next step.',
    solution:
      'Instant client-side filtering over a paginated catalogue, a persistent cart and a checkout flow that always shows what happens next.',
    role: 'Frontend — architecture, interface and API integration.',
    challenges: [
      'Filtering large catalogues without a round trip on every click.',
      'Cart state that survives refreshes and navigation.',
      'A grid that stays readable from wide desktop down to small phones.',
    ],
    process: [
      'Split catalogue data from filter state so filtering never refetches.',
      'Persisted the cart locally with a service layer ready to move server-side.',
      'Built the product grid mobile-first, then expanded upward.',
    ],
    features: [
      'Category and attribute filtering',
      'Product detail pages',
      'Persistent cart',
      'Checkout flow',
    ],
    results: [
      { label: 'Focus', value: 'Conversion flow' },
      { label: 'Scope', value: 'Frontend build' },
      { label: 'Status', value: 'Shipped' },
    ],
    architecture: '',
  },

  gymate: {
    summary: 'A training tracker that makes logging a workout faster than skipping it.',
    statement: 'If logging a set takes more than a few seconds, nobody logs it.',
    overview:
      'Gymate is a workout tracker built around speed of entry: plan a session, log sets between exercises and watch progression over time.',
    problem:
      'Fitness apps ask for too much input at the exact moment the user is least willing to give it — mid-workout, one-handed, in a hurry.',
    solution:
      'Entry defaults to the last session, so a set is one tap. Everything else — history, charts, planning — sits behind that fast path.',
    role: 'Full-stack — product design, API and frontend.',
    challenges: [
      'Making the primary input reachable one-handed on a phone.',
      'Progression tracking that stays meaningful across changing routines.',
      'Working offline in a gym with unreliable signal.',
    ],
    process: [
      'Designed the logging screen first and built the rest of the product around it.',
      'Cached the active session locally so a dropped connection never loses a set.',
      'Kept charts to the two questions people actually ask: am I lifting more, and am I showing up.',
    ],
    features: [
      'Workout planning and templates',
      'Fast set logging with smart defaults',
      'Progress history and charts',
      'Offline-tolerant sessions',
    ],
    results: [
      { label: 'Focus', value: 'Speed of input' },
      { label: 'Scope', value: 'Full-stack build' },
      { label: 'Status', value: 'In progress' },
    ],
    architecture: '',
  },
}
