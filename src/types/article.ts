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
