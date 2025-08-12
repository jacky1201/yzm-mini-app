# 腾讯地图API配置说明

## 1. 获取腾讯地图API密钥

### 步骤：
1. 访问腾讯位置服务官网：https://lbs.qq.com/
2. 注册腾讯云账号并登录
3. 进入控制台，创建应用
4. 选择"WebServiceAPI"类型
5. 获取API密钥（Key）

## 2. 配置API密钥

在 `src/utils/config.ts` 文件中配置您的腾讯地图API密钥：

```typescript
export const config = {
  // 腾讯地图API配置
  tencent: {
    key: 'your_actual_tencent_map_key_here', // 替换为您的实际密钥
  },
  // ... 其他配置
}
```

## 3. 微信小程序配置

### 3.1 在微信小程序后台配置
1. 登录微信公众平台
2. 进入"开发" -> "开发管理" -> "开发设置"
3. 在"服务器域名"中添加腾讯地图API域名：
   - `https://apis.map.qq.com`

### 3.2 在manifest.json中配置权限
```json
{
  "mp-weixin": {
    "permission": {
      "scope.userLocation": {
        "desc": "需要获取您的位置信息用于稽查记录"
      }
    }
  }
}
```

## 4. API接口说明

### 4.1 逆地理编码接口
- **接口地址**：`https://apis.map.qq.com/ws/geocoder/v1/`
- **请求方式**：GET
- **参数说明**：
  - `location`：经纬度坐标（纬度,经度）
  - `key`：腾讯地图API密钥
  - `get_poi`：是否返回周边POI信息（0为不返回）

### 4.2 返回数据格式
```json
{
  "status": 0,
  "message": "query ok",
  "result": {
    "formatted_addresses": {
      "recommend": "推荐地址",
      "rough": "粗略地址"
    },
    "address_component": {
      "nation": "国家",
      "province": "省份",
      "city": "城市",
      "district": "区县",
      "street": "街道",
      "street_number": "门牌号"
    }
  }
}
```

## 5. 功能特性

### 5.1 位置获取
- 微信小程序优先使用 `wx.getLocation`
- 其他平台使用 `uni.getLocation`
- 自动处理位置权限请求

### 5.2 地址解析
- 使用腾讯地图逆地理编码API
- 返回详细的地址信息
- 支持错误处理和降级方案

### 5.3 坐标系
- 使用GCJ02坐标系（火星坐标系）
- 与微信小程序位置服务保持一致

## 6. 注意事项

1. **API密钥安全**：请妥善保管API密钥，不要提交到代码仓库
2. **请求限制**：注意腾讯地图API的请求频率限制
3. **域名配置**：确保在微信小程序后台正确配置了API域名
4. **权限处理**：应用会自动处理位置权限的请求和检查

## 7. 错误处理

应用包含完整的错误处理机制：
- 位置获取失败时显示提示
- API调用失败时使用默认地址
- 权限被拒绝时引导用户开启权限

## 8. 测试

配置完成后，可以：
1. 在微信开发者工具中测试位置获取功能
2. 检查控制台是否有API调用错误
3. 验证返回的地址信息是否正确
