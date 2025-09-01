import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore(
  'userStore',
  () => {
    // 使用响应式的token状态
    const token = ref(uni.getStorageSync('token') || '')

    const setToken = (newToken: string) => {
      token.value = newToken
      uni.setStorageSync('token', newToken)
    }

    const getToken = () => {
      return token.value
    }

    const clearToken = () => {
      token.value = ''
      uni.removeStorageSync('token')
    }

    return {
      token,
      setToken,
      getToken,
      clearToken,
    }
  },
  {
    persist: {
      storage: {
        setItem(key, value) {
          uni.setStorageSync(key, value)
        },
        getItem(key) {
          return uni.getStorageSync(key)
        },
      },
    },
  }
)
