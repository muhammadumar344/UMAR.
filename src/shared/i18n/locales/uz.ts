import type { MessageSchema } from '../types'
import { uzProjects } from './uz.projects'

/** Uzbek (Latin script) — the default locale. */
export const uz: MessageSchema = {
  projects: uzProjects,

  languages: {
    label: 'Til',
    uz: "O'zbekcha",
    ru: 'Русский',
    en: 'English',
  },

  a11y: {
    skipToContent: 'Asosiy qismga o‘tish',
    mainNav: 'Asosiy menyu',
    footerNav: 'Pastki menyu',
    openMenu: 'Menyuni ochish',
    closeMenu: 'Menyuni yopish',
    closeDialog: 'Oynani yopish',
    dismissNotification: 'Bildirishnomani yopish',
    homeLink: '{name} — bosh sahifa',
    viewCaseStudy: '{name} — loyihani ko‘rish',
    startProjectFor: '{title} — loyihani boshlash',
    loading: 'Yuklanmoqda, {percent} foiz',
    stepOf: '{total} bosqichdan {current}-si',
    filterByCategory: 'Loyihalarni turkum bo‘yicha filtrlash',
    filterSkills: 'Ko‘nikmalarni turkum bo‘yicha filtrlash',
    filterByStatus: 'So‘rovlarni holat bo‘yicha filtrlash',
    technologiesLabel: 'Men ishlaydigan texnologiyalar',
    atAGlance: 'Qisqacha',
  },

  nav: {
    home: 'Bosh sahifa',
    work: 'Ishlarim',
    services: 'Xizmatlar',
    about: 'Men haqimda',
    contact: 'Aloqa',
    startProject: 'Loyihani boshlash',
  },

  common: {
    viewMyWork: 'Ishlarimni ko‘rish',
    startProject: 'Loyihani boshlash',
    getQuote: 'Narxni bilish',
    sayHello: 'Salom yozing',
    backToHome: 'Bosh sahifaga',
    seeMyWork: 'Ishlarimni ko‘ring',
    close: 'Yopish',
    back: 'Orqaga',
    continue: 'Davom etish',
    loading: 'Yuklanmoqda…',
    optional: 'Ixtiyoriy',
    downloadCv: 'CV yuklab olish',
    email: 'Email',
    viewAllWork: 'Barcha ishlar',
    cursorView: 'Ko‘rish',
    cursorOpen: 'Ochish',
    cursorNext: 'Keyingi',
  },

  hero: {
    headline: ['MEN RAQAMLI', 'MAHSULOTLAR YARATAMAN —', 'BIZNESNI OLGA SURADIGAN.'],
    accentWords: ['MAHSULOTLAR'],
    subtext:
      'Zamonaviy veb-ilovalar, interaktiv tajribalar va raqamli mahsulotlar yarataman. Frilanser dasturchi.',
    available: 'Yangi loyihalar uchun ochiqman',
    limited: 'Bandlik cheklangan',
    unavailable: 'Hozircha yangi loyiha olmayapman',
  },

  trust: {
    yearsCoding: 'Yillik tajriba',
    projectsBuilt: 'Loyiha yakunlangan',
    commitment: 'Mas’uliyat',
    available: 'Ish hududi',
    worldwide: 'Butun dunyo',
  },

  about: {
    eyebrow: 'Men haqimda qisqacha',
    pageEyebrow: 'Men haqimda',
    statement:
      'Men uchun mahsulot qanday ishlashi bilan bir qatorda, qanday his qilinishi ham muhim.',
    paragraphs: [
      'Men veb-mahsulotlarni boshidan oxirigacha quraman — foydalanuvchi ko‘radigan interfeysni ham, uni ishlab turadigan backendni ham. Ishlarimning aksariyati oddiy sayt bilan to‘laqonli ilova orasida turadi, maqsad esa doim bitta: biznes haqiqatan tayanadigan mahsulot.',
      'Frontendda Vue va TypeScript bilan ishlayman; tezlik, animatsiya va interfeysni puxta ko‘rsatadigan mayda detallarga alohida e’tibor beraman. Backendda esa mahsulot o‘sganda ham bashorat qilinadigan REST API, ma’lumot modellari va integratsiyalarni quraman.',
      'So‘nggi paytda ishlarimda interaktiv 3D va sun’iy intellekt imkoniyatlari ko‘p uchraydi — bezak uchun emas, balki mahsulotni tushunarli va tezroq qiladigan joylarda.',
    ],
    timeline: {
      '2022': {
        title: 'Dasturlashni boshladim',
        description:
          'Dastlabki HTML, CSS va JavaScript qatorlari. Hammasini qiyin yo‘l bilan o‘rgandim.',
      },
      '2023': {
        title: 'Frontend rivojlanishi',
        description:
          'Vue va TypeScriptga o‘tdim, interfeys qanday his qilinishiga ahamiyat bera boshladim.',
      },
      '2024': {
        title: 'Backend rivojlanishi',
        description:
          'Node, Express va ma’lumotlar bazasi. Foydalanuvchi ko‘rmaydigan qismni qurishni o‘rgandim.',
      },
      '2025': {
        title: 'Frilans va mahsulotlar',
        description: 'Haqiqiy mijozlar uchun haqiqiy loyihalarni to‘liq holda yetkaza boshladim.',
      },
      '2026': {
        title: 'Ilg‘or raqamli tajribalar',
        description: 'Interaktiv 3D, AI integratsiyalari va kengayishga tayyor mahsulotlar.',
      },
    },
  },

  skills: {
    eyebrow: 'Imkoniyatlar',
    title: 'Men ishlatadigan vositalar.',
    subtitle: 'Logotipi uchun emas, natija bergani uchun tanlangan.',
    all: 'Hammasi',
    categories: {
      Frontend: 'Frontend',
      Backend: 'Backend',
      Database: 'Ma’lumotlar bazasi',
      Tools: 'Vositalar',
      AI: 'AI',
    },
    items: {
      vue: 'Funksiyalar ortgani sayin ham boshqarish oson qoladigan tez interfeyslar.',
      typescript: 'Xatolarni foydalanuvchi ko‘rmasdan oldin ushlab qoladigan tiplashtirilgan kod.',
      javascript: 'Hammasining ostidagi poydevor — odat bo‘yicha emas, ongli ishlatiladi.',
      tailwind: 'Har qanday ekranda bir xil ko‘rinadigan izchil dizayn tizimi.',
      threejs: 'Telefonda ham tez yuklanadigan va silliq ishlaydigan interaktiv 3D.',
      nodejs: 'Haqiqiy yuklamaga mo‘ljallangan ishonchli backend tizimlari.',
      express: 'Boshqa dasturchi qo‘llanmasiz tushunadigan toza REST API.',
      'rest-api': 'Bashorat qilinadigan endpointlar, aniq xatolar va haqiqatga mos hujjatlar.',
      mongodb: 'Shakli hali o‘zgarib turgan mahsulotlar uchun moslashuvchan model.',
      postgresql: 'Aniqlik muhim bo‘lganda ishonsa bo‘ladigan relatsion ma’lumotlar.',
      firebase: 'Infratuzilma qurmasdan autentifikatsiya, saqlash va real vaqt ma’lumotlari.',
      git: 'Kuzatiladigan tarix, toza branchlar va orqaga qaytariladigan relizlar.',
      vite: 'Sahifa soniyaning bir qismida ochiladigan darajada sozlangan build.',
      figma: 'Dizaynni piksel aniqligida moslashuvchan interfeysga aylantirish.',
      'ai-apis': 'Mavjud mahsulotga ulangan assistentlar, aqlli qidiruv va avtomatlashtirish.',
      'ai-automation': 'Takrorlanuvchi qo‘l mehnati o‘rniga o‘zi ishlaydigan jarayon.',
    },
  },

  work: {
    eyebrow: 'Tanlangan ishlar',
    homeTitle: 'Men qurgan bir nechta loyiha.',
    homeSubtitle: 'Ishlab turgan mahsulotlar va o‘zim o‘ylab topgan konseptlar.',
    pageTitle: 'Men loyihalashtirgan, qurgan va yetkazgan ishlar.',
    pageSubtitle:
      'Haqiqiy mahsulotlar va o‘zim o‘ylab topgan konseptlar. Konseptlar alohida belgilangan. To‘liq tarixini ko‘rish uchun loyihani oching.',
    allWork: 'Barcha ishlar',
    preparing: 'Loyihalar tayyorlanmoqda.',
    emptyCategory: 'Bu turkumda hozircha ish yo‘q.',
    showAll: 'Barcha ishlarni ko‘rsatish',
  },

  project: {
    status: {
      completed: 'Yakunlangan',
      'in-progress': 'Jarayonda',
      'coming-soon': 'Tez orada',
    },
    category: {
      'Web Application': 'Veb-ilova',
      Website: 'Veb-sayt',
      'Landing Page': 'Landing sahifa',
      Backend: 'Backend',
      'AI Integration': 'AI integratsiyasi',
      '3D / Interactive': '3D / Interaktiv',
      'UI/UX Design': 'UI/UX dizayn',
    },
    overview: 'Umumiy ma’lumot',
    problem: 'Muammo',
    solution: 'Yechim',
    process: 'Qanday qurdim',
    challenges: 'Qiyinchiliklar',
    features: 'Asosiy imkoniyatlar',
    gallery: 'Ko‘rinishi',
    architecture: 'Arxitektura',
    role: 'Mening rolim',
    technologies: 'Texnologiyalar',
    outcome: 'Natija',
    nextProject: 'Keyingi loyiha',
    allWorkLink: 'Barcha ishlar',
    liveWebsite: 'Saytga o‘tish',
    github: 'GitHub',
    figma: 'Figma’da ko‘rish',
    concept: 'Konsept',
    conceptNote:
      'Bu — o‘z tashabbusim bilan qilingan konsept. Brend o‘ylab topilgan, buyurtmachi yo‘q.',
    notFoundEyebrow: 'Topilmadi',
    notFoundTitle: 'Bunday loyiha mavjud emas.',
    backToWork: 'Barcha ishlarga qaytish',
    noCaseStudy: 'Bu loyiha bo‘yicha batafsil tavsif tez orada qo‘shiladi.',
  },

  services: {
    eyebrow: 'Xizmatlar',
    title: 'Men siz uchun nima qura olaman.',
    subtitle: 'Sizga kerak natijani tanlang. Texnologiya — mening tashvishim.',
    pageTitle: 'Biznesingiz qilishi kerak bo‘lgan ishga moslab quriladi.',
    pageSubtitle: 'Har bir loyiha natijadan boshlanadi, keyin texnologiya tanlanadi.',
    empty: 'Xizmatlar ro‘yxati yakunlanmoqda.',
    from: 'boshlanadi',
    items: {
      'website-development': {
        title: 'Veb-sayt yaratish',
        description:
          'Tez yuklanadigan, qidiruvda yaxshi chiqadigan va biznesingizni munosib ko‘rsatadigan zamonaviy saytlar.',
        deliverables: [
          'Barcha qurilmalarga moslashgan',
          'SEO asoslari',
          'Tahrirlanadigan kontent yoki CMS',
        ],
      },
      'landing-pages': {
        title: 'Landing sahifalar',
        description: 'Bitta maqsad atrofida qurilgan, tashrifchini harakatga undaydigan sahifalar.',
        deliverables: ['Konversiyaga qaratilgan tuzilma', 'Analitika ulangan', 'A/B testga tayyor'],
      },
      'web-applications': {
        title: 'Veb-ilovalar',
        description:
          'Haqiqiy foydalanuvchi va ma’lumotlar bilan ishlaydigan, tez qoladigan to‘laqonli ilovalar.',
        deliverables: [
          'Autentifikatsiya va rollar',
          'Dashboard va ma’lumot ko‘rinishlari',
          'Kengayadigan arxitektura',
        ],
      },
      'backend-apis': {
        title: 'Backend va API',
        description:
          'Demolar uchun emas, haqiqiy mahsulotlar uchun qurilgan ishonchli backend va REST API.',
        deliverables: [
          'REST API loyihalash',
          'Ma’lumotlar bazasi modeli',
          'Tashqi xizmatlar integratsiyasi',
        ],
      },
      'ai-integration': {
        title: 'AI integratsiyasi',
        description:
          'Qo‘l mehnatini kamaytiradigan AI imkoniyatlari — assistentlar, aqlli qidiruv va avtomatlashtirish.',
        deliverables: [
          'LLM integratsiyasi',
          'Maxsus assistentlar',
          'Jarayonlarni avtomatlashtirish',
        ],
      },
      '3d-interactive': {
        title: '3D / Interaktiv saytlar',
        description:
          'Odamni to‘xtatib qo‘yadigan interaktiv tajribalar — tezlikni yo‘qotmagan holda.',
        deliverables: [
          'Three.js sahnalari',
          'Skroll animatsiyalari',
          'Mobil uchun zaxira ko‘rinish',
        ],
      },
    },
  },

  pricing: {
    eyebrow: 'Narxlar',
    title: 'Aniq boshlang‘ich narxlar.',
    note: 'Yakuniy narx loyihaning murakkabligiga bog‘liq.',
    mostChosen: 'Ko‘p tanlanadi',
    letsDiscuss: 'Kelishamiz',
    tiers: {
      starter: {
        name: 'Boshlang‘ich',
        tagline: 'Kichik saytlar va shaxsiy brendlar uchun.',
        features: [
          '4 tagacha sahifa',
          'Moslashuvchan dizayn',
          'Aloqa formasi',
          'Boshlang‘ich SEO',
          'Joylashtirish kiritilgan',
        ],
      },
      professional: {
        name: 'Professional',
        tagline: 'Oddiy sayt yetarli bo‘lmagan bizneslar uchun.',
        features: [
          'Boshlang‘ichdagi hamma narsa',
          'Maxsus dizayn tizimi',
          'CMS yoki admin panel',
          'API va ma’lumotlar bazasi',
          'Tezlikni optimallashtirish',
          'Ikki marta tahrir',
        ],
      },
      custom: {
        name: 'Maxsus',
        tagline: 'Murakkab ilovalar va uzoq muddatli ish uchun.',
        features: [
          'To‘laqonli veb-ilova',
          'AI yoki 3D imkoniyatlar',
          'Murakkab integratsiyalar',
          'Doimiy qo‘llab-quvvatlash',
          'Ustuvor yetkazish',
        ],
      },
    },
  },

  contact: {
    eyebrow: 'Aloqa',
    ctaEyebrow: 'Keling, birga ishlaymiz',
    ctaTitle: 'Keyingi loyiha sizniki bo‘lishi mumkin.',
    ctaSubtitle:
      'G‘oyangiz bormi? Nima ustida ishlayotganingizni yozing — uni haqiqiy mahsulotga aylantiramiz.',
    pageTitle: 'G‘oya bormi? Keling, quramiz.',
    pageSubtitle:
      'Nima ustida ishlayotganingizni yozing, men g‘oyani haqiqiy mahsulotga aylantirishga yordam beraman.',
    basedIn: 'Joylashuv',
    elsewhere: 'Ijtimoiy tarmoqlar',
    haveProject: 'Loyihangiz to‘liq tayyormi?',
    form: {
      name: 'Ism',
      namePlaceholder: 'Ismingiz',
      email: 'Email',
      emailPlaceholder: "siz{'@'}kompaniya.com",
      message: 'Xabar',
      messagePlaceholder: 'Nima ustida ishlayapsiz?',
      send: 'Xabar yuborish',
      sent: 'Rahmat — tez orada bog‘lanaman.',
      successToast: 'Xabar yuborildi. Tez orada javob beraman.',
    },
  },

  request: {
    steps: {
      type: { title: 'Nima qurmoqchisiz?', subtitle: 'Eng mos variantni tanlang.' },
      budget: {
        title: 'Byudjetingiz qanday?',
        subtitle: 'Taxminiy oraliq ham yetarli — hajmni to‘g‘ri baholashga yordam beradi.',
      },
      deadline: {
        title: 'Qachon kerak?',
        subtitle: 'Realistik muddat — realistik baho.',
      },
      details: {
        title: 'Loyiha haqida gapiring.',
        subtitle: 'Qancha ko‘p ma’lumot bo‘lsa, javobim shuncha aniq bo‘ladi.',
      },
      contact: {
        title: 'Siz bilan qanday bog‘lanay?',
        subtitle: 'Odatda bir kun ichida shaxsan javob beraman.',
      },
    },
    projectType: {
      website: { label: 'Veb-sayt', description: 'Biznesingizni ifodalaydigan sayt.' },
      'landing-page': {
        label: 'Landing sahifa',
        description: 'Bitta sahifa, bitta maqsad, natijaga qaratilgan.',
      },
      'web-app': { label: 'Veb-ilova', description: 'Akkauntlar, ma’lumot va real funksiya.' },
      backend: { label: 'Backend', description: 'API, ma’lumotlar bazasi va integratsiyalar.' },
      'ai-integration': {
        label: 'AI integratsiyasi',
        description: 'Assistentlar va avtomatlashtirish.',
      },
      '3d-website': { label: '3D sayt', description: 'Interaktiv, animatsiyali tajribalar.' },
      other: { label: 'Boshqa narsa', description: 'Nima rejangiz borligini yozing.' },
    },
    budget: {
      'under-100': '$100 dan kam',
      '100-250': '$100 – $250',
      '250-500': '$250 – $500',
      '500-1000': '$500 – $1000',
      '1000-plus': '$1000+',
    },
    deadline: {
      asap: 'Imkon qadar tez',
      '1-week': '1 hafta',
      '2-4-weeks': '2 – 4 hafta',
      '1-2-months': '1 – 2 oy',
      flexible: 'Muddat cheklanmagan',
    },
    fields: {
      description: 'Loyiha tavsifi',
      descriptionPlaceholder:
        'Nima qurmoqchisiz, u kim uchun va muvaffaqiyat siz uchun nimani anglatadi?',
      reference: 'Namuna sayt',
      referencePlaceholder: 'Sizga yoqqan sayt (ixtiyoriy)',
      additional: 'Qo‘shimcha',
      additionalPlaceholder: 'Integratsiyalar, muddatlar, mavjud kod, cheklovlar… (ixtiyoriy)',
      name: 'Ism',
      namePlaceholder: 'Ismingiz',
      email: 'Email',
      emailPlaceholder: "siz{'@'}kompaniya.com",
      messenger: 'Telegram / WhatsApp',
      messengerPlaceholder: "{'@'}username (ixtiyoriy)",
      company: 'Kompaniya',
      companyPlaceholder: 'Ixtiyoriy',
    },
    submit: 'So‘rovni yuborish',
    validation: {
      projectType: 'Sizga eng mos variantni tanlang.',
      budget: 'Taxminiy oraliq ham yetarli.',
      deadline: 'Taxminan qachon kerakligini belgilang.',
      description: 'Bir-ikki jumla ham aniq javob berishimga yordam beradi.',
      referenceUrl: 'Bu veb-manzilga o‘xshamayapti.',
      name: 'Sizni qanday atay?',
      email: 'Javob berishim uchun to‘g‘ri email kerak.',
      message: 'Bir-ikki jumla boshlash uchun yetarli.',
    },
    success: {
      title: 'So‘rov yuborildi',
      subtitle: 'Rahmat. Loyihangizni ko‘rib chiqib, tez orada javob beraman.',
      toast: 'Loyiha so‘rovi yuborildi.',
      project: 'Loyiha',
      budget: 'Byudjet',
      timeline: 'Muddat',
      replyTo: 'Javob uchun',
    },
    genericError: 'Nimadir xato ketdi.',
  },

  admin: {
    eyebrow: 'Admin',
    title: 'Loyiha so‘rovlari',
    subtitle: 'Jami {count} ta so‘rov.',
    all: 'Hammasi',
    loading: 'So‘rovlar yuklanmoqda…',
    empty: 'Hozircha so‘rov yo‘q. Formadan kelgan so‘rovlar shu yerda chiqadi.',
    emptyStatus: 'Bu holatda so‘rov yo‘q.',
    unspecified: 'Ko‘rsatilmagan',
    unlock: {
      title: 'Admin kirish',
      subtitle: 'Kelgan loyiha so‘rovlarini ko‘rish uchun admin parolini kiriting.',
      password: 'Parol',
      submit: 'Kirish',
      wrong: 'Parol noto‘g‘ri.',
      offline: 'Serverga ulanib bo‘lmadi.',
      lock: 'Chiqish',
    },
    detailTitle: 'So‘rov tafsiloti',
    status: {
      new: 'Yangi',
      pending: 'Kutilmoqda',
      'in-progress': 'Jarayonda',
      completed: 'Yakunlangan',
      cancelled: 'Bekor qilingan',
    },
    fields: {
      client: 'Mijoz',
      email: 'Email',
      messenger: 'Messenjer',
      company: 'Kompaniya',
      project: 'Loyiha',
      budget: 'Byudjet',
      deadline: 'Muddat',
      created: 'Yaratilgan',
      description: 'Tavsif',
      reference: 'Namuna',
      additional: 'Qo‘shimcha talablar',
      status: 'Holat',
    },
  },

  publish: {
    prompt: 'Bu loyiha portfolioga qo‘shilsinmi?',
    promptBody:
      'So‘rov yakunlandi. Ommaviy tavsifni to‘ldiring — loyiha «Ishlarim» bo‘limida chiqadi.',
    title: 'Portfolioga joylash',
    subtitle: 'Bu yerdagi hamma narsa ommaga ko‘rinadi. Kerak bo‘lmasa, bo‘sh qoldiring.',
    later: 'Hozir emas',
    start: 'Portfolioga qo‘shish',
    submit: 'Loyihani joylash',
    published: 'Portfolioga joylandi.',
    alreadyPublished: 'Allaqachon portfolioda',
    unpublish: 'Portfoliodan olib tashlash',
    unpublished: 'Portfoliodan olib tashlandi.',
    localeNote: '{language} tilida yozilgan. Barcha tillarda shu holicha ko‘rinadi.',
    sections: { basics: 'Asosiy', story: 'Tavsif', links: 'Havolalar' },
    fields: {
      name: 'Loyiha nomi',
      namePlaceholder: 'masalan, Dental Booking',
      slug: 'Havola',
      slugHint: 'Bo‘sh qoldirsangiz, nomdan hosil qilinadi.',
      category: 'Turkum',
      year: 'Yil',
      technologies: 'Texnologiyalar',
      technologiesHint: 'Vergul bilan ajrating.',
      cover: 'Muqova rasmi havolasi',
      coverHint: 'Bo‘sh qoldirsangiz, avtomatik muqova ishlatiladi.',
      live: 'Sayt manzili',
      repo: 'Repozitoriy',
      featured: 'Bosh sahifada ko‘rsatilsin',
      summary: 'Qisqa tavsif',
      summaryPlaceholder: 'Karta uchun bir qator.',
      statement: 'Ochilish jumlasi',
      overview: 'Umumiy ma’lumot',
      problem: 'Muammo',
      solution: 'Yechim',
      role: 'Mening rolim',
      challenges: 'Qiyinchiliklar',
      process: 'Qanday qurdim',
      features: 'Asosiy imkoniyatlar',
      results: 'Natija',
      resultsHint: `Har qatorda «Nomi {'|'} Qiymati» ko‘rinishida.`,
      architecture: 'Arxitektura',
      listHint: 'Har biri yangi qatordan.',
    },
    validation: {
      name: 'Loyihaga nom bering.',
      summary: 'Karta uchun bir qatorli tavsif kerak.',
      slugTaken: 'Bu havola allaqachon band.',
    },
  },
  footer: {
    rights: '© {year} {name}. Barcha huquqlar himoyalangan.',
    builtWith: 'Vue + TypeScript yordamida ishlab chiqilgan.',
  },

  notFound: {
    eyebrow: '404',
    title: 'Sahifa topilmadi',
    subtitle: 'Bunday sahifa mavjud emas. Bosh sahifaga qayting.',
  },
}
