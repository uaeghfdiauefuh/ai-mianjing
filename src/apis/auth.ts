/** 认证相关接口，对应 Express 的 5 个接口中的 4 个业务接口 */

import { request } from '@/utils/request'

export interface UserInfo {
  username: string
}

export interface LoginResponse {
  message: string
  user: UserInfo
}

export interface RegisterResponse {
  message: string
  user: UserInfo
}

export interface ProfileResponse {
  username: string
  sessionID: string
}

export interface MessageResponse {
  message: string
}

/** 注册 */
export function registerApi(username: string, password: string) {
  return request<RegisterResponse>('/register', {
    method: 'POST',
    body: { username, password },
  })
}

/** 登录 */
export function loginApi(username: string, password: string) {
  return request<LoginResponse>('/login', {
    method: 'POST',
    body: { username, password },
  })
}

/** 获取当前登录用户信息（需携带 Session Cookie） */
export function getProfileApi() {
  return request<ProfileResponse>('/profile')
}

/** 退出登录 */
export function logoutApi() {
  return request<MessageResponse>('/logout', { method: 'POST' })
}
