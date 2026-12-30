/**
 * 统一请求封装：
 * - 统一前缀 /api，由 Vite 代理转发到 Express（默认 http://localhost:3000）
 * - 携带 Cookie（credentials: 'include'），配合 express-session
 * - 支持 params 查询参数，以及 request.get/post/put/delete 快捷方法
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

export type QueryValue = string | number | boolean | null | undefined

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  headers?: Record<string, string>
  /** URL 查询参数；值为 undefined / null / 空字符串时自动省略 */
  params?: Record<string, QueryValue>
}

function buildUrl(url: string, params?: RequestOptions['params']): string {
  if (!params) return `${BASE_URL}${url}`

  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.append(key, String(value))
  }

  const queryString = search.toString()
  if (!queryString) return `${BASE_URL}${url}`

  const separator = url.includes('?') ? '&' : '?'
  return `${BASE_URL}${url}${separator}${queryString}`
}

async function requestImpl<T>(
  url: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, headers, params } = options

  const res = await fetch(buildUrl(url, params), {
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

export interface RequestFn {
  // 未显式指定泛型时默认 any，与 axios 调用体验保持一致
  <T = any>(url: string, options?: RequestOptions): Promise<T>
  get<T = any>(
    url: string,
    options?: Omit<RequestOptions, 'method' | 'body'>
  ): Promise<T>
  post<T = any>(url: string, body?: unknown, options?: RequestOptions): Promise<T>
  put<T = any>(url: string, body?: unknown, options?: RequestOptions): Promise<T>
  delete<T = any>(url: string, options?: RequestOptions): Promise<T>
}

const request = requestImpl as RequestFn

request.get = (url, options) =>
  requestImpl(url, { ...options, method: 'GET' })

request.post = (url, body, options) =>
  requestImpl(url, { ...options, method: 'POST', body })

request.put = (url, body, options) =>
  requestImpl(url, { ...options, method: 'PUT', body })

request.delete = (url, options) =>
  requestImpl(url, { ...options, method: 'DELETE' })

export { request }
export default request
