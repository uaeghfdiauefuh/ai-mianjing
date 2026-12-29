/**
 * 统一请求封装：
 * - 统一前缀 /api，由 Vite 代理转发到 Express（默认 http://localhost:3000）
 * - 携带 Cookie（credentials: 'include'），配合 express-session
 * - 统一解析 JSON 与错误信息
 */

const BASE_URL = '/api'

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(message: string, status: number, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  headers?: Record<string, string>
}

export async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers } = options

  const res = await fetch(`${BASE_URL}${url}`, {
    method,
    credentials: 'include',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    const message =
      (data as { message?: string })?.message || `请求失败（${res.status}）`
    throw new ApiError(message, res.status, data)
  }

  return data as T
}
