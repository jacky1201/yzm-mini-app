/// <reference types='@dcloudio/types' />
import 'vue'

declare module '@vue/runtime-core' {
  type Hooks = App.AppInstance & Page.PageInstance

  interface ComponentCustomOptions extends Hooks {}
}

// 微信小程序和企业微信类型声明
declare global {
  interface WxQyLoginResult {
    code: string
    errMsg: string
  }

  interface WxQyLoginOptions {
    success?: (res: WxQyLoginResult) => void
    fail?: (err: any) => void
    complete?: () => void
  }

  interface WxQy {
    login(options: WxQyLoginOptions): void
  }

  interface Wx {
    qy: WxQy
  }

  const wx: Wx
}
