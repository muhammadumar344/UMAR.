import type { MessageSchema } from '../types'

/** Uzbek project content, keyed by project id. */
export const uzProjects: MessageSchema['projects'] = {
  levelup: {
    summary: 'Kursdagi progressni oxiriga yetkaziladigan jarayonga aylantiruvchi platforma.',
    statement:
      'O‘quv platformalari odamlarni uchinchi darsda yo‘qotadi. Bu loyiha aynan shuni hal qiladi.',
    overview:
      'LevelUp — talabalar progressni kuzatib, darslarni yakunlab, ketma-ketlikni saqlaydigan kurs platformasi. Maqsad — foydalanuvchini ushlab qolish, shuning uchun interfeys katalog emas, harakat atrofida qurilgan.',
    problem:
      'Ko‘pchilik kurs vositalari uzun darslar ro‘yxatini ko‘rsatadi va motivatsiyani foydalanuvchining o‘ziga qoldiradi. Odamlar erta tashlab ketadi va joyini yo‘qotgach, kamdan-kam qaytadi.',
    solution:
      'Menyu emas, keyingi qadam bilan ochiladigan dashboard: progress, ketma-ketlik va yakunlanganlik doim ko‘rinib turadi. Kontent bo‘laklarga bo‘lingan, shuning uchun har bir mashg‘ulot tugallangan bo‘lim bilan yakunlanadi.',
    role: 'Full-stack — ma’lumot modeli, API, frontend arxitekturasi va interfeys dizayni.',
    challenges: [
      'Og‘ir sinxronizatsiya qatlamisiz progressni barcha qurilmalarda bir xil saqlash.',
      'Uzun kurs tuzilmalarini yuklanish tezligini yo‘qotmasdan ko‘rsatish.',
      'Ham qisqa, ham ko‘p haftalik kurslarga mos progress modelini loyihalash.',
    ],
    process: [
      'Kurs, bo‘lim va progressni alohida modellashtirdim — kontent tahriri talaba tarixini buzmaydi.',
      'Avval REST API ni qurdim, keyin interfeysni mock emas, haqiqiy endpointlarga bog‘ladim.',
      'Optimistik yangilanish qo‘shdim — darsni yakunlash bir zumda his qilinadi.',
    ],
    features: [
      'Ketma-ketlik bilan progress kuzatuvi',
      'Talaba va muallif uchun rolga asoslangan kirish',
      'Kurs yaratish interfeysi',
      'Moslashuvchan dars pleyeri',
    ],
    results: [
      { label: 'Yo‘nalish', value: 'Ushlab qolishga qaratilgan UX' },
      { label: 'Hajm', value: 'Full-stack loyiha' },
      { label: 'Holat', value: 'Yakunlangan' },
    ],
    architecture:
      'Vue 3 SPA MongoDB ustidagi Express REST API bilan ishlaydi. Progress yozuvlari klientda navbatga qo‘yilib, ulanish tiklanganda sinxronlanadi.',
  },

  postapp: {
    summary: 'Kontent ortgani sayin ham tez qoladigan lentali ijtimoiy nashr ilovasi.',
    statement: 'Lentani qurish oson, uni tez saqlab qolish qiyin.',
    overview:
      'PostApp — foydalanuvchilar post yozadigan, mualliflarga obuna bo‘ladigan va ma’lumot hajmi o‘sgani sayin ham tez qoladigan lentada muloqot qiladigan ilova.',
    problem:
      'Oddiy lenta yechimlari hamma narsani yuklaydi va doimiy qayta chizadi. Tezlik esa aynan mahsulot ishlay boshlaganda pasayadi.',
    solution:
      'Kursorga asoslangan sahifalash, uzun ro‘yxatlar uchun virtualizatsiya va normallashtirilgan klient keshi — post bir joyda yangilanadi va barcha ko‘rinishlarda aks etadi.',
    role: 'Full-stack — API loyihalash, ma’lumot modeli va butun frontend.',
    challenges: [
      'Tepadan yangi kontent kelayotganda ham to‘g‘ri qoladigan sahifalash.',
      'Bir postning bir nechta ko‘rinishida holatni sinxron saqlash.',
      'Lentaning chizilishini to‘xtatmaydigan rasm yuklash.',
    ],
    process: [
      'Takroriy va tushib qolgan postlarga yo‘l qo‘ymaslik uchun offset emas, kursor sahifalashni tanladim.',
      'Storeda entitilarni normallashtirdim — layk va tahrirlar o‘zi tarqaladi.',
      'Mediani aniq o‘lchamlar bilan kechiktirib yukladim, shunda sahifa sakramaydi.',
    ],
    features: [
      'Autentifikatsiya va foydalanuvchi profillari',
      'Media bilan post yaratish',
      'Obuna tizimi va shaxsiy lenta',
      'Izohlar va reaksiyalar',
    ],
    results: [
      { label: 'Yo‘nalish', value: 'Lenta tezligi' },
      { label: 'Hajm', value: 'Full-stack loyiha' },
      { label: 'Holat', value: 'Yakunlangan' },
    ],
    architecture:
      'Kursor sahifalashli Express + MongoDB API, normallashtirilgan Pinia keshli Vue 3 frontend bilan ishlaydi.',
  },

  schoolfunds: {
    summary: 'Maktablar uchun to‘lov va qarzdorlik hisobi — kengaymay qolgan jadvallar o‘rniga.',
    statement: 'Pul yozuvlari aniq bo‘lishi shart. Shu cheklov barcha qarorlarni belgiladi.',
    overview:
      'SchoolFunds o‘quvchilar to‘lovlari, tushumlar va qarzdorlikni kuzatadi va ma’muriyatga qo‘lda solishtiriladigan jadval o‘rniga jonli manzarani beradi.',
    problem:
      'Jadvaldagi to‘lov hisobi hajm oshgach buziladi: o‘zgarishlar tarixi yo‘q, huquqlar yo‘q va «kim qancha qarzdor» degan savolga ishonchli javob yo‘q.',
    solution:
      'Faqat qo‘shiladigan to‘lov tarixiga ega relatsion model: balans tahrirlanmaydi, balki hisoblanadi va har bir o‘zgarish kuzatiladi.',
    role: 'Full-stack — ma’lumotlar bazasi sxemasi, backend mantiqi va admin interfeysi.',
    challenges: [
      'Qisman to‘lov, qaytarish va tuzatishlarni tarixni yo‘qotmasdan modellashtirish.',
      'Butun o‘quv yili yozuvlarida ham tez ishlaydigan hisobot so‘rovlari.',
      'Texnik bo‘lmagan xodim o‘rgatishsiz ishlata oladigan interfeys.',
    ],
    process: [
      'Sxemani o‘zgarmas tranzaksiyalar va hisoblanadigan balans atrofida qurdim.',
      'Jamlamani klientda hisoblash o‘rniga indekslangan hisobot so‘rovlarini qo‘shdim.',
      'Admin interfeysini kam sonli, tushunarli amalli ekranlar bilan cheklab qo‘ydim.',
    ],
    features: [
      'O‘quvchi va sinf yozuvlari',
      'Kuzatiladigan to‘lov tarixi',
      'Qarzdorlik hisoboti',
      'Rolga asoslangan admin kirish',
    ],
    results: [
      { label: 'Yo‘nalish', value: 'Ma’lumot ishonchliligi' },
      { label: 'Hajm', value: 'Full-stack loyiha' },
      { label: 'Holat', value: 'Yakunlangan' },
    ],
    architecture:
      'O‘zgarmas to‘lov yozuvlari va hisoblanadigan balansli PostgreSQL sxemasi Node REST API orqali Vue admin klientiga uzatiladi.',
  },

  ecobazar: {
    summary: 'Ko‘rish va sotib olishga moslab qurilgan organik mahsulotlar do‘koni.',
    statement: 'Do‘kon — katalog kiyimidagi konversiya yo‘li.',
    overview:
      'EcoBazar — organik mahsulotlar uchun onlayn do‘kon: katalogni ko‘rish, filtrlash, savat va buyurtma jarayoni.',
    problem:
      'Ko‘pchilik do‘konlar savdoni aynan mahsulot izlash bosqichida yo‘qotadi — sekin filtr, noaniq turkumlar va keyingi qadamni yashiradigan savat.',
    solution:
      'Sahifalangan katalog ustida bir zumda ishlaydigan filtr, saqlanadigan savat va keyingi qadam doim ko‘rinib turadigan buyurtma jarayoni.',
    role: 'Frontend — arxitektura, interfeys va API integratsiyasi.',
    challenges: [
      'Har bosishda serverga murojaat qilmasdan katta katalogni filtrlash.',
      'Sahifa yangilangandan keyin ham saqlanadigan savat holati.',
      'Keng ekrandan kichik telefongacha o‘qilishi qulay tarmoq.',
    ],
    process: [
      'Katalog ma’lumotini filtr holatidan ajratdim — filtrlash qayta so‘rov yubormaydi.',
      'Savatni lokal saqladim, servis qatlami esa serverga o‘tishga tayyor.',
      'Mahsulot tarmog‘ini avval mobil uchun qurdim, keyin kengaytirdim.',
    ],
    features: [
      'Turkum va xususiyat bo‘yicha filtr',
      'Mahsulot sahifalari',
      'Saqlanadigan savat',
      'Buyurtma jarayoni',
    ],
    results: [
      { label: 'Yo‘nalish', value: 'Konversiya jarayoni' },
      { label: 'Hajm', value: 'Frontend loyiha' },
      { label: 'Holat', value: 'Yakunlangan' },
    ],
    architecture: '',
  },

  gymate: {
    summary: 'Mashg‘ulotni yozib qo‘yish tashlab ketishdan tezroq bo‘lgan trening kuzatuvchisi.',
    statement:
      'Agar bitta yondashuvni yozish bir necha soniyadan ko‘p vaqt olsa, hech kim yozmaydi.',
    overview:
      'Gymate — kiritish tezligi atrofida qurilgan mashg‘ulot kuzatuvchisi: mashg‘ulotni rejalashtiring, mashqlar orasida yondashuvlarni yozing va o‘sishni kuzating.',
    problem:
      'Fitnes ilovalari foydalanuvchidan aynan u eng kam xohlagan paytda ko‘p ma’lumot so‘raydi — mashg‘ulot o‘rtasida, bir qo‘lda, shoshib.',
    solution:
      'Kiritish oxirgi mashg‘ulotdan avtomatik to‘ldiriladi, shuning uchun yondashuv bir teginish. Qolgani — tarix, grafiklar, rejalashtirish — shu tez yo‘lning orqasida.',
    role: 'Full-stack — mahsulot dizayni, API va frontend.',
    challenges: [
      'Asosiy kiritishni telefonda bir qo‘lda yetadigan qilib joylashtirish.',
      'Rejim o‘zgarganda ham ma’noli qoladigan o‘sish kuzatuvi.',
      'Aloqa yomon zalda oflayn ishlash.',
    ],
    process: [
      'Avval yozib qo‘yish ekranini loyihalashtirdim, qolgan mahsulotni uning atrofida qurdim.',
      'Faol mashg‘ulotni lokal keshladim — uzilgan aloqa hech qachon yondashuvni yo‘qotmaydi.',
      'Grafiklarni odamlar haqiqatan so‘raydigan ikki savol bilan cheklab qo‘ydim: ko‘proq ko‘taryapmanmi va muntazam kelyapmanmi.',
    ],
    features: [
      'Mashg‘ulot rejasi va shablonlar',
      'Aqlli standart qiymatlar bilan tez yozuv',
      'Progress tarixi va grafiklar',
      'Oflayn ishlaydigan mashg‘ulotlar',
    ],
    results: [
      { label: 'Yo‘nalish', value: 'Kiritish tezligi' },
      { label: 'Hajm', value: 'Full-stack loyiha' },
      { label: 'Holat', value: 'Jarayonda' },
    ],
    architecture: '',
  },
}
