//
// import myAxios from '../plugins/MyAxios.ts'
// import { isLogin } from '../store/login.ts'
//
//
//
//
// // 全局前置守卫
// router.beforeEach(async (to, from, next) => {
//     // 如果要访问登录或注册页面，直接通过
//     if (to.path === '/login' || to.path === '/register') {
//         next()
//         return
//     }
//
//     try {
//         const response = await myAxios.get('/user/islogin')
//         if (response.data.code !== 40100 && response.data.data === true) {
//             isLogin.value = true
//             next() // 已登录，继续访问
//         } else {
//             isLogin.value = false
//             next('/login') // 未登录，跳转到登录页
//         }
//     } catch (error) {
//         console.error('登录检查失败:', error)
//         isLogin.value = false
//         next('/login')
//     }
// })
//
// export default router