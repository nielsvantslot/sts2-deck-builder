import { createApp } from 'vue'
import App from './App.vue'
import { vReveal } from './directives/vReveal'
import { router } from './router'
import './styles/global.css'

createApp(App).use(router).directive('reveal', vReveal).mount('#app')
