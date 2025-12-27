import http from '@/utils/request'
import { geocode, type AmapGeocodeResponse } from '@/utils/amap'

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

// 产品溯源详情 - 历史记录项
export interface ProductDetailsHistoryVo {
  name: string
  time: string
  address: string
  freshness: number | null
  inspector: string | null
  inspectionLocation: string | null
  bu: string | null
  province: string | null
  city: string | null
  createTime: string | null
}

// 产品溯源详情 - 主数据
export interface ProductDetailsVo {
  bachNo: string
  product: string
  productDate: string
  sku: string
  imei: string | null
  qrCode: string | null
  inspectionCount: number
  freshness: number | null
  isZp: boolean
  historyDetails: ProductDetailsHistoryVo[]
}

// 产品溯源详情接口响应
export interface ProductRetrospectDetailsResponse {
  success: boolean
  msg: string
  errorCode: string
  data: ProductDetailsVo
  message: string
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

  // 高德地图逆地理编码 - 根据经纬度获取地址
  // H5 环境使用 @amap/amap-jsapi-loader，其他环境使用 Web Service API
  async getAddressFromLocation(latitude: number, longitude: number): Promise<AmapGeocodeResponse> {
    return await geocode(latitude, longitude)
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

  async getInspectionDetail(data: object) {
    return await http.post(`/smt-service-core-intf/inspectionQuery/queryInspectionDetails`, data)
  },

  // 查询产品溯源详情
  async queryProductRetrospectDetails(data: { qrCode: string }): Promise<ProductRetrospectDetailsResponse> {
    return await http.post<ProductDetailsVo>(`/smt-service-core-intf/inspectionQuery/queryProductDetails`, data) as any
  },
}
