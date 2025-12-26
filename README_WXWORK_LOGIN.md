# 企业微信登录功能配置说明

## 概述
本项目已集成了企业微信登录功能，用户可以通过企业微信直接登录小程序，无需输入用户名和密码。

## 已完成的配置

### 1. manifest.json 配置
已在 `src/manifest.json` 中添加了企业微信小程序插件配置：
```json
"mp-weixin": {
  "plugins": {
    "wxwork": {
      "version": "latest",
      "provider": "wxwork"
    }
  }
}
```

### 2. API 接口
已在 `src/api/user/user.ts` 中添加了企业微信登录相关接口：
- `wxworkLogin(code: string)` - 企业微信登录接口
- `getWxworkUserInfo(userId: string)` - 获取企业微信用户信息接口

### 3. 工具文件
已创建 `src/utils/wxwork.ts` 企业微信登录工具文件，包含：
- `wxworkLogin(options)` - 企业微信登录方法
- `isWxworkSupported()` - 检查是否支持企业微信
- TypeScript 类型定义

## 需要手动完成的步骤

### 1. 修复登录页面
由于TypeScript类型检查问题，需要在 `src/pages/login/index.vue` 中手动添加以下内容：

#### 在 script 部分导入工具：
```typescript
import { wxworkLogin, isWxworkSupported } from '@/utils/wxwork'
```

#### 在 showUserAgreement 方法后添加企业微信登录方法：
```typescript
// 企业微信登录处理
const wxworkLoginHandler = () => {
  console.log('企业微信登录')
  
  // 检查是否同意隐私条款
  if (!isPrivacyAgreed.value) {
    uni.showToast({
      title: '请先同意隐私条款',
      icon: 'none'
    })
    return
  }
  
  // 检查是否支持企业微信
  if (!isWxworkSupported()) {
    uni.showToast({
      title: '当前环境不支持企业微信登录',
      icon: 'none'
    })
    return
  }
  
  // 显示加载提示
  uni.showLoading({
    title: '登录中...'
  })
  
  // 调用企业微信登录
  wxworkLogin({
    success: (res) => {
      console.log('企业微信登录成功，code:', res.code)
      // 发送code到后端进行登录
      handleWxworkLogin(res.code)
    },
    fail: (err) => {
      uni.hideLoading()
      console.error('企业微信登录失败:', err)
      uni.showToast({
        title: '企业微信登录失败，请重试',
        icon: 'none'
      })
    }
  })
}

// 处理企业微信登录
const handleWxworkLogin = async (code: string) => {
  try {
    const res = await userApi.wxworkLogin(code)
    uni.hideLoading()
    console.log('企业微信登录接口返回:', res)
    
    if (res.data && res.data.token) {
      // 使用store设置token
      userStore.setToken(res.data.token)
      uni.showToast({
        icon: 'success',
        title: "登录成功"
      })
      
      // 登录成功后跳转
      const pages = getCurrentPages()
      if (pages.length > 1) {
        uni.navigateBack()
      } else {
        uni.reLaunch({
          url: '/pages/index/index'
        })
      }
    } else {
      uni.showToast({
        title: '企业微信登录失败，请重试',
        icon: 'none'
      })
    }
  } catch (error: any) {
    uni.hideLoading()
    console.error('企业微信登录接口调用失败:', error)
    
    let errorMessage = '企业微信登录失败，请稍后重试'
    if (error.response) {
      const status = error.response.status
      if (status === 401) {
        errorMessage = '企业微信账号未绑定，请联系管理员'
      } else if (status === 403) {
        errorMessage = '账号已被禁用'
      } else if (status === 500) {
        errorMessage = '服务器错误，请稍后重试'
      }
    }
    
    uni.showToast({
      title: errorMessage,
      icon: 'none',
      duration: 3000
    })
  }
}
```

#### 在模板中添加企业微信登录按钮：
```vue
<button class='login-btn' @click='login' :disabled="!isPrivacyAgreed">登录</button>

<!-- 企业微信登录 -->
<view class="divider">
  <view class="divider-line"></view>
  <text class="divider-text">或</text>
  <view class="divider-line"></view>
</view>

<button class='wxwork-login-btn' @click='wxworkLoginHandler'>
  <uni-icons type="weixin" size="20" color="#fff"></uni-icons>
  <text>企业微信登录</text>
</button>
```

#### 在样式中添加相关样式：
```scss
// 分割线样式
.divider {
  display: flex;
  align-items: center;
  margin: 40rpx 0;
  
  .divider-line {
    flex: 1;
    height: 1rpx;
    background-color: #ddd;
  }
  
  .divider-text {
    padding: 0 30rpx;
    font-size: 24rpx;
    color: #999;
  }
}

// 企业微信登录按钮样式
.wxwork-login-btn {
  background-color: #07c160;
  width: 100%;
  border-radius: 40rpx;
  height: 80rpx;
  line-height: 80rpx;
  font-size: 28rpx;
  color: #fff;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  transition: all 0.3s ease;
  
  &:active {
    background-color: #06ad56;
    transform: scale(0.98);
  }
}
```

### 2. 后端接口开发
需要在后端实现以下接口：
- `POST /smt-service-auth/authApi/wxworkLogin` - 处理企业微信登录
- `POST /smt-service-auth/authApi/getWxworkUserInfo` - 获取企业微信用户信息

### 3. 企业微信小程序配置
1. 在企业微信管理后台配置小程序
2. 获取企业微信小程序的 AppID 和 AppSecret
3. 配置回调域名和授权域名

## 功能特点

1. **一键登录**：用户点击企业微信登录按钮即可直接登录
2. **隐私保护**：需要先同意隐私条款才能使用企业微信登录
3. **环境检测**：自动检测当前环境是否支持企业微信登录
4. **错误处理**：完善的错误处理和用户提示
5. **统一认证**：企业微信登录成功后使用相同的token机制

## 使用流程

1. 用户点击"企业微信登录"按钮
2. 系统检查隐私条款是否同意
3. 调用企业微信登录API获取code
4. 将code发送到后端进行验证
5. 后端返回token，前端保存并跳转

## 注意事项

1. 企业微信登录功能仅在微信小程序环境中可用
2. 需要后端配合实现相应的接口
3. 企业微信账号需要与系统账号进行绑定
4. 建议在生产环境中添加更多的安全验证
