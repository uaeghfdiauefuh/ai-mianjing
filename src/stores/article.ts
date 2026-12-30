/**
 * 面经内容仓库：文章列表、推荐/最新排序，当前用户的
 * 点赞、收藏、浏览历史，以及用户发帖与评论。
 * 所有用户产生的数据均持久化到 localStorage。
 */

import { reactive } from 'vue'
import { articles as seedArticles } from '@/mock/articles'
import { loadJSON, saveJSON } from '@/utils/storage'
import type {
  Article,
  Comment,
  HomeTab,
  PostCreateInput,
} from '@/types/article'

const INTERACTIONS_KEY = 'mianjing:interactions:v1'
const POSTS_KEY = 'mianjing:posts:v1'
const COMMENTS_KEY = 'mianjing:comments:v1'
const HISTORY_LIMIT = 50

interface HistoryItem {
  id: number
  time: number
}

interface PersistedInteractions {
  likes: number[]
  favorites: number[]
  history: HistoryItem[]
}

const persisted = loadJSON<PersistedInteractions>(INTERACTIONS_KEY, {
  likes: [],
  favorites: [],
  history: [],
})

/** 用户发布的帖子 */
const storedPosts = loadJSON<Article[]>(POSTS_KEY, [])

/** 按文章 id 归集的评论；JSON 对象键为字符串 */
const storedComments = loadJSON<Record<string, Comment[]>>(COMMENTS_KEY, {})

function persistInteractions(state: {
  likes: number[]
  favorites: number[]
  history: HistoryItem[]
}) {
  saveJSON(INTERACTIONS_KEY, {
    likes: state.likes,
    favorites: state.favorites,
    history: state.history,
  })
}

function genId(): number {
  // 13 位时间戳 + 随机数，仍在安全整数范围内，且不会与内置 1~8 冲突
  return Date.now() + Math.floor(Math.random() * 1000)
}

function today(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const articleStore = reactive({
  /** 官方内置面经 */
  seedArticles: seedArticles as Article[],
  /** 用户发布的面经 */
  userPosts: storedPosts,
  /** articleId -> 评论列表 */
  commentsMap: storedComments,

  activeTab: 'recommend' as HomeTab,

  likes: persisted.likes ?? [],
  favorites: persisted.favorites ?? [],
  history: persisted.history ?? [],

  /** 全部文章 = 用户发帖 + 内置面经 */
  get allArticles(): Article[] {
    return [...this.userPosts, ...this.seedArticles]
  },

  /** 推荐：按热度（点赞、浏览、评论加权）排序 */
  get recommendList(): Article[] {
    return this.allArticles.slice().sort((a, b) => heatOf(b) - heatOf(a))
  },

  /** 最新：按发布日期倒序 */
  get latestList(): Article[] {
    return this.allArticles.slice().sort((a, b) => (a.date < b.date ? 1 : -1))
  },

  get currentList(): Article[] {
    return this.activeTab === 'latest' ? this.latestList : this.recommendList
  },

  get favoriteList(): Article[] {
    return this.favorites
      .map((id) => this.getById(id))
      .filter((a): a is Article => Boolean(a))
  },

  get likedList(): Article[] {
    return this.likes
      .map((id) => this.getById(id))
      .filter((a): a is Article => Boolean(a))
  },

  get historyList(): Array<Article & { viewedAt: number }> {
    return this.history
      .map((item) => {
        const article = this.getById(item.id)
        return article ? { ...article, viewedAt: item.time } : null
      })
      .filter((a): a is Article & { viewedAt: number } => Boolean(a))
  },

  get favoriteCount(): number {
    return this.favorites.length
  },

  get likeCount(): number {
    return this.likes.length
  },

  get historyCount(): number {
    return this.history.length
  },

  getById(id: number | string): Article | undefined {
    const numId = Number(id)
    return (
      this.userPosts.find((a) => a.id === numId) ??
      this.seedArticles.find((a) => a.id === numId)
    )
  },

  isLiked(id: number): boolean {
    return this.likes.includes(id)
  },

  isFavorite(id: number): boolean {
    return this.favorites.includes(id)
  },

  /** 展示用点赞数 = 基础数 + 当前用户是否已赞 */
  displayLikes(article: Article): number {
    return article.likes + (this.isLiked(article.id) ? 1 : 0)
  },

  /** 展示用评论数 = 基础评论数 + 本地新增评论数 */
  displayComments(article: Article): number {
    return article.comments + (this.commentsMap[String(article.id)]?.length ?? 0)
  },

  /** 获取某篇文章的本地评论（按时间正序） */
  getComments(articleId: number | string): Comment[] {
    return this.commentsMap[String(articleId)] ?? []
  },

  toggleLike(id: number) {
    const idx = this.likes.indexOf(id)
    if (idx >= 0) {
      this.likes.splice(idx, 1)
    } else {
      this.likes.unshift(id)
    }
    persistInteractions(this)
  },

  toggleFavorite(id: number) {
    const idx = this.favorites.indexOf(id)
    if (idx >= 0) {
      this.favorites.splice(idx, 1)
    } else {
      this.favorites.unshift(id)
    }
    persistInteractions(this)
  },

  recordView(id: number) {
    const numId = Number(id)
    this.history = this.history.filter((item) => item.id !== numId)
    this.history.unshift({ id: numId, time: Date.now() })
    if (this.history.length > HISTORY_LIMIT) {
      this.history = this.history.slice(0, HISTORY_LIMIT)
    }
    persistInteractions(this)
  },

  clearHistory() {
    this.history = []
    persistInteractions(this)
  },

  /** 发布一篇新面经，返回创建后的文章 */
  addPost(input: PostCreateInput, author: string): Article {
    const paragraphs = input.content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)

    const summary =
      input.summary?.trim() ||
      paragraphs[0]?.slice(0, 60) ||
      input.title.trim()

    const post: Article = {
      id: genId(),
      company: input.company.trim(),
      category: input.category,
      title: input.title.trim(),
      author,
      date: today(),
      summary,
      views: 0,
      likes: 0,
      comments: 0,
      content: paragraphs,
    }

    this.userPosts.unshift(post)
    saveJSON(POSTS_KEY, this.userPosts)
    return post
  },

  /** 为指定文章发表评论 */
  addComment(
    articleId: number | string,
    author: string,
    content: string
  ): Comment {
    const key = String(articleId)
    if (!this.commentsMap[key]) {
      this.commentsMap[key] = []
    }

    const comment: Comment = {
      id: genId(),
      articleId: Number(articleId),
      author,
      content: content.trim(),
      createdAt: Date.now(),
    }

    this.commentsMap[key].push(comment)
    saveJSON(COMMENTS_KEY, this.commentsMap)
    return comment
  },
})

function heatOf(a: Article): number {
  return a.likes * 3 + a.comments * 2 + Math.round(a.views / 10)
}
