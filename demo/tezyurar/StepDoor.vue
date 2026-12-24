<script setup lang="ts">
import { ref } from 'vue'
import { gateOf, listed, sum } from './order.ts'
import SayPanel from './SayPanel.vue'
import { again, cart, gate } from './state.ts'

const pictures = import.meta.glob<string>('./img/dusk-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const TIPS = [5000, 10000, 20000]
const tip = ref(0)
</script>

<template>
  <div class="scene dusk">
    <h2 class="ask big">Buyurtmangiz eshik oldida</h2>
    <div class="stage">
      <div class="picture">
        <img
          :src="pictures[`./img/dusk-${gate}.webp`]"
          :alt="`${gateOf(gate).name} darvoza oldida qog‘oz xaltada ${listed(cart)} turibdi`"
        />
      </div>
    </div>
  </div>
  <SayPanel
    small="Bu konsept: buyurtma hech qayerga yuborilmadi"
    :words="[{ key: 'again', text: 'Yana buyurtma berish' }]"
    @say="again"
  >
    <fieldset class="tips">
      <legend>{{ tip ? 'Sardor sizga rahmat aytdi' : 'Sardorga choychaqa' }}</legend>
      <label v-for="t in TIPS" :key="t">
        <input v-model="tip" class="sr" type="radio" name="tip" :value="t" />
        {{ sum(t) }}
      </label>
    </fieldset>
  </SayPanel>
</template>

<style scoped>
.dusk {
  background: linear-gradient(#1b2280 0%, #5a46b8 34%, #c66bb0 56%, #ff9c78 74%);
}
.picture {
  top: calc(var(--sky) - var(--side) * 0.3);
  --side: max(100cqw, (100cqh - var(--sky)) / 0.49);
}
.tips {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) repeat(3, minmax(0, 1fr));
  align-items: stretch;
}
.tips legend {
  float: left;
  display: flex;
  align-items: center;
  width: auto;
  padding: 0 8px 0 var(--pad);
  font-weight: 650;
  line-height: 1.15;
}
.tips label {
  padding: 17px 4px;
  font-weight: 700;
  text-align: center;
  cursor: pointer;
}
.tips label:hover {
  background: #1b2966;
}
.tips label:has(:checked) {
  background: #fff;
  color: var(--ink);
}
.tips label:has(:focus-visible) {
  outline: 4px solid #fff;
  outline-offset: -8px;
}
@media (max-aspect-ratio: 1/1) {
  .tips label {
    padding: 13px 2px;
  }
}
</style>
