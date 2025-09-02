import { createApp } from 'vue'
import App from './App.vue'
// 全量引入 Vant 和样式
import Vant from 'vant'
import 'vant/lib/index.css'
import { createMemoryHistory, createRouter } from 'vue-router'
import routes from "./config/route.ts";


const router = createRouter({
    history: createMemoryHistory(),
    routes,
})

const app = createApp(App)
app.use(Vant)
app.use(router)
app.mount('#app')



