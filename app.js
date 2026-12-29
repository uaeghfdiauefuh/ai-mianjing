/**
 * express-session-auth
 * 基于 Express + express-session 的 Session 身份认证示例。
 *
 * 接口：
 *   GET  /          公开首页
 *   POST /register 注册（用户名 + 密码）
 *   POST /login    登录，写入 Session 并下发 Cookie
 *   GET  /profile  受保护：返回当前用户信息与 sessionID
 *   POST /logout   受保护：销毁 Session 并清除 Cookie
 */

const express = require('express')
const session = require('express-session')
const crypto = require('crypto')

const app = express()
const PORT = process.env.PORT || 3000
const SESSION_TTL = 30 * 60 * 1000 // 30 分钟

// 解析 JSON 请求体（test.ps1 以 application/json 提交）
app.use(express.json())

// Session 中间件：Cookie 名 connect.sid、httpOnly、30 分钟有效期
app.use(
  session({
    name: 'connect.sid',
    // 示例硬编码密钥；生产环境应通过环境变量 SESSION_SECRET 注入
    secret: process.env.SESSION_SECRET || 'express-session-auth-dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: SESSION_TTL,
      sameSite: 'lax',
    },
  })
)

// 内存用户表：username -> { salt, hash, createdAt }
// 注意：进程重启后数据丢失，仅用于示例；生产环境请替换为数据库。
const users = Object.create(null)

const KEY_LENGTH = 64

/** 使用随机盐 + scrypt 生成密码哈希 */
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, KEY_LENGTH).toString('hex')
  return { salt, hash }
}

/** 常量时间比较，校验密码是否匹配 */
function verifyPassword(password, salt, expectedHash) {
  const actual = crypto.scryptSync(String(password), salt, KEY_LENGTH)
  const expected = Buffer.from(expectedHash, 'hex')
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected)
}

function publicUser(username) {
  return { username }
}

/** 登录拦截中间件 */
function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next()
  }
  return res.status(401).json({ message: '未登录或登录已过期' })
}

// 公开首页
app.get('/', (req, res) => {
  res.json({
    message: 'express-session-auth API',
    endpoints: [
      'GET  /',
      'POST /register',
      'POST /login',
      'GET  /profile',
      'POST /logout',
    ],
  })
})

// 注册
app.post('/register', (req, res) => {
  const { username, password } = req.body || {}

  if (!username || !password) {
    return res.status(400).json({ message: '用户名和密码不能为空' })
  }

  if (users[username]) {
    return res.status(409).json({ message: '用户名已存在' })
  }

  const { salt, hash } = hashPassword(password)
  users[username] = {
    salt,
    hash,
    createdAt: new Date().toISOString(),
  }

  return res.status(201).json({
    message: '注册成功',
    user: publicUser(username),
  })
})

// 登录
app.post('/login', (req, res) => {
  const { username, password } = req.body || {}

  if (!username || !password) {
    return res.status(400).json({ message: '用户名和密码不能为空' })
  }

  const record = users[username]
  const valid =
    record && verifyPassword(password, record.salt, record.hash)

  if (!valid) {
    return res.status(401).json({ message: '用户名或密码错误' })
  }

  // 将用户信息写入 Session，响应结束时自动通过 Set-Cookie 下发 connect.sid
  req.session.user = { username }

  return res.json({
    message: '登录成功',
    user: publicUser(username),
  })
})

// 当前登录用户信息（受保护）
app.get('/profile', requireAuth, (req, res) => {
  return res.json({
    username: req.session.user.username,
    sessionID: req.sessionID,
  })
})

// 退出登录（受保护）
app.post('/logout', requireAuth, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: '退出登录失败' })
    }
    res.clearCookie('connect.sid')
    return res.json({ message: '退出成功' })
  })
})

app.listen(PORT, () => {
  console.log(`express-session-auth 服务已启动: http://localhost:${PORT}`)
})
