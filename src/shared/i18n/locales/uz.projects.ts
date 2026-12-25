import type { MessageSchema } from '../types'

/** Uzbek project content, keyed by project id. */
export const uzProjects: MessageSchema['projects'] = {
  karvon: {
    summary:
      'Samarqanddan Xivagacha besh kunlik sayohat sayti: shaharlar qum donalaridan quriladi va shamol ularni keyingi bekatga olib ketadi.',
    statement:
      'Har bir shahar 170 ming qum donasidan yig‘ilgan. Sahifani sursangiz, shamol turadi va shahar uchib ketadi.',
    overview:
      'Karvon o‘ylab topilgan besh kunlik sayohat. Registon, Aydarko‘ldagi o‘tovlar, Minorai Kalon va Kalta Minor qum donalaridan yig‘ilgan 3D sahnada turadi. Sahifani sursangiz, bino qumga aylanadi, karvon yo‘lga chiqadi, osmon tongdan tungacha o‘zgaradi va keyingi shahar quriladi.',
    problem:
      'Sayohat saytlarining ko‘pi bir xil: chiroyli surat, narx va “Batafsil” tugmasi. Yo‘lning o‘zi, masofa va cho‘l kechasi ko‘rinmay qoladi.',
    solution:
      'Sahifaning o‘zi yo‘lga aylandi: qancha sursangiz, pastdagi tuya shuncha kilometr yuradi. Sana esa taqvimdan emas, oydan tanlanadi. Ikkinchi tun o‘tovda o‘tadi, shuning uchun har sananing yonida o‘sha kechadagi oy turibdi.',
    role: 'Dizayn, 3D modellar, animatsiya va dasturlash.',
    process: [
      'Obidalarni kod bilan modelladim, yorug‘lik va soyasini oldindan hisoblab, har birini 170 ming nuqtaga aylantirdim. Telefonga 72 ming nuqtali yengil nusxasi yuklanadi.',
      'Qum, tuyalar, yulduzlar va oyni videokarta chizadi. Kompyuter kuchsiz bo‘lsa, sahna buni sezib, o‘zini yengillashtiradi.',
      'Oyning fazasi, chiqishi va botishi Aydarko‘l uchun hisoblanadi. Hisobni 2027-yilgi quyosh va oy tutilishlari bilan solishtirib tekshirdim.',
    ],
    challenges: [
      'Nuqtalardan yig‘ilgan devor joyida haqiqiy devordek zich turishi, uchganda esa qumdek sochilishi kerak edi.',
      'Har bekatda osmon boshqa rangda. Matn, menyu va tugmalar har safar o‘qiladigan rangga o‘tadi.',
      'Past bo‘yli noutbukda ham, kichik telefonda ham bino bilan matn bir-birini to‘smasligi kerak edi.',
    ],
    features: [
      'Sahifa surilganda qumga aylanib, qayta quriladigan shaharlar',
      'Karvon qayerdaligini va kilometrni ko‘rsatadigan yo‘l chizig‘i',
      'Jo‘nash sanasini oy fazasiga qarab tanlash',
      'Sana almashsa o‘zgaradigan narsalar ro‘yxati',
      'Bitta gapdan iborat yozilish formasi',
      '3D ishlamaydigan brauzer uchun yassi ko‘rinish',
    ],
    results: [
      {
        label: 'Yo‘nalish',
        value: 'Sayohat',
      },
      {
        label: 'Hajm',
        value: 'Dizayn, 3D va dasturlash',
      },
      {
        label: 'Holat',
        value: 'Tayyor konsept',
      },
    ],
    architecture:
      'Vue, TypeScript, Three.js va GLSL. Shaharlar siqilgan fayllarda turadi, har biri kompyuterda 1 MB, telefonda yarim MB atrofida, navbat bilan yuklanadi.',
    captions: [
      'Buxoro: shaharning nomi osmonda turadi, Minorai Kalon uning oldida.',
      'Shamol turdi: Registon qumga aylanib uchib ketyapti.',
      'Sana oyga qarab tanlanadi, tepada o‘sha kechadagi oyning o‘zi turibdi.',
      'Yozilish formasi bitta gapdan iborat, bo‘sh joylar esa tuyalar bilan ko‘rsatilgan.',
      'Telefonda: yo‘lning boshi, o‘tovdagi tun va Xiva.',
    ],
  },
  peshtaxta: {
    summary:
      'Do‘kon egasi uchun panel: har bir mahsulot javonda o‘zi sotiladigan vaqtda turadi, shuning uchun nima qachon tugashi bir qarashda ko‘rinadi.',
    statement:
      'Javonning o‘zi vaqt chizig‘i. Qizil chiziq hozirgi payt, undan o‘ngda bugun va ertaga sotiladigan mahsulotlar turibdi.',
    overview:
      'Peshtaxta o‘ylab topilgan mahalla do‘koni uchun qilingan panel. Unda jadval ham, odatdagi grafiklar ham yo‘q: o‘n ikkita mahsulot javonga sotilish vaqtiga qarab terilgan. Sotilgani oq soyaga aylanadi, yetmay qoladiganining o‘rnida qizil chiziq qoladi. Kecha o‘rnida pushti ustun turadi: ertalab bozordan nima olish shu yerda tanlanadi.',
    problem:
      'Do‘kon dasturlari odatda nima sotilganini ko‘rsatadi. Do‘konchiga esa boshqa savollar muhim: non soat nechada tugaydi va ertaga bozorga qancha pul olib borish kerak.',
    solution:
      'Dastur sakkiz haftalik savdoga qarab har bir mahsulot qachon ketishini taxmin qiladi va javonni shunga qarab teradi. Pastda bitta surgich bor: bozorga olib boradigan pulingizni tanlaysiz, ro‘yxat shu pul eng ko‘p foyda keltiradigan qilib tuziladi.',
    role: 'G‘oya, dizayn, 3D rasmlar, hisob va dasturlash.',
    process: [
      'O‘n ikkita mahsulotni kod bilan modelladim va haqiqiy yorug‘likdagidek qilib chizdirdim, qadoqlarini ham o‘zim o‘ylab topdim.',
      'Bashoratni eng oddiy yo‘l, ya’ni kechagi savdoni takrorlash bilan solishtirdim: namuna do‘konning 28 kunida u 30% kam adashdi.',
      'Javon canvas’da chiziladi. Kunni o‘ynatganda yuzlab mahsulot birdan siljiydi, harakat esa silliq qoladi.',
    ],
    challenges: [
      'Bashorat hech qachon aniq bo‘lmaydi. Shuning uchun eng kam va eng ko‘p son ham ko‘rsatiladi, foyda esa ehtimollar bilan hisoblanadi.',
      'Telefonda ham javon javonligicha qolishi, tugmalar esa barmoqqa qulay bo‘lishi kerak edi.',
      'Sichqoncha bilan tortiladigan javon klaviatura va ekran o‘qigich bilan ham ishlashi kerak edi.',
    ],
    features: [
      'Sotilish vaqtiga qarab terilgan javon',
      'Kunni boshidan oxirigacha o‘ynatib ko‘rish',
      'Tanlangan pulga eng foydali bozor ro‘yxati',
      'Har bir mahsulotda “nega shuncha” degan izoh',
      'Bozorda telefonda belgilab boriladigan ro‘yxat',
      'Bashorat qanchalik adashganini ko‘rsatadigan grafik',
    ],
    results: [
      {
        label: 'Yo‘nalish',
        value: 'Savdo',
      },
      {
        label: 'Hajm',
        value: 'Dizayn, 3D va dasturlash',
      },
      {
        label: 'Holat',
        value: 'Tayyor konsept',
      },
    ],
    architecture:
      'Vue, TypeScript va Canvas. Bashorat va buyurtma hisobi interfeysdan alohida turadi va 24 ta test bilan tekshiriladi. Javondagi hamma rasm bitta faylda, hajmi 240 KB atrofida.',
    captions: [
      'Pul kam bo‘lsa, ro‘yxat qisqaradi va ertaga nima yetmasligi qizil chiziq bilan ko‘rinadi.',
      'Guruch oynasi: nega 10 kg olish kerakligi so‘nggi sakkiz juma bilan ko‘rsatilgan.',
      'Bozor ro‘yxati: olingan mahsulot oq soyaga aylanadi.',
      'Bashorat qancha adashgani so‘mda ko‘rsatilgan, kechagi savdoni takrorlash bilan yonma-yon.',
      'Telefonda: javon, non oynasi va bozor ro‘yxati.',
    ],
  },
  chiroq: {
    summary: 'Kvartira ro‘yxatdan emas, uyning qorong‘i derazasidan tanlanadigan yangi uy sayti.',
    statement:
      'Kechqurun uyga qarasangiz, qaysi kvartira bo‘shligi darrov bilinadi: derazasi qorong‘i. Sayt shu oddiy narsadan boshlanadi.',
    overview:
      'Chiroq o‘ylab topilgan o‘n bir qavatli uyning sayti. Sotilgan kvartiralarda chiroq yonib turadi, bo‘shlarining derazasi qorong‘i. Derazani bossangiz chirog‘i yonadi, kamera yaqinlashadi va yorug‘lik kvartira rejasiga aylanadi. Sahifani sursangiz tong otadi: quyosh qaysi xonaga soat nechada kirishi ko‘rinadi.',
    problem:
      'Yangi uylar saytida kvartira jadvaldagi qator bo‘lib qoladi: maydoni va narxi bor, lekin u uyning qayerida va quyosh tushadimi, noma’lum.',
    solution:
      'Uyning o‘zi menyuga aylandi. Deraza shakli xonani bildiradi: keng deraza mehmonxona, ikki tirqish yotoqxona, yumalog‘i oshxona. Bo‘lib to‘lash ham shu tilda tushuntiriladi: har oy uyda bitta deraza yonadi.',
    role: 'Dizayn, 3D sahna, hisob-kitob va dasturlash.',
    process: [
      'Uyni, odamlarni va mebelni 3D’da yasab, har bir suratni yorug‘lik nurlarini hisoblab chizdirdim. Saytning o‘zida og‘ir 3D yo‘q, faqat tayyor suratlar.',
      'Uy ikki marta chizilgan: hamma chiroq yoniq va hammasi o‘chiq holda. Sayt kerakli derazani yoniq suratdan kesib oladi, shuning uchun 37 kvartiraning har biri alohida yonadi.',
      'Quyoshning osmondagi o‘rni Toshkent uchun hisoblanadi: 21-iyun va 21-dekabrning istalgan soati.',
    ],
    challenges: [
      'Kamera derazaga yaqinlashganda surat xiralashmasligi kerak edi. Buning uchun fonda uyning ikki barobar aniq nusxasi yuklanadi.',
      'Derazani sichqoncha, barmoq va klaviatura bilan bir xil tanlash mumkin bo‘lishi, har bir kvartiraning o‘z havolasi bo‘lishi kerak edi.',
      'Telefon ekraniga uy ham, matn ham, hisob-kitob ham sig‘ishi kerak edi.',
    ],
    features: [
      'Derazani bosib kvartira tanlash',
      'Mebelli 3D reja va har bir xonaning maydoni',
      'Quyosh soati: yozda va qishda nur qaysi xonaga qachon tushadi',
      'Boshlang‘ich to‘lov va muddat bo‘yicha bo‘lib to‘lash hisobi',
      'Xona soni bo‘yicha saralanadigan ro‘yxat',
      'Ko‘rishga yozilish formasi',
    ],
    results: [
      {
        label: 'Yo‘nalish',
        value: 'Yangi uylar savdosi',
      },
      {
        label: 'Hajm',
        value: 'Dizayn, 3D va dasturlash',
      },
      {
        label: 'Holat',
        value: 'Tayyor konsept',
      },
    ],
    architecture:
      'Vue, TypeScript va Canvas. Suratlar Three.js’da oldindan chizib qo‘yilgan, shuning uchun sahifa oddiy telefonda ham yengil ishlaydi.',
    captions: [
      'Chiroq yondi: derazadan tushgan yorug‘lik kvartira rejasiga aylanadi.',
      'Kunduzi quyosh soati ishlaydi: nur qaysi devorga qachon tushishi ko‘rinadi.',
      'Bo‘lib to‘lash: har oy uyda bitta deraza yonadi.',
      'Telefonda: tungi uy, kunduz va ochilgan kvartira.',
    ],
  },
  tezyurar: {
    summary:
      'Yetkazib berish ilovasi: uyingizni xaritada belgilamaysiz, so‘z bilan aytasiz. Kuryer mahalladan darvozangizni shu so‘zlar bo‘yicha topadi va uni o‘zingiz haydaysiz.',
    statement:
      'Mahallada kuryerga hech kim uy raqamini aytmaydi. “Katta chinor yonida, ko‘k darvoza” deydi. Ilova shundan boshlanadi.',
    overview:
      'Tezyurar mahalla ichidagi yetkazib berish uchun o‘ylangan ilova. Avval Figma’da 13 ta ekran chizdim, keyin g‘oyani jonli namunaga aylantirdim. Unda ekran ikkiga bo‘lingan: bir tomonda siz buyurtma berasiz, ikkinchi tomonda kuryer Sardor sizni eshitadi. Aytgan so‘zlaringiz uning darvozasiga uchib o‘tadi. Buyurtma berilgach darvoza ochiladi va Sardorni kechki mahalla bo‘ylab o‘zingiz haydaysiz.',
    problem:
      'Yetkazib berish ilovalari aniq manzil so‘raydi. Hovlili uylar ko‘chasida esa raqam ko‘pincha ko‘rinmaydi, xaritadagi nuqta ham qo‘shni uyga tushib qoladi. Oxiri kuryer baribir qo‘ng‘iroq qilib, “qayerdasiz?” deb so‘raydi.',
    solution:
      'Manzil odamlar shundoq ham aytadigan ikki narsaga aylandi: mo‘ljal va darvoza rangi. Tanlangan rang butun ilovaning rangi bo‘ladi. Kuryer xaritaga emas, ko‘chaning o‘ziga qaraydi: chorrahada aytilgan mo‘ljalni, berk ko‘chada esa aytilgan darvozani topadi.',
    role: 'Hammasi: g‘oya, Figma’dagi ekranlar, 3D mahalla va taomlar, film va dasturlash.',
    process: [
      'Bitta savoldan boshladim: kuryer uyni aslida nimasidan taniydi? Javob “darvozasidan” bo‘ldi va qolgan hamma narsa shunga qurildi.',
      'Butun mahallani o‘zim 3D qilib yasadim: ko‘chalar, chorraha, choyxona, darvozalar. Kuryerning yo‘li shu mahallada olingan film, uning 800 ga yaqin kadri haqiqiy yorug‘lik qoidalari bo‘yicha chizilgan.',
      'Filmda osmon bo‘sh qoldirilgan. Shuning uchun “Chinordan chapga” degan yozuv uylar va daraxtlarning orqasida turadi, kuryer esa mijoz tanlagan rangda alohida chiziladi.',
    ],
    challenges: [
      'Bitta ko‘rinish to‘rt rangda ishlashi kerak edi: ko‘k, yashil, anor va tilla. Tilla rangda yozuv to‘q bo‘ladi, chunki oq yozuv o‘qilmasdi.',
      'Uchta yo‘l va to‘rtta darvoza bor, sahifa esa telefonda ham tez ochilishi kerak. Shuning uchun filmning faqat tanlangan yo‘lga tegishli qismi yuklanadi.',
      'Kuryerni barmoq, sichqoncha va klaviatura bilan bir xil haydash mumkin. Kompyuterida harakatni o‘chirib qo‘ygan odam esa film o‘rniga to‘xtagan kadrlarni ko‘radi.',
    ],
    features: [
      'Manzil ikki narsadan: mo‘ljal va darvoza rangi',
      'Aytilgan so‘zlar kuryer tomonga uchib o‘tadi',
      'To‘rt xil 3D taom va savat',
      'Kuryerni bosib turib haydash, uch xil yo‘l',
      'Tepadan kuzatish: yo‘l va qolgan daqiqalar',
      'Figma’da 13 ta ekran',
    ],
    results: [
      {
        label: 'Yo‘nalish',
        value: 'Yetkazib berish',
      },
      {
        label: 'Hajm',
        value: 'Dizayn, 3D film va dasturlash',
      },
      {
        label: 'Holat',
        value: 'Tayyor konsept',
      },
    ],
    architecture:
      'Vue, TypeScript va WebGL. Buyurtma va yo‘l mantig‘i ekranlardan alohida turadi va 18 ta test bilan tekshiriladi. Har bir video ichida rasmning o‘zi, osmonning shaffofligi va kuryerni to‘sadigan narsalar birga saqlanadi, brauzer ularni kichik shader bilan yig‘adi.',
    captions: [
      'Bir tomonda buyurtma, ikkinchi tomonda kuryer: aytgan so‘zlaringiz uning darvozasida turibdi.',
      'Birinchi savol xarita haqida emas, darvozangizning rangi haqida.',
      'Chorraha: mijoz aytgan choyxonani rasmning o‘zidan topish kerak.',
      'Telefonda: mo‘ljal, somsa va kuryerning yo‘li.',
      'Hammasi shu ekranlardan boshlangan: Figma’dagi birinchi ko‘rinish.',
    ],
  },
  levelup: {
    summary:
      'O‘yin akkauntlari bozori: xaridor hammasini tekshirmaguncha pul saytda ushlab turiladi.',
    statement:
      'Akkaunt savdosi odatda bitta savolga taqaladi: kim birinchi bo‘lib ishonadi? LevelUp’da hech kim ishonishi shart emas.',
    overview:
      'LevelUp o‘yin akkauntlari uchun savdo maydoni. Xaridor to‘laydi, pulni sayt ushlab turadi, sotuvchi esa kirish ma’lumotlarini savdoning o‘z chatida yuboradi. Xaridor akkauntni tekshirib tasdiqlagandan keyingina pul sotuvchiga o‘tadi.',
    problem:
      'O‘yin akkauntlari ko‘pincha guruh chatlarida, hech qanday kafolatsiz sotiladi. Oldin to‘lagan xaridor aldanishi mumkin, akkauntni oldin bergan sotuvchi ham.',
    solution:
      'Har bir savdo to‘rt qadamdan o‘tadi: to‘lov, ushlab turish, tekshirish, o‘tkazish. Tekshirishga 72 soat beriladi. Biror narsa noto‘g‘ri bo‘lsa, xaridor nizo ochadi va administrator uni yozishma bo‘yicha hal qiladi.',
    role: 'Full-stack: ma’lumotlar modeli, API, to‘lov oqimi, jonli chat va butun interfeys.',
    process: [
      'Savdodagi pul serverda faqat to‘rt holatda bo‘ladi: ushlangan, o‘tkazilgan, nizoda yoki qaytarilgan. Pulni kim o‘tkazgani ham yoziladi: xaridor, taymer yoki administrator.',
      'Chat va bildirishnomalar Socket.IO orqali jonli ishlaydi, balans Payme orqali to‘ldiriladi.',
      'Interfeys uch tilda, yorug‘ va tungi ko‘rinishda ishlaydi.',
    ],
    challenges: [
      'Ikki marta bosilgan tugma pulni ikki marta yechib qo‘ymasligi kerak. Shuning uchun balans bazada bitta atomik amal bilan kamayadi.',
      'Xaridor jim bo‘lib qolsa, savdo osilib qolmasligi kerak. 72 soatdan keyin pul o‘zi o‘tadi.',
      'Ikki tomon kelisha olmasa, qaror dalilga tayanishi kerak. Kirish ma’lumotlari faqat savdo chatida yuboriladi, yozishmaning o‘zi dalil bo‘ladi.',
    ],
    features: [
      'Payme orqali balansni to‘ldirish',
      'Tasdiqlanguncha pulni ushlab turish',
      'Har bir savdoda jonli chat',
      'Nizolar va administrator paneli',
      'Sotuvchi paneli, sharhlar va pul yechish',
      'O‘zbek, rus va ingliz tillari',
    ],
    results: [
      {
        label: 'Yo‘nalish',
        value: 'Xavfsiz savdo',
      },
      {
        label: 'Hajm',
        value: 'Full-stack loyiha',
      },
      {
        label: 'Holat',
        value: 'Ishlab turibdi',
      },
    ],
    architecture:
      'Vue 3, TypeScript va Pinia’dagi interfeys Express 5 API bilan ishlaydi, ma’lumotlar MongoDB’da turadi. Chat va bildirishnomalar Socket.IO orqali, to‘lovlar Payme orqali o‘tadi.',
    captions: [
      'Bosh sahifa: o‘yin akkaunti shu yerdan qidiriladi.',
      'Savdoning to‘rt qadami tushuntirilgan sahifa, tungi ko‘rinishda.',
      'Telefonda pastki menyu bilan ishlaydi.',
    ],
  },
  qadam: {
    summary:
      'Krossovkani 3D’da aylantirib, har bir qismini bo‘yab va olti qatlamga ajratib ko‘rsa bo‘ladigan mahsulot sahifasi.',
    statement:
      'Krossovka sahifasi odatda o‘nta rasm ko‘rsatadi. Bu yerda bitta krossovka bor va u sizning qo‘lingizda.',
    overview:
      'Qadam Bir o‘ylab topilgan krossovka brendi uchun bitta mahsulot sahifasi. Krossovka barmoq ostida aylanadi, har bir qismi alohida bo‘yaladi, sahifani pastga sursangiz olti qatlamga ochiladi. Sahifaning o‘zi doim krossovka rangida bo‘ladi.',
    problem:
      'Rasmlar har bir rangni har tomondan ko‘rsata olmaydi, og‘ir tayyor 3D fayl esa sahifani sekin ochadi.',
    solution:
      'Krossovka yuklab olinadigan fayl emas, uni brauzerning o‘zida kod yasaydi. Shuning uchun istalgan qismini bir zumda bo‘yash va qatlamlarini ajratish mumkin, bitta ham qo‘shimcha rasm kerak emas.',
    role: 'Dizayn, 3D model va dasturlash.',
    process: [
      'Taglik, ustki qism, qoplama va iplarni alohida bo‘lak qilib kod bilan yasadim. Bo‘yash ham, qatlamlarga ajratish ham shundan kelib chiqdi.',
      'Kadr faqat biror narsa o‘zgarganda chiziladi. Hech kim tegmasa, sahifa telefonni bekorga qizdirmaydi.',
      'WebGL ishlamaydigan qurilma uchun rasm qo‘ydim, harakatni kamaytirish sozlamasini ham hisobga oldim.',
    ],
    challenges: [
      'Kod bilan yasalgan shakl haqiqiy krossovkaga o‘xshashi kerak edi: taglik egri chizig‘i, choklar, iplar.',
      'Har qanday rang tanlanganda ham sahifadagi yozuv o‘qilishi shart.',
      'Telefonda bitta barmoq ham sahifani suradi, ham krossovkani aylantiradi. Ikkalasi bir-biriga xalaqit bermasligi kerak.',
    ],
    features: [
      'Krossovkani barmoq yoki sichqoncha bilan aylantirish',
      'To‘rtta tayyor rang',
      'Har bir qismni alohida bo‘yash',
      'Sahifa surilganda ochiladigan olti qatlam',
      'Oyoq uzunligidan EU o‘lchamini topish',
      'WebGL’siz ham ishlaydi',
    ],
    results: [
      {
        label: 'Yo‘nalish',
        value: 'Interaktiv 3D',
      },
      {
        label: 'Hajm',
        value: 'Dizayn va dasturlash',
      },
      {
        label: 'Holat',
        value: 'Tayyor konsept',
      },
    ],
    architecture:
      'Freymvorksiz TypeScript va Three.js. Model, bo‘yoq va yorug‘lik sahifaning o‘z kodida turadi.',
    captions: [
      'Rang tanlanganda sahifaning o‘zi ham shu rangga o‘tadi.',
      'Sahifani sursangiz, krossovka olti qatlamga ochiladi.',
      'Telefonda ham barmoq bilan aylanadi.',
    ],
  },
  mebel: {
    summary:
      'Mebel ustaxonasi uchun sayt va Telegram bot. Katalogni usta botdan yuritadi, sayt o‘zi yangilanadi.',
    statement:
      'Ustaning kompyuter oldida o‘tirishga vaqti yo‘q. Shuning uchun boshqaruv paneli o‘rnida Telegram turibdi.',
    overview:
      'Usta Mebel ikki qismdan iborat: ishlarni ko‘rsatadigan sayt va buyurtma oladigan Telegram bot. Ega botga nom, narx va rasmlarni yuboradi, mebel saytda ham, botda ham paydo bo‘ladi.',
    problem:
      'Kichik ustaxonaga yana bitta boshqaruv paneli kerak emas. Uni o‘rganish kerak, telefonda noqulay, oxiri hech kim yangilamay qo‘yadi.',
    solution:
      'Ega hamma narsani har kuni ochadigan ilovasida boshqaradi. Bot egani telefon raqamidan taniydi va unga boshqaruv menyusini ochadi. Mijozlar esa katalogni ko‘rib, ismi va raqamini qoldiradi.',
    role: 'Full-stack: sayt, bot, API va ma’lumotlar bazasi.',
    process: [
      'Bot va API bitta jarayonda, bitta baza bilan ishlaydi. Ikki joyni bir-biriga moslab yurish kerak emas.',
      'Har bir rasm ikki ko‘rinishda saqlanadi: botda tez javob berish uchun Telegram’ning o‘z nusxasi va sayt uchun alohida fayl.',
      'Mahsulot, rang, narx, xaritadagi manzil va ish vaqti botning o‘zidan tahrirlanadi.',
    ],
    challenges: [
      'Bosh sahifani sursangiz, shkaf qismlarga ajraladi. Bu canvas’da chiziladigan 95 ta kadr va u silliq ishlashi kerak.',
      'Ega ham, mijoz ham bitta botdan foydalanadi. Har bir menyu kim yozayotganiga qarab ochiladi.',
      'Mahsulot qo‘shish suhbatga o‘xshaydi: turkum, nom, narx, ranglar, rasmlar. Rasmlar bittalab kelganda ham bot qaysi qadamda ekanini unutmaydi.',
    ],
    features: [
      'Turkumlarga ajratilgan katalog',
      'Rasm, narx va ranglari bilan mahsulot sahifasi',
      'Bot orqali buyurtma',
      'Telegram ichidagi boshqaruv menyusi',
      'Ustaxona manzili xaritada',
      'O‘zbek va rus tillaridagi bot',
    ],
    results: [
      {
        label: 'Hajm',
        value: 'Sayt va Telegram bot',
      },
      {
        label: 'Yo‘nalish',
        value: 'Oson boshqarish',
      },
      {
        label: 'Holat',
        value: 'Yakunlangan',
      },
    ],
    architecture:
      'React va Vite’dagi sayt ma’lumotni Express API’dan oladi. Telegraf’da yozilgan bot o‘sha MongoDB bazasiga yozadi.',
    captions: ['Sahifani sursangiz, shkaf qismlarga ajraladi.'],
  },
  choynak: {
    summary:
      'Hozir nima tayyor ekanini ko‘rsatadigan choyxona sayti. Foni kun davomida to‘qlashib boradigan choy rangida.',
    statement:
      'Choyxonada menyu so‘ralmaydi, «nima tayyor?» deb so‘raladi. Sayt birinchi bo‘lib shunga javob beradi.',
    overview:
      'Qirq choynak o‘ylab topilgan choyxona uchun sayt. Ertalab nonushtani, tushda oshni, keyin choy va olovdagi taomlarni ko‘rsatadi. Fon esa soat sayin to‘qlashadi: ko‘k choydan to‘q qora choygacha.',
    problem:
      'Restoran menyusi odatda hammasini birdan ko‘rsatadi: soat ikkida tugab bo‘lgan taomni ham, faqat kechqurun tayyor bo‘ladiganini ham.',
    solution:
      'Sahifa soatga qaraydi va aynan hozir beriladigan taomlarni ko‘rsatadi. Kun chizig‘ini surib, boshqa soatni ham ko‘rish mumkin. Stol zal xaritasidan tanlanadi, band yoki kichik stollar esa tanlanmaydi.',
    role: 'Dizayn, rasmlar va dasturlash.',
    process: [
      'Kunning har bir bo‘lagiga choy rangini tanladim va orasini silliq o‘tadigan qildim.',
      'Likopchalar va choynakni kod bilan SVG qilib chizdim. Ular har qanday ekranda tiniq va deyarli og‘irligi yo‘q.',
      'Har bir soatda yozuv o‘qilishini avtomatik test bilan tekshirdim.',
    ],
    challenges: [
      'Fon och sariqdan deyarli qoragacha o‘zgaradi, yozuv esa har bir bosqichda o‘qilishi shart.',
      'Tun ham haqiqiy holat: sayt bo‘sh menyu o‘rniga qachon ochilishini aytadi.',
      'Zal xaritasi klaviatura bilan ham, tor telefon ekranida ham ishlashi kerak edi.',
    ],
    features: [
      'Soatga qarab menyu',
      'Kun chizig‘i: nonushta, osh, choy, olov',
      'Vaqtga qarab o‘zgaradigan choy rangi',
      'Zal xaritasidan stol tanlash',
      'Telefon raqamini har xil yozilishda tushunadi',
      'Klaviatura bilan boshqarish',
    ],
    results: [
      {
        label: 'Yo‘nalish',
        value: 'Jonli menyu',
      },
      {
        label: 'Hajm',
        value: 'Dizayn va dasturlash',
      },
      {
        label: 'Holat',
        value: 'Tayyor konsept',
      },
    ],
    architecture:
      'Vue 3, TypeScript va Vite. Ish vaqti, menyu va bo‘sh stollar alohida funksiyalarda, ularning o‘z testlari bor.',
    captions: [
      'Kechki yetti: fon to‘q choy rangida, menyuda olovdagi taomlar.',
      'Stol zal xaritasidan tanlanadi.',
      'Telefon ekranida kunning turli soatlari.',
    ],
  },
  lumocrm: {
    summary:
      'O‘quv markazlari uchun boshqaruv tizimi: davomat, jadval, to‘lov va qarzlar, kassa, xodimlar, ota-onalar uchun esa Telegram ilovasi.',
    statement:
      'Ustoz davomatni belgilaydi, qolganini tizim qiladi. O‘quvchi darsga kelmasa, ota-onasi buni o‘sha kuni Telegram’da biladi.',
    overview:
      'Lumo CRM o‘quv markazini yangi mijozning birinchi xabaridan oylik hisobotgacha yuritadi: mijozlar doskasi, guruhlar, dars jadvali, davomat, baholar, to‘lovlar, kassa, maosh va filiallar. Ota-ona bilan o‘quvchi o‘ziga keragini Telegram ichidagi ilovada ko‘radi.',
    problem:
      'Ko‘p markazda davomat daftarda, to‘lovlar jadvalda, yangi mijozlar esa yozishmalar orasida turadi. Ota-ona qarzni oy oxirida biladi, direktor kassadagi farqni kech ko‘radi, o‘quvchining sovib borayotgani esa u ketganidan keyin seziladi.',
    solution:
      'Har bir ish bir marta yoziladi, qolgani shundan kelib chiqadi. Kelmagan o‘quvchining ota-onasiga xabar darhol ketadi. Dushanba ertalab direktor ketib qolishi mumkin bo‘lgan o‘quvchilar ro‘yxatini oladi, kechqurun esa kassadan faqat e’tibor talab qiladigan narsa bo‘lsa xabar keladi.',
    role: 'Full-stack: API, ma’lumotlar modeli, boshqaruv paneli, Telegram bot va Mini App.',
    process: [
      'Ko‘rinishini ustozning jurnalidan oldim: katakli qog‘oz va sariq marker bilan ajratilgan bugungi kun.',
      'Bo‘sh vaqtlar bazaga yozilmaydi, har safar dars jadvalidan hisoblanadi. Jadval o‘zgarsa, eskirgan ma’lumot qolmaydi.',
      'Kunlik xabar standart holda faqat muammo bo‘lganda keladi. Har kuni «hammasi joyida» deb yozilsa, uni tez orada hech kim o‘qimay qo‘yadi.',
    ],
    challenges: [
      'Naqd pul qo‘ldan qo‘lga o‘tadi. Topshirish ikkinchi tomon tasdiqlamaguncha ochiq turadi, summa farq qilsa, ikkala son ham saqlanadi.',
      'O‘quvchi do‘sti yuborgan rasm bilan «keldim» deya olmasligi kerak. Shuning uchun QR-kod har 10 soniyada yangilanadi.',
      'Bitta bo‘sh vaqtni ikki kishi bir paytda band qilishi mumkin. Bazadagi noyob indeks faqat bittasini o‘tkazadi.',
    ],
    features: [
      'Guruhlar, o‘quvchilar va dars jadvali',
      'Davomat, baholar va uy vazifasi',
      'To‘lovlar, qarzdorlar va kassa',
      'Xodimlar, maosh va ruxsatlar',
      'Yangi mijozlar doskasi va filiallar',
      'Ota-onalar uchun Telegram bot va Mini App',
      'Excel va Word hisobotlari, Excel’dan ro‘yxat yuklash',
      'O‘zbek, rus va ingliz tillari',
    ],
    results: [
      {
        label: 'Avtomatik testlar',
        value: '590+',
      },
      {
        label: 'Hajm',
        value: 'Panel, API, bot, Mini App',
      },
      {
        label: 'Holat',
        value: 'Ishga tushirilmoqda',
      },
    ],
    architecture:
      'Vue 3 va Pinia’dagi panel Express API bilan ishlaydi, ma’lumotlar MongoDB’da turadi. Telegram bot, ota-onalar uchun alohida yengil Mini App va vaqti kelganda ketadigan xabarlar shu API ustiga qurilgan.',
    captions: [
      'Direktor sahifasi: tushum, davomat, qarzdorlar va bugungi darslar. Rasmlardagi ism va summalar namuna.',
      'Davomat: avval «Barchasi keldi» bosiladi, keyin faqat kelmagan va kechikkanlar belgilanadi.',
      'Ota-ona va o‘quvchi uchun Telegram ilovasi: davomat, qo‘shimcha darsga yozilish, qarz.',
      'Yangi mijozlar doskasi: qiziqqan odam yozilgunicha qaysi bosqichda turgani ko‘rinadi.',
      'Haftalik jadvalda guruh, ustoz va xona birga turadi.',
      'Bosh sahifadagi jurnalni bosib ko‘rish mumkin: bugungi katak o‘zgarsa, yonida ota-onaga boradigan xabar chiqadi.',
    ],
  },
  schoolfunds: {
    summary:
      'Sinf fondi hisobi: kim to‘ladi, pul nimaga sarflandi, qancha qoldi. Ota-onalar buni bitta havola yoki Telegram orqali ko‘radi.',
    statement: 'Yil oxirida «pulimiz qayerga ketdi?» degan savol qolmasligi kerak.',
    overview:
      'Lumo sinf rahbariga fond pulini yuritishda yordam beradi: oylik to‘lovlar, xarajatlar, avvaldan qolgan pul va hozirgi qoldiq. Ota-ona farzandining to‘lovini Telegram’da, sinfning umumiy hisobini esa ochiq hisobotda ko‘radi.',
    problem:
      'Fond puli ota-onalarniki, uni esa bitta odam yig‘adi. Hisob daftarda tursa, har bir xarajatni guruhda qayta-qayta tushuntirishga to‘g‘ri keladi.',
    solution:
      'Sinf rahbari guruhga bitta havola tashlaydi. Unda shu oy qancha yig‘ilgani, nimaga sarflangani va qancha qolgani turadi. Ro‘yxatdan o‘tish kerak emas, sahifada esa birorta ham ism yo‘q.',
    role: 'Full-stack: API, ma’lumotlar modeli, panel, ochiq hisobot sahifasi, Telegram bot va Mini App.',
    process: [
      'Ochiq hisobotda faqat pul va sanoq bor: «28 tadan 23 tasi to‘ladi». Kim to‘lamaganini u yerda ko‘rib bo‘lmaydi, bola sinf oldida uyalib qolmasligi kerak.',
      'Saytdan oldin yig‘ilgan pul ham hisobga kiradi. Aks holda qoldiq haqiqatdan kam chiqardi.',
      'Hisobot alohida, yengil sahifa qilib yig‘ildi: ota-onalar uni telefonda, ko‘pincha sekin internetda ochadi.',
    ],
    challenges: [
      'Havola begona qo‘lga tushishi mumkin. Shuning uchun uni istalgan payt almashtirsa yoki yopsa bo‘ladi, sinf arxivga o‘tganda esa u o‘zi ishlamay qoladi.',
      'Yig‘ilganidan ko‘p sarflansa, qoldiq minusga tushadi. Uni nol deb ko‘rsatsak, hisobot yolg‘on gapirardi.',
      'Bitta farzandga ota ham, ona ham ulanishi mumkin. To‘lov tasdig‘i ikkalasiga ham boradi.',
    ],
    features: [
      'Sinflar va oylik to‘lov varaqasi',
      'To‘lagan va to‘lamaganlar ro‘yxati',
      'Xarajatlar va har bir sinfning qoldig‘i',
      'Ota-onalar uchun ismsiz ochiq hisobot',
      'Telegram’da to‘lov tasdig‘i va oy boshida eslatma',
      'Ota-onalar uchun Telegram Mini App',
      'Excel va Word hisobotlari',
      'O‘zbek, rus va ingliz tillari',
    ],
    results: [
      {
        label: 'Hajm',
        value: 'Panel, hisobot, bot, Mini App',
      },
      {
        label: 'Davomi',
        value: 'Lumo CRM',
      },
      {
        label: 'Holat',
        value: 'Ishlab turibdi',
      },
    ],
    architecture:
      'Vue 3 va Pinia’dagi panel, alohida yig‘iladigan hisobot sahifasi va Telegram Mini App bitta Express API bilan ishlaydi. Ma’lumotlar MongoDB’da turadi.',
    captions: [
      'Bosh sahifa: yig‘ilgan pul, xarajatlar va har bir sinfning qoldig‘i. Rasmlardagi ism va summalar namuna.',
      'Oylik to‘lovlar: kim to‘lagani bitta bosishda belgilanadi.',
      'Ota-ona ko‘radigan hisob: chapda guruhga tashlanadigan havola, o‘ngda Telegram ilovasi.',
      'Xarajatlar: avvaldan qolgan, yig‘ilgan va sarflangan pul har bir sinf bo‘yicha.',
      'Kirish sahifasi: tizim nima qilishi birinchi ekrandayoq ko‘rinadi.',
    ],
  },
  ottiz: {
    summary:
      'Savoldan boshlanadigan stomatologiya sayti: qaysi tishingiz og‘riyapti? Tishni bosing, davolash va narxni ko‘ring.',
    statement: 'Bemor davolashning nomini bilmaydi. U faqat qayeri og‘riyotganini biladi.',
    overview:
      'O‘ttiz ikki sahifasi 32 ta tish xaritasidan boshlanadi. Og‘riyotgan tishni bosasiz, nima sezayotganingizni tanlaysiz va sayt ehtimoliy davolashni, narx oralig‘ini hamda bo‘sh qabul vaqtlarini ko‘rsatadi.',
    problem:
      'Klinika saytlari xizmatlarni tibbiy nomi bilan sanab chiqadi. Tishi og‘riyotgan odam qaysi biri kerakligini bilmaydi: yo qo‘ng‘iroq qiladi, yo saytdan chiqib ketadi.',
    solution:
      'Ro‘yxat teskari aylantirildi: avval tish va shikoyat, keyin davolash. Javob tishning turiga ham bog‘liq. Narx esa shifokor ko‘rmaguncha oraliq ko‘rinishida beriladi.',
    role: 'Dizayn va dasturlash.',
    process: [
      'Ranglar uchun bitta qoida oldim: ko‘k faqat bemor belgilagan joyda chiqadi. Tish shifokori tishlatadigan ko‘k qog‘ozdan olingan fikr.',
      'Har bir tishni alohida shakl qilib chizdim: old tish, qoziq va jag‘ tishlari bir-biridan farq qiladi.',
      'Maslahat, narx va bo‘sh vaqtlarni alohida funksiyalarga ajratib, testlar yozdim.',
    ],
    challenges: [
      'Og‘iz xaritasi barmoq, sichqoncha va klaviatura bilan birdek ishlashi kerak edi.',
      'O‘tib ketgan soat ham, yakshanba ham hech qachon taklif qilinmasligi shart.',
      'Telefon raqamini odamlar har xil yozadi. Hammasini to‘g‘ri tushunish kerak.',
    ],
    features: [
      '32 tishli interaktiv xarita',
      'Tish va shikoyatga qarab maslahat',
      'Narx oralig‘i',
      'Bo‘sh kun va soatlar',
      'Klaviatura bilan boshqarish',
      'Telefonga mos ko‘rinish',
    ],
    results: [
      {
        label: 'Yo‘nalish',
        value: 'Bemorga tushunarli til',
      },
      {
        label: 'Hajm',
        value: 'Dizayn va dasturlash',
      },
      {
        label: 'Holat',
        value: 'Tayyor konsept',
      },
    ],
    architecture: 'Freymvorksiz TypeScript va SVG, Vite bilan yig‘ilgan.',
    captions: [
      'Tish tanlangach, davolash va narx oralig‘i shu yerning o‘zida chiqadi.',
      'Qabulga yozilish: o‘tib ketgan soatlar umuman taklif qilinmaydi.',
      'Telefonda ham shu xarita.',
    ],
  },
  unitedoils: {
    summary:
      'Moy almashtirish shoxobchalari tarmog‘i uchun landing: xizmatlar, mahsulotlar va hamma filiallar bitta sahifada.',
    statement:
      'Moy almashtirishni odam ko‘pincha mashinada o‘tirib qidiradi. Sahifa darrov javob berishi kerak: nima, qayerda, qanday bog‘lanaman?',
    overview:
      'United Oils moy almashtirish tarmog‘i uchun bir sahifali sayt. Sahifa surilganda harakatlanadigan dvigatel manzarasi bilan ochiladi, keyin xizmatlar, mahsulotlar va filiallar ro‘yxati keladi.',
    problem:
      'Manzili ko‘p tarmoqni bitta xabarda tushuntirish qiyin. Mijozga kompaniya haqidagi uzun matn emas, eng yaqin filial kerak.',
    solution:
      'Hamma narsa bitta sahifada, savollar kelish tartibida: nega aynan shu yer, qanday xizmatlar bor, qaysi moylar, qayerda. Har bir filial xaritada bir bosishda ochiladi.',
    role: 'Frontend: sahifa tuzilishi, animatsiya va qidiruv tizimlariga tayyorlash.',
    process: [
      'Birinchi ekran videoni emas, oldindan yuklangan 37 ta kadrni ko‘rsatadi. Sahifani sursangiz, ular ham harakatlanadi.',
      'Mahsulotlar slayderidagi matn doim joyida turadi, faqat ko‘rinishi o‘zgaradi. Shuning uchun almashganda sakramaydi.',
      'Sayt xaritasi, robots.txt va brend uslubidagi 404 sahifa yig‘ish paytida o‘zi yaratiladi.',
    ],
    challenges: [
      'Kadrlar og‘ir, sahifa esa telefonda ham tez ochilishi kerak edi.',
      'Bir sahifada ko‘p filialni shunday ko‘rsatish kerakki, kerakligi darrov topilsin.',
      'Qora va tilla ranglarda yozuv chiroyli bo‘lishi bilan birga oson o‘qilishi ham shart.',
    ],
    features: [
      'Sahifa surilganda harakatlanadigan bosh ekran',
      'Oltita xizmat tavsifi',
      'Hajmli mahsulotlar slayderi',
      'Xaritaga ochiladigan filiallar ro‘yxati',
      'Qidiruv tizimlari uchun tuzilgan ma’lumot',
      'Telegram va Facebook uchun ulashish rasmi',
    ],
    results: [
      {
        label: 'Yo‘nalish',
        value: 'Biznes landing',
      },
      {
        label: 'Hajm',
        value: 'Frontend loyiha',
      },
      {
        label: 'Holat',
        value: 'Yakunlangan',
      },
    ],
    architecture:
      'Vue 3 va Vite. Alohida server yo‘q: matn, xizmatlar va filiallar sahifaning o‘z fayllarida turadi.',
    captions: [
      'Mahsulotlar slayderi: tanlangan moy oldinga chiqadi.',
      'Filiallar chizig‘i: birini bossangiz, xaritaga havola ochiladi.',
    ],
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
      {
        label: 'Yo‘nalish',
        value: 'Lenta tezligi',
      },
      {
        label: 'Hajm',
        value: 'Full-stack loyiha',
      },
      {
        label: 'Holat',
        value: 'Yakunlangan',
      },
    ],
    architecture:
      'Kursor sahifalashli Express + MongoDB API, normallashtirilgan Pinia keshli Vue 3 frontend bilan ishlaydi.',
    captions: [],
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
      {
        label: 'Yo‘nalish',
        value: 'Konversiya jarayoni',
      },
      {
        label: 'Hajm',
        value: 'Frontend loyiha',
      },
      {
        label: 'Holat',
        value: 'Yakunlangan',
      },
    ],
    architecture: '',
    captions: [],
  },
}
