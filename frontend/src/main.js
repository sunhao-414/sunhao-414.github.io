import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { siteConfig } from './config/site'
import { recordView } from './api/blog'
import './styles/main.css'

document.title = siteConfig.title

router.afterEach((to) => {
  if (to.name !== 'post-detail') {
    recordView({ path: to.path })
  }
})

createApp(App).use(router).mount('#app')
