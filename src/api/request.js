import axios from 'axios'
import { ElMessage } from 'element-plus'
import { clearToken, getToken } from '../utils/auth'
import router from '../router'

const request = axios.create({
  timeout: 30000
})

request.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers['X-Admin-Access-Token'] = token
  }
  return config
})

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.message || error.message || '请求失败'
    if (status === 401) {
      clearToken()
      if (router.currentRoute.value.path !== '/login') {
        router.push('/login')
      }
      ElMessage.error('登录已失效，请重新输入运营访问令牌')
    } else {
      ElMessage.error(message)
    }
    return Promise.reject(error)
  }
)

export default request
