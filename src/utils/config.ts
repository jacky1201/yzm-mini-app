// 应用配置文件
export const config = {
  // 腾讯地图API配置
  tencent: {
    key: 'ZTDBZ-ERPCJ-N2JFN-DHMVI-Y4LVO-S4BCF', // 请替换为实际的腾讯地图API密钥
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

// 获取腾讯地图API密钥
export const getTencentMapKey = () => {
  return config.tencent.key
}
