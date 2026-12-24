<script setup lang="ts">
import { LOGO } from './shapes'

const ASKED = [
  {
    ask: 'Butun yo‘lni tuyada bosib o‘tamizmi?',
    tell: 'Yo‘q. Shaharlar orasida mikroavtobusda yuramiz, tuyada esa Qizilqumda ikki soat. Tuyaga minmaslik ham mumkin, u holda yo‘lboshchi bilan piyoda borasiz.',
  },
  {
    ask: 'Narxga nima kiradi?',
    tell: 'To‘rt kecha tunash, nonushta va kechki ovqat, yo‘l, tuyalar, yo‘lboshchi va muzey chiptalari. Tushlik va Xivadan qaytish chiptasi alohida.',
  },
  {
    ask: 'O‘tovda sovuq bo‘lmaydimi?',
    tell: 'Har o‘tovda pechka bor, ikki qavat ko‘rpa beramiz. Aprel va oktabrda kechasi 7–10 daraja bo‘ladi, shuning uchun issiq kiyim oling.',
  },
  {
    ask: 'Bolalar bilan borsa bo‘ladimi?',
    tell: 'Sakkiz yoshdan. Kuniga uch-to‘rt soat yo‘l bor, kichikroq bolaga og‘irlik qiladi.',
  },
  {
    ask: 'Rejam o‘zgarsa nima bo‘ladi?',
    tell: 'Yo‘lga chiqishga 14 kun qolguncha pulning hammasi qaytadi. Keyin joyingizni boshqa odamga berishingiz yoki boshqa sanaga ko‘chirishingiz mumkin.',
  },
]
</script>

<template>
  <section id="savollar" class="ask">
    <h2>Yo‘lga chiqishdan oldin</h2>
    <div>
      <details v-for="{ ask, tell } in ASKED" :key="ask" name="savol">
        <summary>{{ ask }}</summary>
        <p>{{ tell }}</p>
      </details>
    </div>
    <footer>
      <svg :viewBox="LOGO.box" aria-hidden="true">
        <path fill-rule="evenodd" :d="LOGO.path" />
      </svg>
      <p>
        Karvon o‘ylab topilgan sayohat. Bu sahifa konsept: narxlar va bo‘sh joylar namuna, yozilgan
        ma’lumot hech qayerga yuborilmaydi. Masofalar va oy fazalari haqiqiy.
      </p>
      <a href="/work/karvon">Loyiha haqida</a>
    </footer>
  </section>
</template>
