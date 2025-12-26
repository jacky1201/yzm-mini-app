import { useUserStore } from '../store/user'

// const appGlobalData = getApp().globalData
// const baseUrl = "https://meilin.cinlet.cn/"
// const baseUrl = 'http://139.224.226.25:9001'
// const baseUrl = 'https://qr-uat.emdlz.com.cn'
const baseUrl = 'https://qr.emdlz.com.cn'
//  const baseUrl =  "http://10.34.209.100:19204";	// 顾问端生产环境
// const baseUrl =  "http://10.34.203.133:19098/";	// 顾问端生产环境
const tokenKey = 'accessToken'

// 添加拦截器
const httpInterceptor = {
  // 拦截前触发
  invoke(options: UniApp.RequestOptions) {
    // 1. 非 http 开头需拼接地址
    if (!options.url.startsWith('http')) options.url = baseUrl + options.url

    // 2. 请求超时, 默认 60s
    options.timeout = 10000
    // 3. 添加小程序端请求头标识
    options.header = {
      ...options.header,
    }
    // 4. 添加 token 请求头标识
    // const memberStore = useMemberStore()
    const token = useUserStore().getToken()
    if (token) options.header.Authorization = token
  },
}

// 添加拦截器
uni.addInterceptor('request', httpInterceptor)
uni.addInterceptor('uploadFile', httpInterceptor)

interface Data<T> {
  code: string
  msg: string
  data: T
}

function request<T>(options: UniApp.RequestOptions) {
  return new Promise<Data<T>>((resolve, reject) => {
    const requestTime = new Date().toISOString()
    const fullUrl = options.url.startsWith('http') ? options.url : baseUrl + options.url

    console.log('========== 发起请求 ==========')
    console.log('时间:', requestTime)
    console.log('方法:', options.method || 'GET')
    console.log('URL:', fullUrl)
    console.log('请求头:', options.header)
    console.log('请求数据:', options.data)
    console.log('============================')

    uni.request({
      ...options,
      // 响应成功
      success(res) {
        const responseTime = new Date().toISOString()
        console.log('========== 请求响应 ==========')
        console.log('时间:', responseTime)
        console.log('URL:', fullUrl)
        console.log('状态码:', res.statusCode)
        console.log('响应数据:', res.data)
        console.log('响应头:', res.header)
        console.log('============================')

        // 状态码 2xx， axios 就是这样设计的
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // 2.1 提取核心数据 res.data
          resolve(res.data as Data<T>)
        } else if (res.statusCode === 401) {
          // 401错误  -> 清理用户信息，跳转到登录页
          // const memberStore = useMemberStore()
          // memberStore.clearProfile()
          // uni.navigateTo({ url: '/pages/login/login' })
          console.error('========== 请求 401 未授权 ==========')
          console.error('URL:', fullUrl)
          console.error('响应数据:', res.data)
          console.error('====================================')
          reject(res)
        } else {
          // 其他错误 -> 根据后端错误信息轻提示
          console.error('========== 请求失败 ==========')
          console.error('URL:', fullUrl)
          console.error('状态码:', res.statusCode)
          console.error('响应数据:', res.data)
          console.error('================================')

          const errorMsg = (res.data as Data<T>)?.msg
          const safeMsg = typeof errorMsg === 'string' && errorMsg.trim() ? errorMsg : '请求错误'

          uni.showToast({
            icon: 'none',
            title: safeMsg,
            duration: 2000,
          })
          reject(res)
        }
      },
      // 响应失败
      fail(err) {
        const failTime = new Date().toISOString()
        console.error('========== 请求失败 (fail) ==========')
        console.error('时间:', failTime)
        console.error('URL:', fullUrl)
        console.error('错误对象:', err)
        console.error('错误信息:', err?.errMsg)
        console.error('错误码:', (err as any)?.errno)
        console.error('完整错误:', JSON.stringify(err, null, 2))
        console.error('====================================')

        // 确保错误信息是字符串
        let errorMessage = '网络错误，换个网络试试'
        if (err?.errMsg && typeof err.errMsg === 'string') {
          errorMessage = err.errMsg
        }

        uni.showToast({
          icon: 'none',
          title: errorMessage,
          duration: 2000,
        })
        reject(err)
      },
    })
  })
}

// 文件上传函数
function uploadFile<T>(options: UniApp.UploadFileOption) {
  return new Promise<Data<T>>((resolve, reject) => {
    uni.uploadFile({
      ...options,
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // 解析返回的JSON数据
          const data = JSON.parse(res.data) as Data<T>
          resolve(data)
        } else if (res.statusCode === 401) {
          reject(res)
        } else {
          uni.showToast({
            icon: 'none',
            title: '上传失败',
          })
          reject(res)
        }
      },
      fail(err) {
        uni.showToast({
          icon: 'none',
          title: '上传失败，请重试',
        })
        reject(err)
      },
    })
  })
}

const http = {
  get<T = any>(url: string, params: object, conifg?: UniApp.RequestOptions): Promise<Data<T>> {
    return request<T>({ url, data: params, ...conifg, method: 'GET' })
  },
  post<T = any>(url: string, data: object, conifg?: UniApp.RequestOptions): Promise<Data<T>> {
    return request<T>({ url, data, ...conifg, method: 'POST' })
  },
  uploadFile<T = any>(url: string, data: Partial<UniApp.UploadFileOption>): Promise<Data<T>> {
    return uploadFile<T>({ url, ...data })
  },
}
export default http
// async function http<>({
// 	api,
// 	loading=false,
// 	header={'content-type': 'application/json'},
// 	params=null,
// 	data={},
// 	method="POST"

// }){
// 	// 转换大写
// 	method = method.toUpperCase()

// 	if(loading){
// 		uni.showLoading({
// 			title: '加载中...'
// 		});
// 	}

// 	// 有params拼接api作为query
// 	if(params && method == "POST"){
// 		api = util.parseParam(api, params)

// 	}
// }
