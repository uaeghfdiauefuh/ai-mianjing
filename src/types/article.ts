/** 面经文章数据模型 */
export interface Article {
  id: number
  /** 公司，如“字节跳动” */
  company: string
  /** 岗位方向，如“前端开发” */
  category: string
  title: string
  author: string
  /** YYYY-MM-DD */
  date: string
  summary: string
  /** 基础浏览量 */
  views: number
  /** 基础点赞数（不含当前登录用户的点赞） */
  likes: number
  comments: number
  /** 正文段落 */
  content: string[]
}

export type HomeTab = 'recommend' | 'latest'

/** 文章评论 */
export interface Comment {
  id: number
  articleId: number
  author: string
  content: string
  /** 发布时间戳（毫秒） */
  createdAt: number
}

/** 发帖表单数据 */
export interface PostCreateInput {
  title: string
  company: string
  category: string
  summary?: string
  content: string
}
