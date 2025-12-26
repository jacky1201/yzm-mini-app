import http from '@/utils/request'
const basePath = '/smt-service-auth'
export default {
  async getToken(data: any) {
    return await http.post(`${basePath}/authApi/getTokenToApplet`, { data })
  },
  async getUser(data: any) {
    return await http.post(`${basePath}/authApi/getUserInfo`, data)
  },
  async getLastVersion(data: any) {
    return await http.get(`/smt-service-core-business/dnCodePda/getLastVersion`, data)
  },

  async getQyLogin(data: any) {
    return await http.post(`/smt-service-auth/authApi/weChatlogin`, data)
  },
}
