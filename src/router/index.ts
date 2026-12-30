import {
  createRouter,
  createWebHistory,
  createWebHashHistory,
  type RouteRecordRaw,
} from 'vue-router'
import { userStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true, title: '登录' },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { public: true, title: '注册' },
  },
  {
    path: '/',
    component: () => import('@/views/LayoutView.vue'),
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/tabbar/HomeView.vue'),
        meta: { title: '面经' },
      },
      {
        path: 'collect',
        name: 'Collect',
        component: () => import('@/views/tabbar/CollectView.vue'),
        meta: { title: '收藏' },
      },
      {
        path: 'like',
        name: 'Like',
        component: () => import('@/views/tabbar/LikeView.vue'),
        meta: { title: '喜欢' },
      },
      {
        path: 'user',
        name: 'User',
        component: () => import('@/views/tabbar/UserView.vue'),
        meta: { title: '我的' },
      },
    ],
  },
  {
    path: '/post/new',
    name: 'PostEdit',
    component: () => import('@/views/PostEditView.vue'),
    meta: { title: '发布面经' },
  },
  {
    path: '/article/:id?',
    name: 'Article',
    component: () => import('@/views/ArticleView.vue'),
    meta: { title: '文章详情' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/home' },
]

const router = createRouter({
  // 静态托管（无后端、无 SPA 回退）时改用 hash 模式，刷新页面不会 404；
  // 正常开发与部署仍使用 history 模式，行为不变。
  history:
    import.meta.env.VITE_DEMO === '1' ? createWebHashHistory() : createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const isPublic = to.matched.some((record) => record.meta.public)

  if (!isPublic) {
    // 刷新页面后内存用户丢失，尝试用已有 Session Cookie 恢复登录态
    if (!userStore.user) {
      try {
        await userStore.fetchProfile()
      } catch {
        // 未登录或会话过期，忽略错误并跳转登录
      }
    }

    if (!userStore.isLogin) {
      return {
        path: '/login',
        query: to.fullPath ? { redirect: to.fullPath } : {},
      }
    }
  } else if (userStore.isLogin) {
    // 已登录用户不再进入登录/注册页
    return { path: '/home' }
  }

  return true
})

router.afterEach((to) => {
  const title = (to.meta.title as string) || ''
  document.title = title ? `${title} - AI 面经` : 'AI 面经'
})

export default router
