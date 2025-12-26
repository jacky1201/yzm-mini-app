import { getAmapKey, getAmapSecurityJsCode } from './config'

// 高德地图逆地理编码响应接口
export interface AmapGeocodeResponse {
  status: string
  info: string
  infocode: string
  regeocode: {
    formatted_address: string
    addressComponent: {
      country: string
      province: string
      city: string
      district: string
      street: string
      streetNumber: string
      adcode: string
      citycode: string
    }
  }
}

// AMap 实例缓存
let amapInstance: any = null
let amapLoadingPromise: Promise<any> | null = null

/**
 * 加载高德地图 API（仅 H5 环境）
 */
async function loadAMap(): Promise<any> {
  // 如果已经加载，直接返回
  if (amapInstance) {
    return amapInstance
  }

  // 如果正在加载，返回加载中的 Promise
  if (amapLoadingPromise) {
    return amapLoadingPromise
  }

  // 检查是否在 H5 环境
  // #ifdef H5
  try {
    // 动态导入 AMapLoader
    // @ts-ignore - 模块可能未安装，运行时会有错误处理
    const AMapLoaderModule = await import('@amap/amap-jsapi-loader')
    const AMapLoader = AMapLoaderModule.default

    const key = getAmapKey()
    if (!key) {
      throw new Error('请配置高德地图API密钥')
    }

    // 如果配置了安全密钥，需要设置 window._AMapSecurityConfig
    // 根据高德地图文档：https://lbs.amap.com/api/javascript-api-v2/guide/abc/amap-vue
    const securityJsCode = getAmapSecurityJsCode()
    if (securityJsCode && typeof window !== 'undefined') {
      // @ts-ignore
      window._AMapSecurityConfig = {
        securityJsCode: securityJsCode,
      }
    }

    amapLoadingPromise = AMapLoader.load({
      key: key,
      version: '2.0',
      plugins: ['AMap.Geocoder'], // 需要使用的插件列表（逆地理编码必需）
    })
      .then((AMap: any) => {
        amapInstance = AMap
        amapLoadingPromise = null
        return AMap
      })
      .catch((error: any) => {
        amapLoadingPromise = null
        console.error('高德地图 JS API 加载失败:', error)
        throw error
      })

    return amapLoadingPromise
  } catch (importError: any) {
    // 如果 @amap/amap-jsapi-loader 未安装，抛出明确的错误
    if (importError?.code === 'MODULE_NOT_FOUND' || importError?.message?.includes('Cannot find module')) {
      throw new Error('请先安装 @amap/amap-jsapi-loader: npm install @amap/amap-jsapi-loader --save')
    }
    throw importError
  }
  // #endif

  // #ifndef H5
  // 非 H5 环境不支持
  throw new Error('当前环境不支持使用 @amap/amap-jsapi-loader，请使用 Web Service API')
  // #endif
}

/**
 * 使用高德地图 JS API 进行逆地理编码（仅 H5 环境）
 */
export async function geocodeByJSAPI(latitude: number, longitude: number): Promise<AmapGeocodeResponse> {
  // #ifdef H5
  try {
    const AMap = await loadAMap()

    return new Promise((resolve, reject) => {
      const geocoder = new AMap.Geocoder({
        // 城市设为北京，默认：全国
        city: '全国',
      })

      // 根据经纬度查询地址信息
      geocoder.getAddress([longitude, latitude], (status: string, result: any) => {
        if (status === 'complete' && result.info === 'OK') {
          // 转换为统一的响应格式
          const response: AmapGeocodeResponse = {
            status: '1',
            info: 'OK',
            infocode: '10000',
            regeocode: {
              formatted_address: result.regeocode.formattedAddress || '',
              addressComponent: {
                country: result.regeocode.addressComponent.country || '',
                province: result.regeocode.addressComponent.province || '',
                city: result.regeocode.addressComponent.city || '',
                district: result.regeocode.addressComponent.district || '',
                street: result.regeocode.addressComponent.street || '',
                streetNumber: result.regeocode.addressComponent.streetNumber || '',
                adcode: result.regeocode.addressComponent.adcode || '',
                citycode: result.regeocode.addressComponent.citycode || '',
              },
            },
          }
          resolve(response)
        } else {
          reject(new Error(result.info || '逆地理编码失败'))
        }
      })
    })
  } catch (error) {
    throw error
  }
  // #endif

  // #ifndef H5
  throw new Error('当前环境不支持使用 JS API，请使用 Web Service API')
  // #endif
}

/**
 * 使用高德地图 Web Service API 进行逆地理编码（支持所有环境）
 */
export async function geocodeByWebService(latitude: number, longitude: number): Promise<AmapGeocodeResponse> {
  const key = getAmapKey()
  if (!key) {
    throw new Error('请配置高德地图API密钥')
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url: `https://restapi.amap.com/v3/geocode/regeo?key=${key}&location=${longitude},${latitude}`,
      method: 'GET',
      timeout: 10000,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data as AmapGeocodeResponse)
        } else {
          reject(new Error(`请求失败，状态码: ${res.statusCode}`))
        }
      },
      fail: (err) => {
        reject(err)
      },
    })
  })
}

/**
 * 检测当前运行平台
 */
function getPlatform(): string {
  // #ifdef H5
  return 'h5'
  // #endif

  // #ifdef MP-WEIXIN
  return 'mp-weixin'
  // #endif

  // #ifdef MP-ALIPAY
  return 'mp-alipay'
  // #endif

  // #ifdef APP-PLUS
  return 'app'
  // #endif

  // 默认返回其他平台
  return 'other'
}

/**
 * 智能选择使用 JS API 或 Web Service API
 * H5 环境优先使用 JS API，小程序和 App 环境直接使用 Web Service API
 */
export async function geocode(latitude: number, longitude: number): Promise<AmapGeocodeResponse> {
  const platform = getPlatform()

  // 小程序和 App 环境直接使用 Web Service API
  // 因为 @amap/amap-jsapi-loader 只支持 H5 环境
  if (platform === 'mp-weixin' || platform === 'mp-alipay' || platform === 'app' || platform === 'other') {
    return await geocodeByWebService(latitude, longitude)
  }

  // H5 环境尝试使用 JS API，失败则降级到 Web Service API
  // #ifdef H5
  try {
    // 检查是否在真正的浏览器环境中
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      // H5 环境优先使用 JS API
      return await geocodeByJSAPI(latitude, longitude)
    } else {
      // 非浏览器环境，使用 Web Service API
      return await geocodeByWebService(latitude, longitude)
    }
  } catch (error: any) {
    // 如果 JS API 失败（包括 USERKEY_PLAT_NOMATCH 错误），降级使用 Web Service API
    console.warn('JS API 调用失败，降级使用 Web Service API:', error?.message || error)
    return await geocodeByWebService(latitude, longitude)
  }
  // #endif

  // 默认使用 Web Service API
  return await geocodeByWebService(latitude, longitude)
}
