// 应用配置文件
export const config = {
  // 高德地图API配置
  amap: {
    // Web Service API Key（用于小程序、App等所有平台）
    // 注意：小程序必须使用 Web Service API 类型的 Key，不是 JS API 的 Key
    key: '297e0f4d946eb8df53093a445af44a7c',

    // 安全密钥（仅用于 H5 环境的 JS API，小程序不需要）
    // 如果您的 H5 环境启用了安全密钥，请在此处配置
    // 小程序和 App 环境会忽略此配置
    securityJsCode: '10f61f71faa882d4fee19a9b19cefb58',
  },

  // 应用配置
  app: {
    name: '稽查系统',
    version: '1.0.0',
  },

  // API配置
  api: {
    baseUrl: 'http://139.224.226.25:9001',
    timeout: 10000,
  },
}

// 获取高德地图API密钥
export const getAmapKey = () => {
  return config.amap.key
}

// 获取高德地图安全密钥
export const getAmapSecurityJsCode = () => {
  return config.amap.securityJsCode
}
