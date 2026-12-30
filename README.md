# express-session-auth · AI 面经

基于 Express + express-session 的登录认证示例，配套 Vue 3 + Vant 的移动端「面经」前端：包含注册、登录、路由守卫、面经列表/详情、点赞收藏与浏览历史等完整交互，并提供 PowerShell 接口测试脚本。

## 功能概览

**后端（Session 认证）**

- 注册、登录、受保护资料接口、退出登录；
- Node 内置 `crypto.scrypt` 加盐哈希存储密码；
- `express-session` 下发 `connect.sid`（`httpOnly`、30 分钟有效期）。

**前端（AI 面经）**

- 登录 / 注册表单与校验，未登录自动跳转登录页，刷新后可用 Cookie 恢复会话；
- 面经首页「推荐 / 最新」切换、文章卡片列表；
- 登录用户可发布面经（公司、岗位方向、标题、摘要、正文），新帖进入列表与详情；
- 文章详情支持发表评论、点赞、收藏、分享，评论数实时更新；
- 收藏、喜欢、浏览历史与「我的」统计页；
- 发帖、评论、点赞 / 收藏 / 历史均通过 `localStorage` 持久化，刷新不丢失；
- 底部四 Tab 导航（面经 / 收藏 / 喜欢 / 我的），Vant 组件按需编译。

> 说明：官方示例面经来自 `src/mock/articles.ts`，用户发帖、评论及点赞收藏等交互保存在浏览器本地；后端目前仅提供认证接口。如需多用户共享帖子与评论，可继续在 `app.js` 增加文章 / 评论接口并将 `src/stores/article.ts` 切换为接口请求。

## 技术栈

- 后端：Node.js + Express 4、express-session、crypto
- 前端：Vue 3、Vue Router 4、Vant 4、TypeScript、Vite
- 测试：PowerShell `Invoke-WebRequest`

## 目录结构

```
session/
├── app.js                  # Express 入口：Session 配置、5 个认证接口
├── index.html              # Vite 入口 HTML
├── vite.config.ts          # Vite 配置（含 /api 代理到 3000 端口）
├── tsconfig.json
├── test.ps1                # 后端接口测试（10 个场景）
└── src/
    ├── apis/auth.ts        # 认证接口封装
    ├── components/         # 公共组件（ArticleCard 文章卡片）
    ├── mock/articles.ts    # 内置面经示例数据
    ├── router/index.ts     # 路由与登录守卫
    ├── stores/
    │   ├── user.ts         # 登录用户状态
    │   └── article.ts      # 文章列表、点赞/收藏/历史状态
    ├── types/article.ts    # 文章类型定义
    ├── utils/
    │   ├── request.ts      # fetch 封装（/api 前缀、携带 Cookie）
    │   └── storage.ts      # localStorage 封装
    ├── views/              # 登录、注册、布局、详情与各 Tab 页面
    ├── App.vue
    └── main.ts
```

## 接口一览

| 方法 | 路径 | 是否需登录 | 说明 |
| --- | --- | --- | --- |
| GET | `/` | 否 | 公开首页 |
| POST | `/register` | 否 | 注册用户（用户名 + 密码） |
| POST | `/login` | 否 | 登录成功后写入 Session 并下发 Cookie |
| GET | `/profile` | 是 | 返回当前登录用户信息与 sessionID |
| POST | `/logout` | 是 | 销毁 Session 并清除 Cookie |

## 快速开始

需要两个终端：

```powershell
# 1. 启动后端，默认 http://localhost:3000
npm start

# 2. 启动前端开发服务器，默认 http://localhost:5173
npm run dev
```

前端开发环境下，`/api/*` 请求会被 Vite 代理并去除 `/api` 前缀转发到 `http://localhost:3000`，例如 `/api/login` → `POST /login`，因此不存在跨域问题。

生产构建：

```powershell
npm run build     # 类型检查 + 打包到 dist/
npm run preview   # 本地预览构建产物
```

运行后端接口测试（需先启动 `npm start`）：

```powershell
powershell -ExecutionPolicy Bypass -File .\test.ps1
```

## 注意事项

- 用户数据与 Session 均保存在进程内存中，重启服务后全部丢失；生产环境需替换为数据库与 Redis 等 Session Store。
- `secret` 为示例硬编码值，实际项目应通过环境变量 `SESSION_SECRET` 注入。
- 前端交互数据保存在浏览器 `localStorage`，仅用于演示，不与其他用户同步。

## 在线演示版（纯静态，可选）

项目需要 Express 提供认证接口，直接把 `dist` 丢到静态托管上登录会失败。仓库另提供一份演示构建：认证改为浏览器本地实现，路由切换 hash 模式，资源用相对路径，可部署到 AtomGit Pages 这类纯静态环境。

```powershell
npm run build:demo   # 产物在 dist-demo/，提交到 pages 分支即可发布
```

演示版内置账号 `demo / 123456`，也可自行注册；账号与登录态存在 `localStorage`，仅供界面演示，不具备安全性。真实认证请使用 `npm start` + `npm run dev` 那套。

## 项目文档

- `docs/AI面经-项目说明文档.docx`：项目说明文档，含功能概览、技术栈、目录结构、接口与状态码、运行与测试、已知限制，以及 18 个常见答辩问题的解答。
