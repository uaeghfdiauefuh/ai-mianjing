/**
 * 面经内容仓库：文章列表、推荐/最新排序，以及当前用户的
 * 点赞、收藏与浏览历史。交互数据持久化到 localStorage。
 */

import { reactive } from 'vue'
import { articles as seedArticles } from '@/mock/articles'
import { loadJSON, saveJSON } from '@/utils/storage'
import type { Article, HomeTab } from '@/types/article'

const STORAGE_KEY = 'mianjing:interactions:v1'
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

const persisted = loadJSON<PersistedInteractions>(STORAGE_KEY, {
  likes: [],
  favorites: [],
  history: [],
})

function persist(state: PersistedInteractions) {
  saveJSON(STORAGE_KEY, {
    likes: state.likes,
    favorites: state.favorites,
    history: state.history,
  })
}

export const articleStore = reactive({
  articles: seedArticles as Article[],
  activeTab: 'recommend' as HomeTab,

  likes: persisted.likes ?? [],
  favorites: persisted.favorites ?? [],
  history: persisted.history ?? [],

  /** 推荐：按热度（点赞、浏览、评论加权）排序 */
  get recommendList(): Article[] {
    return this.articles
      .slice()
      .sort((a, b) => heatOf(b) - heatOf(a))
  },

  /** 最新：按发布日期倒序 */
  get latestList(): Article[] {
    return this.articles.slice().sort((a, b) => (a.date < b.date ? 1 : -1))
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
    return this.articles.find((a) => a.id === numId)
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

  toggleLike(id: number) {
    const idx = this.likes.indexOf(id)
    if (idx >= 0) {
      this.likes.splice(idx, 1)
    } else {
      this.likes.unshift(id)
    }
    persist(this)
  },

  toggleFavorite(id: number) {
    const idx = this.favorites.indexOf(id)
    if (idx >= 0) {
      this.favorites.splice(idx, 1)
    } else {
      this.favorites.unshift(id)
    }
    persist(this)
  },

  recordView(id: number) {
    const numId = Number(id)
    this.history = this.history.filter((item) => item.id !== numId)
    this.history.unshift({ id: numId, time: Date.now() })
    if (this.history.length > HISTORY_LIMIT) {
      this.history = this.history.slice(0, HISTORY_LIMIT)
    }
    persist(this)
  },

  clearHistory() {
    this.history = []
    persist(this)
  },
})

function heatOf(a: Article): number {
  return a.likes * 3 + a.comments * 2 + Math.round(a.views / 10)
}
