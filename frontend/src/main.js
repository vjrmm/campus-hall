import { createApp } from 'vue'
import App from './App.vue'
import router from './router.js' // 路由

const app = createApp(App)
app.use(router) //启用路由

app.mount('#app')