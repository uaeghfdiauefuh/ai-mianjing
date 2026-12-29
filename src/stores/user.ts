/**
 * 用户状态管理（轻量 reactive 单例，无需额外安装 Pinia）。
 * 会话本身由后端 Cookie + Session 维持，刷新页面后通过 fetchProfile 恢复。
 */

import { reactive } from 'vue'
import {
  loginApi,
  logoutApi,
  getProfileApi,
  registerApi,
  type UserInfo,
} from '@/apis/auth'

interface UserState {
  user: UserInfo | null
  sessionID: string
  loading: boolean
}

export const userStore = reactive({
  user: null as UserInfo | null,
  sessionID: '',
  loading: false,

  get isLogin() {
    return this.user !== null
  },

  setUser(user: UserInfo | null, sessionID = '') {
    this.user = user
    this.sessionID = sessionID
  },

  async login(username: string, password: string) {
    this.loading = true
    try {
      const data = await loginApi(username, password)
      this.setUser(data.user)
      return data
    } finally {
      this.loading = false
    }
  },

  async register(username: string, password: string) {
    this.loading = true
    try {
      return await registerApi(username, password)
    } finally {
      this.loading = false
    }
  },

  /** 用已有 Cookie 恢复登录态；未登录时后端返回 401，这里清空并抛出 */
  async fetchProfile() {
    const data = await getProfileApi()
    this.setUser({ username: data.username }, data.sessionID)
    return data
  },

  async logout() {
    try {
      await logoutApi()
    } finally {
      // 即使接口异常也清空本地状态
      this.setUser(null)
    }
  },
})
