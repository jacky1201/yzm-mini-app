import http from '@/utils/request'
import { getTencentMapKey } from '@/utils/config'

const basePath = '/smt-service-core-business'

// 稽查记录查询参数接口
interface InspectionListParams {
  startTime: string
  endTime: string
  inspectionPointType: string
  marketName: string
  customerStoreName: string
  pageNum: number
  pageSize: number
}

// 稽查记录数据接口
interface InspectionRecord {
  id: string
  inspectionTime: string
  inspectionPointType: string
  marketName: string
  customerStoreName: string
  scanQuantity: number
}

// 腾讯地图逆地理编码响应接口
interface TencentGeocodeResponse {
  status: number
  message: string
  result: {
    formatted_addresses: {
      recommend: string
      rough: string
    }
    address_component: {
      nation: string
      province: string
      city: string
      district: string
      street: string
      street_number: string
    }
    location: {
      lat: number
      lng: number
    }
  }
}

// 文件上传响应接口
interface UploadResponse {
  url: string
  fileName: string
  fileSize: number
}

// 手动输入保存参数接口
interface ManualInputParams {
  batchNumber: string
  imei: string
  activationDateHHmm: string
}

export default {
  async getInspectionCount(data: any) {
    return await http.get(`${basePath}/inspectionInfoPda/getInspectionCount`, data)
  },

  // 获取稽查记录列表
  async getInspectionList(data: InspectionListParams) {
    return await http.post<{ records: InspectionRecord[] }>(`${basePath}/inspectionInfoPda/queryInspectionInfoList`, data)
  },

  // 获取客户大仓列表
  async getCustomerList() {
    return await http.post<{ customerList: string[]; kaList: string[]; wholesaleMarket: string[] }>(
      `${basePath}/inspectionInfoPda/queryInspectionSelect`,
      {}
    )
  },

  // 腾讯地图逆地理编码 - 根据经纬度获取地址
  async getAddressFromLocation(latitude: number, longitude: number) {
    const key = getTencentMapKey()
    if (!key || key === 'your_tencent_map_key_here') {
      throw new Error('请配置腾讯地图API密钥')
    }
    return await http.get<TencentGeocodeResponse>(
      `https://apis.map.qq.com/ws/geocoder/v1/?location=${latitude},${longitude}&key=${key}&get_poi=0`,
      {}
    )
  },

  // 文件上传接口
  async uploadFile(data: Partial<UniApp.UploadFileOption>) {
    return await http.uploadFile<UploadResponse>('/smt-service-master-data/commonUpload/upload', data)
  },

  // 保存手动输入数据
  async saveManualInput(data: ManualInputParams) {
    return await http.post(`${basePath}/inspectionInfoPda/querySeqListForInspection`, data)
  },

  // 保存稽查数据
  async saveInspectionInfo(data: object) {
    return await http.post(`${basePath}/inspectionInfoPda/saveInspectionInfo`, data)
  },
}
