/** English project content, keyed by project id. The other locales are typed against it. */
export const enProjects = {
  karvon: {
    summary:
      'A site for a five-day trip from Samarkand to Khiva, where cities are built from grains of sand and the wind carries them to the next stop.',
    statement:
      'Every city is made of 170 thousand grains of sand. Scroll, and the wind rises and takes it away.',
    overview:
      'Karvon (“caravan” in Uzbek) is an invented five-day trip. The Registan, the yurts by Lake Aydarkul, the Kalan minaret and Kalta Minor stand in a 3D scene made of sand. Scroll and a building falls apart into grains, the caravan sets off, the sky goes from dawn to night, and the next city rises.',
    problem:
      'Most travel sites look alike: a beautiful photo, a price and a “Learn more” button. The road itself, the distances and the night in the desert stay out of sight.',
    solution:
      'The page itself became the road: the further you scroll, the more kilometres the camel at the bottom walks. You choose the date by the Moon, not by a calendar. The second night is spent in a yurt, so every date shows the Moon you would sleep under.',
    role: 'Design, 3D models, animation and development.',
    process: [
      'I modelled the monuments in code, worked out their light and shadow in advance, and turned each one into 170 thousand points. Phones load a lighter version with 72 thousand.',
      'The graphics card draws the sand, the camels, the stars and the Moon. On a slow computer the scene notices and makes itself lighter.',
      'The phase, rise and set of the Moon are calculated for Lake Aydarkul. I checked the maths against the solar and lunar eclipses of 2027.',
    ],
    challenges: [
      'A wall made of points had to look solid while it stands and scatter like sand when it flies.',
      'The sky has a different colour at every stop, so the text, the menu and the buttons switch to a colour that stays readable.',
      'The building and the text must not cover each other, on a low laptop screen or on a small phone.',
    ],
    features: [
      'Cities that fall apart and rise again as you scroll',
      'A route line that shows where the caravan is and how many kilometres are behind',
      'Departure dates chosen by the phase of the Moon',
      'A packing list that changes with the date',
      'A booking form that is a single sentence',
      'A flat version for browsers without 3D',
    ],
    results: [
      {
        label: 'Focus',
        value: 'Travel',
      },
      {
        label: 'Scope',
        value: 'Design, 3D and code',
      },
      {
        label: 'Status',
        value: 'Finished concept',
      },
    ],
    architecture:
      'Vue, TypeScript, Three.js and GLSL. The cities are stored in compressed files, about 1 MB each on a computer and half that on a phone, and load one after another.',
    captions: [
      'Bukhara: the name of the city stands in the sky, with the Kalan minaret in front of it.',
      'The wind is up: the Registan turns to sand and flies away.',
      'You choose a date by the Moon, and the Moon of that night hangs above.',
      'The booking form is a single sentence, and camels show the places that are left.',
      'On a phone: the start of the road, the night in a yurt, and Khiva.',
    ],
  },
  peshtaxta: {
    summary:
      'A dashboard for a shop owner where every product stands on the shelf at the time it will be sold, so you see at a glance what runs out and when.',
    statement:
      'The shelf itself is the timeline. The red line is now, and to the right of it stands what will sell today and tomorrow.',
    overview:
      'Peshtaxta (“shop counter” in Uzbek) is a dashboard for an invented corner shop. It has no tables and none of the usual charts: twelve products stand on shelves in the order they will be sold. A sold piece becomes a white silhouette, and where something will run out a red outline stays in its place. The night is a pink column where you choose what to buy at the market in the morning.',
    problem:
      'Shop software usually shows what has been sold. The owner cares about other things: what time the bread will run out, and how much money to take to the market tomorrow.',
    solution:
      'From eight weeks of sales the page predicts when each product will go and sets the shelf accordingly. At the bottom there is one slider: choose how much money you take to the market, and the list is put together so that this money earns the most.',
    role: 'Idea, design, 3D pictures, calculations and development.',
    process: [
      'I modelled the twelve products in code, rendered them with realistic light and designed the packaging too.',
      'I compared the forecast with the simplest method, repeating yesterday: over 28 days of the sample shop it was 30% less wrong.',
      'The shelf is drawn on canvas. When the day plays, hundreds of products move at once and the motion stays smooth.',
    ],
    challenges: [
      'A forecast is never exact, so the page also shows a low and a high number, and works out profit with probabilities.',
      'On a phone the shelf had to stay a shelf while the buttons stay easy to tap.',
      'A shelf you pull with a mouse also had to work from the keyboard and with a screen reader.',
    ],
    features: [
      'A shelf arranged by time of sale',
      'Playing the day from start to finish',
      'The most profitable shopping list for the money you choose',
      'An explanation of “why this many” for every product',
      'A market list you tick off on your phone',
      'A chart that shows how wrong the forecast has been',
    ],
    results: [
      {
        label: 'Focus',
        value: 'Retail',
      },
      {
        label: 'Scope',
        value: 'Design, 3D and code',
      },
      {
        label: 'Status',
        value: 'Finished concept',
      },
    ],
    architecture:
      'Vue, TypeScript and Canvas. The forecast and the order are kept apart from the interface and covered by 24 tests. All shelf pictures sit in one file of about 240 KB.',
    captions: [
      'With less money the list gets shorter, and red outlines show what will be missing tomorrow.',
      'The rice card: the last eight Fridays explain why 10 kg is the right amount.',
      'The market list: whatever you have bought turns into a white silhouette.',
      'How wrong the forecast is, in soʻm, next to simply repeating yesterday.',
      'On a phone: the shelf, the bread card and the market list.',
    ],
  },
  chiroq: {
    summary:
      'A site for a new building where you choose a flat by its dark window, not from a list.',
    statement:
      'In the evening one look at a building tells you which flats are free: their windows are dark. The site starts from there.',
    overview:
      'Chiroq (“lamp” in Uzbek) is a site for an invented eleven-storey building. Lights are on in the flats that are sold, and the free ones are dark. Press a window and its lamp comes on, the camera flies up to it, and the light turns into the floor plan. Scroll and the morning comes: you see which room the sun reaches, and at what hour.',
    problem:
      'On most sites for new buildings a flat is a row in a table. It has a size and a price, but you cannot tell where it is in the building or whether it gets any sun.',
    solution:
      'The building itself became the menu. The shape of a window tells you the room: a wide one is the living room, two slits are a bedroom, a round one is the kitchen. Instalments speak the same language: every month one more window lights up.',
    role: 'Design, 3D scene, calculations and development.',
    process: [
      'I modelled the building, the people and the furniture in 3D and ray-traced every picture. The site itself carries no heavy 3D, only finished images.',
      'The building is drawn twice: with every lamp on and with every lamp off. The site cuts the window it needs out of the lit picture, so each of the 37 flats can light up on its own.',
      'The position of the sun is calculated for Tashkent, for any hour of 21 June and 21 December.',
    ],
    challenges: [
      'The picture must not blur when the camera flies up to a window, so a copy of the building that is twice as sharp loads in the background.',
      'Choosing a window had to work the same with a mouse, a finger and a keyboard, and every flat needed a link of its own.',
      'The building, the text and the numbers all had to fit on a phone.',
    ],
    features: [
      'Choose a flat by pressing its window',
      'Furnished 3D plan with the size of every room',
      'Sun clock: when light reaches each side in summer and in winter',
      'Instalment calculator by first payment and term',
      'List you can narrow by rooms and sort',
      'Form to book a viewing',
    ],
    results: [
      {
        label: 'Focus',
        value: 'Selling new homes',
      },
      {
        label: 'Scope',
        value: 'Design, 3D and code',
      },
      {
        label: 'Status',
        value: 'Finished concept',
      },
    ],
    architecture:
      'Vue, TypeScript and Canvas. The pictures are ray-traced in advance with Three.js, so the page stays light on an ordinary phone.',
    captions: [
      'The lamp is on: light from the window becomes the floor plan.',
      'By day the sun clock runs: it shows when light falls on each wall.',
      'Instalments: every month one more window lights up.',
      'On a phone: the building at night, by day, and an open flat.',
    ],
  },
  tezyurar: {
    summary:
      'A delivery app where you describe your home instead of pinning it on a map. The courier finds your gate by those words, and you are the one who drives him there.',
    statement:
      'In an Uzbek neighbourhood nobody gives the courier a house number. They say “by the big plane tree, the blue gate”. The app starts there.',
    overview:
      'Tezyurar is an app for deliveries inside one neighbourhood. I first drew 13 screens in Figma, then turned the idea into a live prototype. Its screen is split in two: on one side you place the order, on the other Sardor the courier listens. The words you say fly across onto his gate. Once you order, the gate swings open and you drive Sardor through the evening streets yourself.',
    problem:
      'Delivery apps ask for an exact address. On streets of courtyard houses the number is often missing and the map pin lands next door, so the courier ends up calling to ask where you are.',
    solution:
      'The address became two things people already say out loud: a landmark and a gate colour. The colour you pick becomes the colour of the whole app. The courier looks at the street, not at a map: he finds the landmark you named at the crossing, and the gate you named at the end of the lane.',
    role: 'Everything: the idea, the Figma screens, the 3D neighbourhood and food, the film and the code.',
    process: [
      'I started from one question: what does a courier really recognise a house by? The answer was the gate, and everything else followed from it.',
      'I built the whole neighbourhood in 3D myself: streets, crossing, teahouse, gates. The ride is a film shot inside it, nearly 800 frames drawn the way real light behaves.',
      'The sky in the film is left empty, so the words “left of the plane tree” stand behind the houses and trees. The courier is drawn separately, in the colour the customer picked.',
    ],
    challenges: [
      'One layout had to work in four colours: blue, green, pomegranate and gold. On gold the text turns dark, because white would be unreadable.',
      'There are three routes and four gates, yet the page has to open quickly on a phone. So only the part of the film that belongs to the chosen route is loaded.',
      'You can drive the courier with a finger, a mouse or the keyboard. People who switch animation off on their device see still frames instead of the film.',
    ],
    features: [
      'An address made of two things: a landmark and a gate colour',
      'Your words fly across to the courier',
      'Four 3D dishes and a basket',
      'Hold to ride: three different routes',
      'A view from above with the road and the minutes left',
      '13 screens in Figma',
    ],
    results: [
      {
        label: 'Field',
        value: 'Delivery',
      },
      {
        label: 'Scope',
        value: 'Design, 3D film and code',
      },
      {
        label: 'Status',
        value: 'Finished concept',
      },
    ],
    architecture:
      'Vue, TypeScript and WebGL. The order and route logic lives apart from the screens and is covered by 18 tests. Each video carries the picture, the transparency of its sky and everything that can hide the courier; a small shader puts them together in the browser.',
    captions: [
      'The order on one side, the courier on the other: the words you said now stand on his gate.',
      'The first question is not about a map but about the colour of your gate.',
      'The crossing: find the teahouse the customer named, right in the picture.',
      'On a phone: the landmark, the samsa and the ride.',
      'Where it all began: the first version in Figma.',
    ],
  },
  levelup: {
    summary:
      'A marketplace for game accounts that holds the money until the buyer has checked everything.',
    statement:
      'Selling an account usually comes down to one question: who trusts the other first? On LevelUp nobody has to.',
    overview:
      'LevelUp is a marketplace for game accounts. The buyer pays, the site holds the money, and the seller sends the login in the deal’s own chat. Only when the buyer has checked the account and confirmed does the seller get paid.',
    problem:
      'Game accounts mostly change hands in group chats with no guarantee at all. A buyer who pays first can be cheated, and so can a seller who gives the account first.',
    solution:
      'Every deal follows the same four steps: pay, hold, check, release. The buyer has 72 hours to check. If something is wrong they open a dispute, and an administrator settles it from the conversation.',
    role: 'Full-stack: data model, API, payment flow, live chat and the whole interface.',
    process: [
      'The money in a deal has only four states on the server: held, released, disputed or refunded. The record also keeps who released it: the buyer, the timer or an administrator.',
      'Chat and notifications run live over Socket.IO, and balances are topped up through Payme.',
      'The interface works in three languages, in a light and a dark theme.',
    ],
    challenges: [
      'A double click must never take the money twice, so the balance is reduced in a single atomic database operation.',
      'A buyer who goes silent must not freeze the deal. After 72 hours the money is released automatically.',
      'When two people disagree, the decision needs evidence. The login is sent only in the deal’s chat, so the conversation itself is the proof.',
    ],
    features: [
      'Balance top-up through Payme',
      'Money held until the buyer confirms',
      'Live chat inside every deal',
      'Disputes and an admin panel',
      'Seller dashboard, reviews and payouts',
      'Uzbek, Russian and English',
    ],
    results: [
      {
        label: 'Focus',
        value: 'Safe deals',
      },
      {
        label: 'Scope',
        value: 'Full-stack build',
      },
      {
        label: 'Status',
        value: 'Live',
      },
    ],
    architecture:
      'A Vue 3 and TypeScript interface with Pinia talks to an Express 5 API over MongoDB. Socket.IO carries chat and notifications, Payme handles payments.',
    captions: [
      'The home page: the search for an account starts here.',
      'The page that explains the four steps of a deal, in the dark theme.',
      'On a phone it runs from a bottom menu.',
    ],
  },
  qadam: {
    summary:
      'A product page where you turn the sneaker in 3D, paint every part and pull it apart into six layers.',
    statement:
      'A sneaker page usually shows ten photos. Here there is one sneaker, and it is in your hands.',
    overview:
      'Qadam Bir is a one-product page for an invented sneaker brand. The sneaker turns under your finger, every part can be painted, and it opens into six layers as you scroll down. The page itself always takes the colour of the sneaker.',
    problem:
      'Photos cannot show every colour from every side, and a heavy ready-made 3D file makes the page slow to open.',
    solution:
      'The sneaker is not a downloaded file: code builds it right in the browser. That is why any part can be repainted at once and the layers can come apart without a single extra picture.',
    role: 'Design, 3D modelling and development.',
    process: [
      'I built the sole, the upper, the overlay and the laces in code as separate pieces. Painting and taking the shoe apart both come from that.',
      'A frame is drawn only when something changes, so the page does not warm up the phone while nobody touches it.',
      'I added a still picture for devices without WebGL and respected the reduced-motion setting.',
    ],
    challenges: [
      'A shape made in code had to look like a real sneaker: the curve of the sole, the stitching, the laces.',
      'The text on the page has to stay readable whatever colour the visitor picks.',
      'On a phone the same finger scrolls the page and turns the sneaker. The two must not get in each other’s way.',
    ],
    features: [
      'Turn the sneaker with a finger or a mouse',
      'Four ready colourways',
      'Paint each part separately',
      'Six layers that open as you scroll',
      'EU size from the length of your foot',
      'Works without WebGL too',
    ],
    results: [
      {
        label: 'Focus',
        value: 'Interactive 3D',
      },
      {
        label: 'Scope',
        value: 'Design and code',
      },
      {
        label: 'Status',
        value: 'Finished concept',
      },
    ],
    architecture:
      'TypeScript and Three.js without a framework. The model, the paint and the light all live in the page’s own code.',
    captions: [
      'Pick a colour for the sneaker and the page takes it too.',
      'As you scroll, the sneaker opens into six layers.',
      'On a phone it turns under your finger.',
    ],
  },
  mebel: {
    summary:
      'A website and a Telegram bot for a furniture workshop. The owner runs the catalogue from the bot and the site updates itself.',
    statement:
      'A furniture maker has no time to sit at a computer. So the admin panel is Telegram.',
    overview:
      'Usta Mebel has two halves: a website that shows the work and a Telegram bot that takes orders. The owner sends the bot a name, a price and photos, and the piece appears both on the site and in the bot.',
    problem:
      'A small workshop does not need another admin panel. It has to be learned, it is awkward on a phone, and sooner or later nobody updates it.',
    solution:
      'The owner manages everything in an app they already open every day. The bot recognises the owner by phone number and opens the admin menu. Customers browse the catalogue and leave a name and a number.',
    role: 'Full-stack: website, bot, API and database.',
    process: [
      'The bot and the API run as one process on one database, so there is nothing to keep in sync.',
      'Each photo is kept in two forms: Telegram’s own copy for quick replies in the bot, and a file for the website.',
      'Products, colours, prices, the map location and opening hours are all edited from the bot.',
    ],
    challenges: [
      'As you scroll the home page, a wardrobe comes apart. That is 95 frames drawn on a canvas, and it has to stay smooth.',
      'The owner and the customers use the same bot, so every menu depends on who is writing.',
      'Adding a product is a conversation: category, name, price, colours, photos. Even when photos arrive one by one, the bot never loses its place.',
    ],
    features: [
      'Catalogue by category',
      'Product page with photos, price and colours',
      'Orders through the bot',
      'Admin menu inside Telegram',
      'Workshop location on the map',
      'Bot in Uzbek and Russian',
    ],
    results: [
      {
        label: 'Scope',
        value: 'Website and Telegram bot',
      },
      {
        label: 'Focus',
        value: 'Easy to run',
      },
      {
        label: 'Status',
        value: 'Completed',
      },
    ],
    architecture:
      'A React and Vite site reads from an Express API. The bot, written with Telegraf, writes to the same MongoDB database.',
    captions: ['As you scroll, the wardrobe comes apart.'],
  },
  choynak: {
    summary:
      'A teahouse website that shows what is ready right now, on a background the colour of tea that gets stronger through the day.',
    statement:
      'Nobody asks for a menu in a teahouse. They ask what is ready. The site answers that first.',
    overview:
      'Qirq choynak is a website for an invented teahouse. It shows breakfast in the morning, plov at noon, then tea and food from the fire. The background darkens by the hour, from green tea to strong black.',
    problem:
      'A restaurant menu usually shows everything at once: the dish that ran out at two and the one that will only be ready by evening.',
    solution:
      'The page looks at the clock and shows what is being served right now. Drag the day line to see any other hour. You pick a table on a map of the hall, and tables that are taken or too small cannot be chosen.',
    role: 'Design, illustration and development.',
    process: [
      'I picked a tea colour for each part of the day and made the steps between them smooth.',
      'I drew the plates and the teapot in code as SVG. They stay sharp on any screen and weigh almost nothing.',
      'An automated test checks that the text is readable at every hour.',
    ],
    challenges: [
      'The background goes from pale yellow to almost black, and the text has to stay readable at every step.',
      'Night is a real state too: instead of an empty menu the site says when it opens.',
      'The map of the hall had to work from a keyboard and on a narrow phone.',
    ],
    features: [
      'Menu by the hour',
      'Day line: breakfast, plov, tea, fire',
      'Tea colour that follows the time',
      'Table booking on a map of the hall',
      'Phone numbers understood in any format',
      'Full keyboard control',
    ],
    results: [
      {
        label: 'Focus',
        value: 'A living menu',
      },
      {
        label: 'Scope',
        value: 'Design and code',
      },
      {
        label: 'Status',
        value: 'Finished concept',
      },
    ],
    architecture:
      'Vue 3, TypeScript and Vite. Opening hours, menu and free tables are separate functions with their own tests.',
    captions: [
      'Seven in the evening: a background of strong tea and food from the fire.',
      'You pick a table on a map of the hall.',
      'Different hours of the day on a phone.',
    ],
  },
  lumocrm: {
    summary:
      'A management system for learning centres: attendance, timetable, payments and debts, cash desk, staff, and a Telegram app for parents.',
    statement:
      'The teacher marks attendance and the system does the rest. If a student misses a lesson, the parents hear about it on Telegram the same day.',
    overview:
      'Lumo CRM runs a learning centre from a new client’s first message to the monthly report: client board, groups, timetable, attendance, grades, payments, cash desk, salaries and branches. Parents and students see their own part in an app inside Telegram.',
    problem:
      'In many centres attendance lives in a notebook, payments in a spreadsheet and new clients somewhere in the chats. Parents hear about a debt at the end of the month, the director notices a gap in the cash box too late, and nobody sees that a student is losing interest until they have left.',
    solution:
      'Everything is entered once and the rest follows from it. When a student is marked absent, the parents get a message straight away. On Monday morning the director receives a list of students who may leave, and in the evening the cash desk writes only if something needs attention.',
    role: 'Full-stack: API, data model, admin panel, Telegram bot and Mini App.',
    process: [
      'The look comes from a teacher’s register: squared paper, with today picked out in yellow marker.',
      'Free time slots are never stored. They are calculated from the timetable every time, so nothing goes stale when the timetable changes.',
      'By default the daily report is sent only when there is a problem. A message that says “all is well” every day is soon ignored.',
    ],
    challenges: [
      'Cash passes from hand to hand. A handover stays open until the other person confirms it, and if the sums differ, both numbers are kept.',
      'A student must not be able to check in with a photo sent by a friend, so the QR code changes every 10 seconds.',
      'Two people can book the same free slot at the same moment. A unique index in the database lets only one of them through.',
    ],
    features: [
      'Groups, students and timetable',
      'Attendance, grades and homework',
      'Payments, debtors and cash desk',
      'Staff, salaries and permissions',
      'New client board and branches',
      'Telegram bot and Mini App for parents',
      'Excel and Word reports, lists imported from Excel',
      'Uzbek, Russian and English',
    ],
    results: [
      {
        label: 'Automated tests',
        value: '590+',
      },
      {
        label: 'Scope',
        value: 'Panel, API, bot, Mini App',
      },
      {
        label: 'Status',
        value: 'Launching',
      },
    ],
    architecture:
      'A Vue 3 and Pinia panel talks to an Express API over MongoDB. The Telegram bot, a separate lightweight Mini App for parents and the scheduled messages are built on the same API.',
    captions: [
      'The director’s page: income, attendance, debtors and today’s lessons. The names and sums in these pictures are made up.',
      'Attendance: one button marks everyone present, then only the absent and the late are changed.',
      'The Telegram app for parents and students: attendance, booking an extra lesson, debt.',
      'The new client board shows which step each person has reached.',
      'The weekly timetable keeps the group, the teacher and the room together.',
      'The register on the landing page can be tried out: change today’s mark and the message for the parents appears beside it.',
    ],
  },
  schoolfunds: {
    summary:
      'Accounts for a school class fund: who has paid, what the money went on and how much is left. Parents see it through one link or on Telegram.',
    statement: 'At the end of the year nobody should have to ask “where did our money go?”',
    overview:
      'Lumo helps a class teacher look after the class’s money: monthly payments, expenses, the money carried over from before and today’s balance. Parents follow their own child’s payments on Telegram and the class total in an open report.',
    problem:
      'The fund belongs to the parents, but one person collects it. When the accounts live in a notebook, every expense has to be explained in the group chat again and again.',
    solution:
      'The teacher drops one link into the class chat. It shows how much was collected this month, what it was spent on and what is left. There is nothing to sign up for, and there are no names on the page.',
    role: 'Full-stack: API, data model, panel, open report page, Telegram bot and Mini App.',
    process: [
      'The open report holds only money and a count: “23 of 28 have paid”. It never shows who has not, because no child should be embarrassed in front of the class.',
      'Money collected before the site existed is counted too. Without it the balance would look smaller than it really is.',
      'The report is built as a separate, light page: parents open it on their phones, often on a slow connection.',
    ],
    challenges: [
      'A link can end up with a stranger. So it can be replaced or closed at any moment, and it stops working by itself when the class is archived.',
      'If more is spent than was collected, the balance goes below zero. Showing a zero instead would make the report lie.',
      'Both parents can be connected to the same child. The payment confirmation goes to each of them.',
    ],
    features: [
      'Classes and monthly payment sheets',
      'Lists of who has and has not paid',
      'Expenses and a balance for every class',
      'An open report for parents, without names',
      'Payment confirmations and a monthly reminder on Telegram',
      'Telegram Mini App for parents',
      'Excel and Word reports',
      'Uzbek, Russian and English',
    ],
    results: [
      {
        label: 'Scope',
        value: 'Panel, report, bot, Mini App',
      },
      {
        label: 'What came next',
        value: 'Lumo CRM',
      },
      {
        label: 'Status',
        value: 'In use',
      },
    ],
    architecture:
      'A Vue 3 and Pinia panel, a separately built report page and a Telegram Mini App share one Express API. The data is kept in MongoDB.',
    captions: [
      'The home page: money collected, expenses and the balance of every class. The names and sums in these pictures are made up.',
      'Monthly payments: one press marks who has paid.',
      'What parents see: the link from the class chat on the left, the Telegram app on the right.',
      'Expenses: money carried over, collected and spent, class by class.',
      'The landing page: the first screen already explains what the system does.',
    ],
  },
  ottiz: {
    summary:
      'A dental site that starts with a question: which tooth hurts? Tap it and see the treatment and the price.',
    statement: 'A patient does not know the name of the treatment. They only know where it hurts.',
    overview:
      'O‘ttiz ikki means thirty-two. The page opens with a map of 32 teeth. You tap the one that hurts, choose what you feel, and the site shows the likely treatment, a price range and free appointment times.',
    problem:
      'Clinic sites list their services by medical name. Someone with toothache does not know which one they need, so they either call or leave.',
    solution:
      'The list was turned around: first the tooth and the complaint, then the treatment. The answer also depends on the kind of tooth. Until a dentist has looked, the price is given as a range.',
    role: 'Design and development.',
    process: [
      'I took one rule for colour: blue appears only where the patient has made a mark. The idea comes from the blue paper dentists ask you to bite.',
      'I drew every tooth as its own shape: front teeth, canines and molars all look different.',
      'I moved advice, prices and free times into separate functions and wrote tests for them.',
    ],
    challenges: [
      'The map of the mouth had to work equally well with a finger, a mouse and a keyboard.',
      'Hours that have passed must never be offered, and neither must Sundays.',
      'People write phone numbers in many ways. All of them have to be understood.',
    ],
    features: [
      'Interactive map of 32 teeth',
      'Advice by tooth and complaint',
      'Price ranges',
      'Free days and hours',
      'Full keyboard control',
      'Made for phones too',
    ],
    results: [
      {
        label: 'Focus',
        value: 'The patient’s own words',
      },
      {
        label: 'Scope',
        value: 'Design and code',
      },
      {
        label: 'Status',
        value: 'Finished concept',
      },
    ],
    architecture: 'TypeScript and SVG without a framework, built with Vite.',
    captions: [
      'Pick a tooth and the treatment and price range appear right there.',
      'Booking a visit: hours that have passed are never offered.',
      'The same map on a phone.',
    ],
  },
  unitedoils: {
    summary:
      'A landing page for a chain of oil-change stations: services, products and every branch on one page.',
    statement:
      'People often look for an oil change while already sitting in the car. The page has to answer fast: what, where, and how do I get in touch?',
    overview:
      'United Oils is a one-page site for an oil-change chain. It opens with an engine scene that moves as you scroll, followed by services, products and the list of branches.',
    problem:
      'A chain with many addresses is hard to explain in one message. A customer needs the nearest branch, not a long text about the company.',
    solution:
      'Everything is on one page, in the order the questions come: why here, which services, which oils, where. Every branch opens on the map in one tap.',
    role: 'Frontend: page structure, animation and preparation for search engines.',
    process: [
      'The first screen is not a video but 37 frames loaded in advance. They move as you scroll.',
      'In the product slider the text always stays in place and only fades, so nothing jumps when the slide changes.',
      'The sitemap, robots.txt and a branded 404 page are generated during the build.',
    ],
    challenges: [
      'The frames are heavy, and the page still had to open quickly on a phone.',
      'Many branches had to fit on one page so that the right one is found at once.',
      'In black and gold the text has to be not only handsome but easy to read.',
    ],
    features: [
      'Opening screen that moves with the scroll',
      'Six services explained',
      'Product slider with depth',
      'Branch list that opens on the map',
      'Structured data for search engines',
      'Share picture for Telegram and Facebook',
    ],
    results: [
      {
        label: 'Focus',
        value: 'Business landing page',
      },
      {
        label: 'Scope',
        value: 'Frontend build',
      },
      {
        label: 'Status',
        value: 'Completed',
      },
    ],
    architecture:
      'Vue 3 and Vite. There is no separate server: the text, the services and the branches live in the page’s own files.',
    captions: [
      'The product slider: the chosen oil comes forward.',
      'The branch line: tap one and a link to the map appears.',
    ],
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
      {
        label: 'Focus',
        value: 'Feed performance',
      },
      {
        label: 'Scope',
        value: 'Full-stack build',
      },
      {
        label: 'Status',
        value: 'Shipped',
      },
    ],
    architecture:
      'Express + MongoDB API with cursor pagination, consumed by a Vue 3 frontend with a normalised Pinia cache.',
    captions: [],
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
      {
        label: 'Focus',
        value: 'Conversion flow',
      },
      {
        label: 'Scope',
        value: 'Frontend build',
      },
      {
        label: 'Status',
        value: 'Shipped',
      },
    ],
    architecture: '',
    captions: [],
  },
}
