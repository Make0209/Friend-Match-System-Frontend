import {createApp} from 'vue'
import 'vant/lib/index.css'
import './styles/global.css';
import App from './App.vue'
// 全量引入 Vant 和样式
import Vant, {showToast} from 'vant'
import {createMemoryHistory, createRouter} from 'vue-router'
import routes from "./config/route.ts"
import myAxios from "./plugins/MyAxios.ts"
import {isLogin} from "./store/login.ts"
import {getToken, clearAuth} from "./utils/auth.ts"

const router = createRouter({
    history: createMemoryHistory(),
    routes,
})

// 不需要登录验证的页面
const publicPages = ['/login', '/register']

// 全局前置守卫
router.beforeEach(async (to, from, next) => {
    // 如果是公开页面，直接通过
    if (publicPages.includes(to.path)) {
        next()
        return
    }

    // 检查本地是否有 token
    const token = getToken()
    if (!token) {
        // 没有 token，直接跳转登录
        isLogin.value = false
        next('/login')
        return
    }

    // 如果已经知道登录状态，直接判断
    if (isLogin.value === true) {
        next()
        return
    }

    // 检查登录状态（验证 token 是否有效）
    try {
        const response = await myAxios.get('/user/islogin')
        if (response.data.code !== 40100 && response.data.data === true) {
            isLogin.value = true
            next() // 已登录，继续访问
        } else {
            // token 无效，清除本地认证信息
            clearAuth()
            isLogin.value = false
            next('/login') // 未登录，跳转到登录页
        }
    } catch (error) {
        console.error('登录检查失败:', error)
        // 请求失败，清除本地认证信息
        clearAuth()
        showToast("登录验证失败")
        isLogin.value = false
        next('/login')
    }
})

const app = createApp(App)
app.use(Vant)
app.use(router)
app.mount('#app')