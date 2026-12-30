import request from '@/utils/request'

// 获取面经列表参数
export interface ArticlesParams {
  current?: number
  keyWord?: string
  pageSize?: number
  sorter?: string
  stem?: string
}

// 获取面经列表
export const getArticlesAPI = (params: ArticlesParams) => {
  return request.get('/h5/interview/query', {
    params: {
      current: params.current || 1, // 当前页
      pageSize: params.pageSize || 10, // 每页条数
      sorter: params.sorter, // 排序字段 =>  传"weight_desc" 获取 推荐， "不传" 获取 最新
    },
  })
}
