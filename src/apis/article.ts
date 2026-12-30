import request from '@/utils/request'

/** 获取面经列表参数 */
export interface ArticlesParams {
  /** 当前页 */
  current?: number
  /** 搜索关键词 */
  keyWord?: string
  /** 每页条数 */
  pageSize?: number
  /** 排序字段：传 "weight_desc" 获取推荐，不传获取最新 */
  sorter?: string
  /** 方向（岗位）筛选 */
  stem?: string
}

/**
 * 面经列表响应结构以接口文档为准（Apifox: /h5/interview/query）。
 * 接入页面时可用泛型指定列表项类型，例如 getArticlesAPI<Article>(params)。
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getArticlesAPI = <T = any>(params: ArticlesParams) => {
  return request.get<T>('/h5/interview/query', {
    params: {
      current: params.current || 1, // 当前页
      pageSize: params.pageSize || 10, // 每页条数
      sorter: params.sorter, // 排序字段 => 传 "weight_desc" 获取推荐，"不传" 获取最新
    },
  })
}
