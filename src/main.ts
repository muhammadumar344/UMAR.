import { createApp } from 'vue'
import App from '@app/App.vue'
import { installProviders } from '@app/providers'
import '@app/styles/main.css'

const app = createApp(App)

installProviders(app)

app.mount('#app')
