/**
 * 静态演示版认证实现。
 *
 * 只在 demo 构建中生效：vite.demo.config.ts 把 `@/apis/auth` 别名指向本文件，
 * 正常构建仍使用真实的 src/apis/auth.ts（走 Express 接口）。
 *
 * 账号与登录态存在 localStorage，密码明文比对，仅供 AtomGit Pages 这类
 * 纯静态托管演示使用，不能当作安全实现。
 */
import { ApiError } from '@/utils/request'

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

const USERS_KEY = 'mianjing:demo:users'
const CURRENT_KEY = 'mianjing:demo:current'

interface DemoUser {
  username: string
  password: string
}

function readUsers(): Record<string, DemoUser> {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, DemoUser>
  } catch {
    return {}
  }
}

function writeUsers(users: Record<string, DemoUser>) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch {
    // 存储不可用时静默失败，页面仍可继续
  }
}

function readCurrent(): string {
  try {
    return localStorage.getItem(CURRENT_KEY) || ''
  } catch {
    return ''
  }
}

function writeCurrent(username: string) {
  try {
    if (username) {
      localStorage.setItem(CURRENT_KEY, username)
    } else {
      localStorage.removeItem(CURRENT_KEY)
    }
  } catch {
    // ignore
  }
}

/** 首次打开时写入一个演示账号，手机端无需注册即可登录 */
function seedDemoUser() {
  const users = readUsers()
  if (!users.demo) {
    users.demo = { username: 'demo', password: '123456' }
    writeUsers(users)
  }
}

export function registerApi(username: string, password: string) {
  if (!username || !password) {
    return Promise.reject(new ApiError('用户名和密码不能为空', 400))
  }

  const users = readUsers()
  if (users[username]) {
    return Promise.reject(new ApiError('用户名已存在', 409))
  }

  users[username] = { username, password }
  writeUsers(users)
  return Promise.resolve<RegisterResponse>({
    message: '注册成功',
    user: { username },
  })
}

export function loginApi(username: string, password: string) {
  if (!username || !password) {
    return Promise.reject(new ApiError('用户名和密码不能为空', 400))
  }

  seedDemoUser()
  const record = readUsers()[username]
  if (!record || record.password !== password) {
    return Promise.reject(new ApiError('用户名或密码错误', 401))
  }

  writeCurrent(username)
  return Promise.resolve<LoginResponse>({
    message: '登录成功',
    user: { username },
  })
}

export function getProfileApi() {
  const username = readCurrent()
  if (!username) {
    return Promise.reject(new ApiError('未登录或登录已过期', 401))
  }

  return Promise.resolve<ProfileResponse>({
    username,
    sessionID: 'demo-' + username,
  })
}

export function logoutApi() {
  writeCurrent('')
  return Promise.resolve<MessageResponse>({ message: '退出成功' })
}
