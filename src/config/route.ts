import Index from "../pages/Index.vue";
import Team from "../pages/Team.vue";
import User from "../pages/User.vue";
import Search from "../pages/Search.vue";
import UserEdit from "../pages/UserEdit.vue";
import SearchResult from "../pages/SearchResult.vue";
import Login from "../pages/Login.vue";
import Register from "../pages/Register.vue";

const routes = [
    { path: '/', component: Index, meta: { title: '首页' } },
    { path: '/team', component: Team, meta: { title: '队伍' } },
    { path: '/user', component: User, meta: { title: '个人中心' } },
    { path: '/search', component: Search, meta: { title: '搜索' } },
    { path: '/edit', component: UserEdit, meta: { title: '编辑资料' } },
    { path: '/userlist', component: SearchResult, meta: { title: '用户列表' } },
    { path: '/login', component: Login, meta: { title: '登录' } },
    { path: '/register', component: Register, meta: { title: '注册' } },
    {
        path: '/team/detail/:id',
        component: () => import('../pages/TeamDetails.vue'),
        meta: { title: '队伍详情' }
    }
]


export default routes;