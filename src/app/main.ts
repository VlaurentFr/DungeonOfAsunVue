// Polices et icônes servies par le site : aucune requête vers Google ni Font Awesome (RGPD)
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/cinzel/600.css'
import '@fontsource/cinzel/700.css'
import '@fontsource/cinzel-decorative/700.css'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './styles/main.css'
import 'vue-sonner/style.css'
import './styles/shadcn.css'

import { createApp } from 'vue'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(router)

app.mount('#app')
