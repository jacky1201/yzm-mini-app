<template>
  <view class="detail-form-container">
  

    <!-- 位置信息 -->
    <view class="location-section" v-if="currentAddress">
      <uni-icons type="location" size="16" color="#666"></uni-icons>
      <text class="location-text" >{{ currentAddress.address || '正在获取位置...' }}</text>
    </view>

         <!-- 稽查产品信息 -->
     <view class="product-section">
       <view class="product-row">
         <text class="section-title">稽查产品</text>
                   <view class="scan-count" @click="showScanDetailPopup">
            <uni-icons type="list" size="16" color="#666"></uni-icons>
            <text class="count-text">已扫描个数: {{  scanArr.length }}</text>
          </view>
       </view>
     </view>

    <!-- 稽查详情表单 -->
    <view class="form-section">
      <!-- 稽查点类型 -->
      <view class="form-item">
        <text class="form-label">稽查点类型:</text>
        <view class="form-selector" @click="showInspectionTypeSelector">
          <text class="selector-text">{{ selectedInspectionType || '请选择' }}</text>
          <uni-icons type="right" size="16" color="#666"></uni-icons>
        </view>
      </view>

             <!-- 批发市场 -->
       <view class="form-item" v-if="selectedInspectionType === '批发市场'">
         <text class="form-label">批发市场:</text>
        
         <!-- <uni-combox
            v-model="marketName"
            :candidates="wholesaleMarket"
            placeholder="请选择或输入批发市场"
            :filter="true"
            :clear-icon="true"
            @change="onMarketChange"
          /> -->
          <cus-selects-fan
            :value="marketName"
            :data="wholesaleMarket"
            noDataText="请选择或输入批发市场"
            filterable
            :searchType="1"
            :clearable='true'
            :size="360"
            @change="onMarketChange"
          />
       </view>
         <!-- 档口名称 -->
         <view class="form-item" v-if="selectedInspectionType === '批发市场'">
          <text class="form-label">档口名称:</text>
        
          <view class="store-location-container">
            <uni-easyinput
              v-model="backupField2"
              placeholder="请输入档口名称"
              :clearable="true"
              maxlength="100"
              class="input-field"
            />
          </view>
        </view>
               <!-- 客户大仓 -->
        <view class="form-item" v-if="selectedInspectionType === '客户大仓'">
          <text class="form-label">客户大仓:</text>
          <!-- <uni-combox
            v-model="selectedCustomer"
            :candidates="customerList"
            placeholder="请选择或输入客户大仓"
            :filter="true"
            :clear-icon="true"
            @change="onCustomerChange"
          /> -->

          <cus-selects-fan
            :value="selectedCustomer"
            :data="customerList"
            noDataText="请选择或输入客户大仓"
            filterable
            :searchType="1"
            :clearable='true'
            :size="360"
            @change="onCustomerChange"
          />
        </view>

        <!-- KA门店 -->
        <view class="form-item" v-if="selectedInspectionType === 'KA门店'">
          <text class="form-label">KA门店:</text>
          <!-- <uni-combox
            v-model="selectedKa"
            :candidates="kaList"
            placeholder="请选择或输入KA门店"
            :filter="true"
            :clear-icon="true"
            @change="onKaChange"
          /> -->

          <cus-selects-fan
            :value="selectedKa"
            :data="kaList"
            noDataText="请选择或输入KA门店"
            filterable
            :searchType="1"
            :clearable='true'
            :size="360"
            @change="onKaChange"
          />
        </view>
        <view class="form-item" v-if="selectedInspectionType === 'KA门店'">
          <text class="form-label">门店名称:</text>
          <view class="store-location-container">
           <view class="store-info" @click="chooseStoreLocation">
             <view class="store-name-section">
               <text class="store-name">{{ backupField2 || '请选择门店位置' }}</text>
             </view>
             <uni-icons type="location" size="16" color="#007AFF"></uni-icons>
           </view>
           <text class="location-tip">点击选择门店位置</text>
         </view>
        </view>

       <!-- 其他门店 -->
       <view class="form-item" v-if="selectedInspectionType === '其他类型'">
         <text class="form-label">其他类型:</text>
         <uni-data-select
            v-model="otherTypeName"
            :localdata="otherType"
            placeholder="请选择其他类型"
            :filter="true"
            :clear-icon="true"
          />
       </view>
       <view class="form-item" v-if="selectedInspectionType === '其他类型'">
         <text class="form-label">其他名称:</text>
         <uni-easyinput
              v-model="backupField2"
              placeholder="请输入其他名称"
              :clearable="true"
              maxlength="100"
              class="input-field"
            />
       </view>


       <view class="form-item" v-if="selectedInspectionType === '非KA零售店'">
         <text class="form-label">门店名称:</text>
         <view class="store-location-container">
           <view class="store-info" @click="chooseStoreLocation">
             <view class="store-name-section">
               <text class="store-name">{{ notKaStoreName || '请选择门店位置' }}</text>
             </view>
             <uni-icons type="location" size="16" color="#007AFF"></uni-icons>
           </view>
           <text class="location-tip">点击选择门店位置</text>
         </view>
       </view>
     
      <!-- 操作按钮 -->
      <view class="action-buttons">
        <button 
           class="action-btn manual-btn" 
           @click="handleManualInput"
         >
           手动输入
         </button>
        <button 
          class="action-btn scan-btn" 
          @click="startScan"
          :disabled="!canStartScan"
        >
          <uni-icons type="scan" size="16" color="#fff"></uni-icons>
          开始扫码
        </button>
      </view>
    </view>

    <!-- 图片上传区域 -->
    <view class="upload-section">
      <!-- 门头照 -->
      <view class="upload-item">
                 <view class="upload-title">
           <text class="upload-label">门头照 <text class="required">*</text></text>
           <text class="upload-count">{{ storefrontPhotos.length }}/1</text>
         </view>
        <view class="upload-content">
           <uni-file-picker
             v-model="storefrontPhotos"
             fileMediatype="image"
             mode="grid"
             :limit="1"
             :image-styles="imageStyles"
             :sourceType="['camera']"
             @select="onStorefrontSelect"
             @delete="onStorefrontDelete"
           >
             <view class="upload-placeholder">
               <uni-icons type="camera" size="32" color="#ccc"></uni-icons>
             </view>
           </uni-file-picker>
         </view>
                 <text class="upload-tip">门头照必传，只能拍照(不可用相册)</text>
      </view>

      <!-- 稽查点场景照片 -->
      <view class="upload-item">
        <view class="upload-title">
          <text class="upload-label">稽查点场景照片 <text class="required">*</text></text>
          <text class="upload-count">{{ inventoryPhotos.length }}/5</text>
        </view>
        <view class="upload-content">
          <uni-file-picker
            v-model="inventoryPhotos"
            fileMediatype="image"
            mode="grid"
            :limit="5"
            :image-styles="imageStyles"
            @select="onInventorySelect"
            @delete="onInventoryDelete"
          >
            <view class="upload-placeholder">
              <uni-icons type="camera" size="32" color="#ccc"></uni-icons>
            </view>
          </uni-file-picker>
        </view>
        <text class="upload-tip">扫码货物的仓库或货架照片（至少1张）</text>
      </view>

      <!-- 产品细节照 -->
      <view class="upload-item">
        <view class="upload-title">
          <text class="upload-label">产品细节照</text>
          <text class="upload-count">({{ productPhotos.length }})</text>
        </view>
        <view class="upload-content">
          <uni-file-picker
            v-model="productPhotos"
            fileMediatype="image"
            mode="grid"
            :limit="5"
            :image-styles="imageStyles"
            @select="onProductSelect"
            @delete="onProductDelete"
          >
            <view class="upload-placeholder">
              <uni-icons type="camera" size="32" color="#ccc"></uni-icons>
            </view>
          </uni-file-picker>
        </view>
      </view>
    </view>

    <!-- 说明记录 -->
    <view class="description-section">
      <view class="section-title">说明记录</view>
      <textarea 
        class="description-input" 
        placeholder="请输入..." 
        v-model="description"
        maxlength="500"
      ></textarea>
    </view>

         <!-- 提交按钮 -->
     <view class="submit-section">
       <button class="submit-btn" @click="submitForm" :disabled="!canSubmit">
         提交
       </button>
     </view>

           <!-- 手动输入弹窗 -->
      <uni-popup ref="manualInputPopup" type="bottom" :mask-click="false">
        <view class="manual-input-popup">
          <view class="popup-header">
            <button class="popup-btn cancel-btn" @click="closeManualInput">
              取消
            </button>
            <button class="popup-btn confirm-btn" @click="confirmManualInput">
              确定
            </button>
          </view>
          
         <view class="popup-content">
          <view class="popup-form-item">
               <view class="popup-label">
                 <text class="label-text">示例：</text>
               </view>
               <image :src="examplePng" 
               mode="widthFix" 
               ></image>
          </view>
             <!-- 批次号 -->
             <view class="popup-form-item">
               <view class="popup-label">
                 <text class="label-text">批次号</text>
                 <text class="required-mark">*</text>
               </view>
               <uni-datetime-picker
                 v-model="batchNumber"
                 type="date"
                 return-type="timestamp"
                 :clear-icon="false"
                 @change="onBatchDateChange"
               >
                 <view class="popup-date-display">
                   <text class="date-text">{{ formatBatchDate() }}</text>
                   <uni-icons type="calendar" size="16" color="#666"></uni-icons>
                 </view>
               </uni-datetime-picker>
             </view>
             
                          <!-- 生产时间 -->
              <view class="popup-form-item">
                <view class="popup-label">
                  <text class="label-text">生产时间</text>
                  <text class="required-mark">*</text>
                </view>
                <picker
                  mode="time"
                  :value="productionTimeValue"
                  @change="onProductionTimeChange"
                  style="width: 100%;"
                >
                  <view class="popup-time-display">
                    <text class="time-text">{{ formatProductionTime() }}</text>
                    <uni-icons type="clock" size="16" color="#666"></uni-icons>
                  </view>
                </picker>
              </view>
             
                          <!-- 班次号 -->
              <view class="popup-form-item">
                <view class="popup-label">
                  <text class="label-text">班次号</text>
                  <text class="required-mark">*</text>
                </view>
                <input 
                  class="popup-input" 
                  placeholder="请输入班次号" 
                  v-model="shiftNumber"
                  @input="onShiftNumberBlur"
                />
              </view>
           </view>
        </view>
      </uni-popup>

      <!-- 扫码详情弹窗 -->
      <uni-popup ref="scanDetailPopup" type="center" >
        <view class="scan-detail-popup">
          <view class="popup-header">
            <text class="popup-title">稽查产品明细</text>
          </view>
          <view class="popup-content">
            <view v-if="scanArr.length === 0" class="empty-state">
              <text class="empty-text">暂无扫码记录</text>
            </view>
            <view v-else class="scan-list">
              <view 
                v-for="(item, index) in scanArr" 
                :key="index" 
                class="scan-item"
              >
                <view class="scan-info">
                  <text class="qrcode-text">{{ item.qrcode }}</text>
                  <text class="type-text">{{ item.type === 'scan' ? '扫码' : '手动' }}</text>
                </view>
                <button 
                  class="delete-btn" 
                  @click="deleteScanItem(index)"
                >
                  删除
                </button>
              </view>
            </view>
          </view>
          <!-- <view class="popup-footer">
            <button class="close-btn" @click="closeScanDetailPopup">
              <uni-icons type="close" size="16" color="#fff"></uni-icons>
            </button>
          </view> -->
        </view>
      </uni-popup>

    
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import businessApi from '@/api/business'
import examplePng from '@/static/image/example.png'
import { useUserStore } from '@/store/user'
import cusSelectsFan from "@/components/cus-selects-fan/cus-selects-fan.vue"
const userStore = useUserStore()

// 登录状态检查
const isLoggedIn = computed(() => {
	return !!userStore.getToken()
})

// 检查登录状态的通用方法
const checkLoginStatus = () => {
	if (!isLoggedIn.value) {
		uni.showModal({
			title: '提示',
			content: '请先登录后使用此功能',
			confirmText: '去登录',
			cancelText: '取消',
			success: (res) => {
				if (res.confirm) {
					uni.navigateTo({
						url: '/pages/login/index'
					})
				}
			}
		})
		return false
	}
	return true
}
// 位置信息
const currentAddress = ref()
const latitude = ref<number>(0)
const longitude = ref<number>(0)

// 稽查点类型选项
const inspectionTypeOptions = [
  '批发市场',
  '客户大仓',
  'KA门店',
  '非KA零售店',
  '其他类型'
]

const otherType = ref<{text:string,value:string}[]>([
  {text:'物流园',value:'物流园'},
  {text:'流通批',value:'流通批'},
  {text:'货运站',value:'货运站'},
  {text:'其他',value:'其他'}
])
const selectedInspectionType = ref<string>('')

// 批发市场名称
const marketName = ref<string>('')

// 客户大仓列表
const customerList = ref<{label:string,value:string}[]>([])
const selectedCustomer = ref<string>('')

// KA门店列表
const kaList = ref<{label:string,value:string}[]>([])
const selectedKa = ref<string>('')

// 其他门店名称
const otherTypeName = ref<string>('')

// 档口名称
const backupField2 = ref<string>('')

// 非KA零售店名称
const notKaStoreName = ref<string>('')

// 扫描计数
const scanArr= ref<{qrcode:string,type:'scan' | 'manual'}[]>([])

// 图片上传
const storefrontPhotos = ref<any[]>([])
const inventoryPhotos = ref<any[]>([])
const productPhotos = ref<any[]>([])

// 图片样式配置
const imageStyles = {
  width: 120,
  height: 120
}

// 说明记录
const description = ref<string>('')

// 手动输入弹窗相关
const manualInputPopup = ref<any>(null)
const batchNumber = ref<number>(0)
const productionTimeValue = ref<string>('')
const shiftNumber = ref<string>('')

// 扫码详情弹窗相关
const scanDetailPopup = ref<any>(null)

// 计算属性
const canStartScan = computed(() => {
  if (!selectedInspectionType.value) return false
  
  switch (selectedInspectionType.value) {
    case '批发市场':
      return marketName.value.trim() && backupField2.value.trim()
    case '客户大仓':
      return selectedCustomer.value
    case 'KA门店':
      return selectedKa.value
    case '其他类型':
      return otherTypeName.value.trim() && backupField2.value.trim()
    case '非KA零售店':
      return notKaStoreName.value.trim()
    default:
      return false
  }
})

const canSubmit = computed(() => {
  // 检查基本信息是否完整
  const hasBasicInfo = canStartScan.value
  // 检查门头照是否已上传（必传）
  const hasStorefrontPhoto = storefrontPhotos.value.length > 0 
  // 检查稽查点场景照片是否已上传（必传）
  const hasInventoryPhoto = inventoryPhotos.value.length > 0 
  console.log(scanArr.value)
  return hasBasicInfo  && hasStorefrontPhoto && hasInventoryPhoto && scanArr.value.length > 0
})

// WGS84转GCJ02坐标转换（简化版）
const wgs84ToGcj02 = (lng: number, lat: number): [number, number] => {
  // 这里应该使用完整的坐标转换算法
  // 为了演示，这里使用简化处理
  // 实际项目中建议使用专业的坐标转换库
  return [lng, lat]
}

// 检查微信小程序位置权限
const checkLocationPermission = (): Promise<boolean> => {
  return new Promise((resolve) => {
    // #ifdef MP-WEIXIN
    // @ts-ignore
    wx.getSetting({
      success: (res: any) => {
        if (res.authSetting['scope.userLocation']) {
          resolve(true)
        } else {
          resolve(false)
        }
      },
      fail: () => {
        resolve(false)
      }
    })
    // #endif
    
    // #ifndef MP-WEIXIN
    resolve(true)
    // #endif
  })
}

// 请求位置权限
const requestLocationPermission = (): Promise<boolean> => {
  return new Promise((resolve) => {
    // #ifdef MP-WEIXIN
    // @ts-ignore
    wx.authorize({
      scope: 'scope.userLocation',
      success: () => {
        resolve(true)
      },
      fail: () => {
        resolve(false)
      }
    })
    // #endif
    
    // #ifndef MP-WEIXIN
    resolve(true)
    // #endif
  })
}

// 获取位置信息
const getLocation = async () => {
  // #ifdef MP-WEIXIN
  // 微信小程序使用wx.getLocation
  const hasPermission = await checkLocationPermission()
  
  if (!hasPermission) {
    const granted = await requestLocationPermission()
    if (!granted) {
      uni.showModal({
        title: '位置权限',
        content: '需要获取您的位置信息，请在设置中开启位置权限',
        showCancel: false
      })
      return
    }
  }
  
  // @ts-ignore
  wx.getLocation({
    type: 'gcj02',
    success: async (res: any) => {
      latitude.value = res.latitude
      longitude.value = res.longitude
      
      try {
        // 调用高德地图API获取详细地址
        const addressResponse:any = await businessApi.getAddressFromLocation(res.latitude, res.longitude)
        console.log('高德地图响应:', addressResponse)
       
        if (addressResponse.status === '1' && addressResponse.regeocode) {
          const addrComponent = addressResponse.regeocode.addressComponent

          currentAddress.value = {
            addInfo: {
              adcode: addrComponent.adcode || '',
              district: addrComponent.district || '',
              province: addrComponent.province || '',
              city: addrComponent.city || '',
              city_code: addrComponent.citycode || addrComponent.adcode?.substring(0, 6) || '',
            },
            address: addressResponse.regeocode.formatted_address || '',
          }
          
        } else {
          // 如果高德地图API失败，使用默认地址
          console.warn('高德地图API调用失败:', addressResponse.info || '未知错误')
        }
      } catch (error) {
        console.error('获取地址信息失败:', error)
        // 使用默认地址
      }
    },
    fail: (err: any) => {
      console.error('获取位置失败:', err)
      uni.showToast({
        title: '获取位置失败',
        icon: 'none'
      })
    }
  })
  // #endif
  
  // #ifndef MP-WEIXIN
  // 其他平台使用uni.getLocation
  uni.getLocation({
    type: 'gcj02',
    success: async (res) => {
      latitude.value = res.latitude
      longitude.value = res.longitude
      
      try {
        // 调用高德地图API获取详细地址
        const addressResponse:any = await businessApi.getAddressFromLocation(res.latitude, res.longitude)
        
        if (addressResponse.status === '1' && addressResponse.regeocode) {
          const addrComponent = addressResponse.regeocode.addressComponent
          currentAddress.value = {
            addInfo: {
              adcode: addrComponent.adcode || '',
              district: addrComponent.district || '',
              province: addrComponent.province || '',
              city: addrComponent.city || '',
              city_code: addrComponent.citycode || addrComponent.adcode?.substring(0, 6) || '',
            },
            address: addressResponse.regeocode.formatted_address || '',
          }
        } else {
          // 如果高德地图API失败，使用默认地址
          currentAddress.value = {
            addInfo: {
              adcode: '',
              district: '',
              province: '',
              city: '',
              city_code: '',
            },
            address: `上海市XXXXX区xxxx街道181号`,
          }
          console.warn('高德地图API调用失败:', addressResponse.info || '未知错误')
        }
      } catch (error) {
        console.error('获取地址信息失败:', error)
        // 使用默认地址
        currentAddress.value = {
          addInfo: {
            adcode: '',
            district: '',
            province: '',
            city: '',
            city_code: '',
          },
          address: `上海市XXXXX区xxxx街道181号`,
        }
      }
    },
    fail: (err) => {
      console.error('获取位置失败:', err)
      uni.showToast({
        title: '获取位置失败',
        icon: 'none'
      })
    }
  })
  // #endif
}

// 显示稽查点类型选择器
const showInspectionTypeSelector = () => {
  uni.showActionSheet({
    itemList: inspectionTypeOptions,
    success: (res) => {
      const selectedIndex = res.tapIndex
      selectedInspectionType.value = inspectionTypeOptions[selectedIndex]
      // 重置相关字段
      marketName.value = ''
      selectedCustomer.value = ''
      selectedKa.value = ''
      otherTypeName.value = ''
      backupField2.value = ''
      notKaStoreName.value = ''
    }
  })
}
// 批发市场选择变化
const onMarketChange = (value: string) => {
  marketName.value = value
  console.log('选择的批发市场:', value)
}
// 客户大仓选择变化
const onCustomerChange = (value: string) => {
  selectedCustomer.value = value
  console.log('选择的客户大仓:', value)
}

// KA门店选择变化
const onKaChange = (value: string) => {
  selectedKa.value = value
  console.log('选择的KA门店:', value)
}

// 选择门店位置
const chooseStoreLocation = () => {
  uni.chooseLocation({
    success: (res) => {
      console.log('选择位置成功:', res)
      
      if (selectedInspectionType.value === '批发市场' || selectedInspectionType.value === 'KA门店') {
        // 批发市场：设置档口名称
        backupField2.value = res.name || '未知档口'
      } else if (selectedInspectionType.value === '其他类型') {
        // 其他门店：只保留name字段
        otherTypeName.value = res.name || '未知门店'
      } else if (selectedInspectionType.value === '非KA零售店') {
        // 非KA零售店：只保留name字段
        notKaStoreName.value = res.name || '未知门店'
      }
      
      uni.showToast({
        title: '位置已选择',
        icon: 'success'
      })
    },
    fail: (err) => {
      console.error('选择位置失败:', err)
      if (err.errMsg.includes('auth deny')) {
        uni.showModal({
          title: '位置权限被拒绝',
          content: '请在设置中开启位置权限，或手动输入门店信息',
          showCancel: false
        })
      } else {
        uni.showToast({
          title: '选择位置失败',
          icon: 'none'
        })
      }
    }
  })
}

// 手动输入
const handleManualInput = () => {
  // 重置表单数据
  batchNumber.value = 0
  productionTimeValue.value = ''
  shiftNumber.value = ''
  // 打开弹窗
  manualInputPopup.value?.open()
}

// 批次号日期变化
const onBatchDateChange = (value: number) => {
  batchNumber.value = value
}

// 生产时间变化
const onProductionTimeChange = (e: any) => {
  productionTimeValue.value = e.detail.value
}

// 格式化批次号日期显示
const formatBatchDate = (): string => {
  if (!batchNumber.value) return '请选择日期'
  const date = new Date(batchNumber.value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}${month}${day}`
}

// 格式化生产时间显示
const formatProductionTime = (): string => {
  if (!productionTimeValue.value) return '请选择时间'
  return productionTimeValue.value
}

// 关闭手动输入弹窗
const closeManualInput = () => {
  manualInputPopup.value?.close()
}

// 显示扫码详情弹窗
const showScanDetailPopup = () => {
  scanDetailPopup.value?.open()
}

// 关闭扫码详情弹窗
const closeScanDetailPopup = () => {
  scanDetailPopup.value?.close()
}

// 删除扫码记录
const deleteScanItem = (index: number) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条记录吗？',
    success: (res) => {
      if (res.confirm) {
        scanArr.value.splice(index, 1)
        uni.showToast({
          title: '删除成功',
          icon: 'success'
        })
      }
    }
  })
}

// 确认手动输入
const confirmManualInput = async () => {
  // 验证批次号（必填）
  if (!batchNumber.value) {
    uni.showToast({
      title: '请选择批次号日期',
      icon: 'none'
    })
    return
  }
  // 验证班次号（必填）
  if (!productionTimeValue.value.trim()) {
    uni.showToast({
      title: '请输入生产时间',
      icon: 'none'
    })
    return
  }
  // 验证班次号（必填）
  if (!shiftNumber.value.trim()) {
    uni.showToast({
      title: '请输入班次号',
      icon: 'none'
    })
    return
  }
  const params = {
      batchNumber: formatBatchDate(),
      imei: shiftNumber.value.trim(),
      activationDateHHmm: productionTimeValue.value || ''
    }
  scanArr.value.push({
      qrcode:`${params.batchNumber}-${params.activationDateHHmm}-${params.imei}`,
      type:'manual',
  })
  uni.showToast({
      title: '添加成功',
      icon: 'none'
  })
  manualInputPopup.value?.close()
  return false
  try {
    uni.showLoading({ title: '查询中...' })
    
    // 准备接口参数
    const params = {
      batchNumber: formatBatchDate(),
      imei: shiftNumber.value.trim(),
      activationDateHHmm: productionTimeValue.value || ''
    }
    
    console.log('手动输入数据:', params)
    
    // 调用接口保存数据
    const response = await businessApi.saveManualInput(params)
    if(response.data.length){
        manualInputPopup.value?.close()
        uni.showModal({
            title: '提示',
            content: `查询到${response.data.length}条数据，是否继续？`,
            success: (res) => {
                if (res.confirm) {
                    // scannedCount.value+=response.data.length
                    
                    response.data.forEach((item:any)=>{
                        scanArr.value.push({
                            qrcode:item.codeValue1,
                            type:'manual',
                        })
                    })
                    uni.showToast({
                        title: '添加成功',
                        icon: 'none'
                    })
                } else {
                    console.log('用户点击了取消')
                }
            }
        })
    }else{
      manualInputPopup.value?.close()
        uni.showModal({
            title: '提示',
            content: '未查询到相关数据，是否添加通配符添加？',
            success: (res) => {
              if(res.confirm){
                scanArr.value.push({
                    qrcode:`${params.batchNumber}-${params.activationDateHHmm}-${params.imei}*`,
                    type:'manual',
                })
                uni.showToast({
                    title: '添加成功',
                    icon: 'none'
                })
              }
            }
        })
    }
 
  } catch (error) {
    console.error('保存手动输入数据失败:', error)
    uni.showToast({
      title: '保存失败，请重试',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}

// 开始扫码
const startScan = () => {
  if (!canStartScan.value) {
    uni.showToast({
      title: '请先填写基础信息',
      icon: 'none'
    })
    return
  }
  
  // 递归扫码函数
  const scanLoop = () => {
    uni.scanCode({
      success: (res) => {
        let url = res.result
        if(scanArr.value.find((item:any)=>item.qrcode === url)){
          uni.showToast({
            title: '此二维码已扫描',
            icon: 'none'
          })

           // 扫码成功后继续扫码
           setTimeout(() => {
            scanLoop()
          }, 500) // 延迟500ms后继续扫码
          return
        }
        if (url.startsWith('https://qr.emdlz.com.cn') || url.startsWith('https://qr.emdlz.com.cn')) {
          scanArr.value.push({
            qrcode: url,
            type: 'scan',
          })
          uni.showToast({
            title: '扫码成功',
            icon: 'success'
          })
          // 扫码成功后继续扫码
          setTimeout(() => {
            scanLoop()
          }, 500) // 延迟500ms后继续扫码
        } else {
          uni.showToast({
            title: '二维码不合法',
            icon: 'none'
          })
          // 二维码不合法也继续扫码
          setTimeout(() => {
            scanLoop()
          }, 500)
        }
      },
      fail: (err) => {
        console.error('扫码失败:', err)
        // 扫码失败时询问用户是否继续
        uni.showModal({
          title: '关闭连续扫码',
          content: '是否继续扫码？',
          cancelText:'关闭',
          confirmText:'继续',
          success: (modalRes) => {
            if (modalRes.confirm) {
              // 用户选择继续扫码
              scanLoop()
            } else {
              // 用户选择取消
              uni.showToast({
                title: '已停止扫码',
                icon: 'none'
              })
            }
          }
        })
      }
    })
  }
  
  // 开始扫码循环
  scanLoop()
}

const prefixUrl = 'https://qr.emdlz.com.cn'
// const prefixUrl = 'https://qr-uat.emdlz.com.cn'

// 门头照选择
const onStorefrontSelect = async (e: any) => {
  console.log('门头照选择:', e)
  if (e.tempFiles && e.tempFiles.length > 0) {
    const file = e.tempFiles[0]
    console.log('门头照文件信息:', file)
    
    try {
      uni.showLoading({ title: '上传中...' })
      
      // 调用上传接口
      const uploadResult = await businessApi.uploadFile({ filePath: file.path, name: 'file' })
      
      const uploadedFile = {
          ...file,
          url: prefixUrl +  uploadResult.data,
        }
      
      storefrontPhotos.value = [uploadedFile]
      uni.showToast({
          title: '上传成功',
          icon: 'success'
        })
      
    } catch (error) {
      console.error('门头照上传失败:', error)
      uni.showToast({
        title: '上传失败，请重试',
        icon: 'none'
      })
    } finally {
      uni.hideLoading()
    }
  }
}

// 门头照删除
const onStorefrontDelete = (e: any) => {
  console.log('门头照删除:', e)
}

// 稽查点场景照片选择
const onInventorySelect = async (e: any) => {
  console.log('稽查点场景照片选择:', e)
  if (e.tempFiles && e.tempFiles.length > 0) {
    const file = e.tempFiles[0]
    
    try {
      uni.showLoading({ title: '上传中...' })
      // 调用上传接口
      const uploadResult = await businessApi.uploadFile({ filePath: file.path, name: 'file' })
      // 更新文件信息，添加服务器返回的URL
      const uploadedFile = {
          ...file,
          url: prefixUrl+ uploadResult.data,
        }
        // 添加到稽查点场景照片列表
        inventoryPhotos.value.push(uploadedFile)
        
        uni.showToast({
          title: '上传成功',
          icon: 'success'
        })
      
    } catch (error) {
      console.error('稽查点场景照片上传失败:', error)
      uni.showToast({
        title: '上传失败，请重试',
        icon: 'none'
      })
    } finally {
      uni.hideLoading()
    }
  }
}

// 稽查点场景照片删除
const onInventoryDelete = (e: any) => {
  console.log('稽查点场景照片删除:', e)
}

// 产品细节照选择
const onProductSelect = async (e: any) => {
  console.log('产品细节照选择:', e)
  if (e.tempFiles && e.tempFiles.length > 0) {
    const file = e.tempFiles[0]
    
    try {
      uni.showLoading({ title: '上传中...' })
      
      // 调用上传接口
      const uploadResult = await businessApi.uploadFile({ filePath: file.path, name: 'file' })
       // 更新文件信息，添加服务器返回的URL
       const uploadedFile = {
          ...file,
          url: prefixUrl+ uploadResult.data,
        }
        
        // 添加到稽查点场景照片列表
        productPhotos.value.push(uploadedFile)
        
        uni.showToast({
          title: '上传成功',
          icon: 'success'
        })
      
    } catch (error) {
      console.error('产品细节照上传失败:', error)
      uni.showToast({
        title: '上传失败，请重试',
        icon: 'none'
      })
    } finally {
      uni.hideLoading()
    }
  }
}

// 产品细节照删除
const onProductDelete = (e: any) => {
  console.log('产品细节照删除:', e)
}

// 提交表单
// 防抖工具函数
let submitFormLock = ref(false)

const submitForm = () => {
  // 防抖：短时间内多次点击，只执行一次
  if (submitFormLock.value) return
  submitFormLock.value = true

  // 检查基本信息是否完整
  if (!canStartScan.value) {
    uni.showToast({
      title: '请完善基本信息',
      icon: 'none'
    })
    submitFormLock.value = false
    return
  }
  
  // 检查门头照是否已上传
  if (storefrontPhotos.value.length === 0) {
    uni.showToast({
      title: '请上传门头照',
      icon: 'none'
    })
    submitFormLock.value = false
    return
  }
  
  // 检查稽查点场景照片是否已上传
  if (inventoryPhotos.value.length === 0) {
    uni.showToast({
      title: '请上传稽查点场景照片',
      icon: 'none'
    })
    submitFormLock.value = false
    return
  }
  
  if (!canSubmit.value) {
    uni.showToast({
      title: '请完善必填信息',
      icon: 'none'
    })
    submitFormLock.value = false
    return
  }
  uni.showLoading({
    title: '提交中...',
    mask: true,
  })
  let qrInspectionImageList:any[] = []
  storefrontPhotos.value.forEach((item:any)=>{
    if(item.url){
        qrInspectionImageList.push({
            imgUrl:item.url,
            imgType:'1',
        })
    }
    
  })
  inventoryPhotos.value.forEach((item:any)=>{   
    if(item.url){
        qrInspectionImageList.push({
            imgUrl:item.url,
            imgType:'2',
        })
    }
  })
  productPhotos.value.forEach((item:any)=>{     
    if(item.url){
        qrInspectionImageList.push({
            imgUrl:item.url,
            imgType:'3',
        })
    }
  })
  const { adcode,district,province,city,city_code } =currentAddress.value.addInfo
  
  // 使用当前位置的经纬度和地址信息
  const finalLatitude = latitude.value
  const finalLongitude = longitude.value
  const finalLocation = currentAddress.value.address
  
  const formData = {
    latitude: finalLatitude,
    longitude: finalLongitude,
    inspectionProvince:province,
    inspectionCity:Array.isArray(city)?province:city,
    inspectionCityCode:city_code,
    inspectionRegion:district,
    inspectionRegionCode:adcode,
    inspectionLocation: finalLocation,
    inspectionPointType:selectedInspectionType.value,
    customerStoreName:selectedInspectionType.value === '批发市场' ? marketName.value :    
                    selectedInspectionType.value === '客户大仓' ? selectedCustomer.value : 
                      selectedInspectionType.value === 'KA门店' ? selectedKa.value :
                      selectedInspectionType.value === '其他类型' ? otherTypeName.value : 
                      selectedInspectionType.value === '非KA零售店' ? notKaStoreName.value : '',
    scanQuantityBackup: '[]',
    qrInspectionImageList,
    scanQuantity:scanArr.value.length,
    backupField1: description.value,
    backupField2: backupField2.value,
    inspectionSaveUrlDtoList:scanArr.value
  }

  console.log('formData====>', formData)
  console.log('准备提交数据，请求URL:', '/smt-service-core-business/inspectionInfoPda/saveInspectionInfo')
  console.log('提交时间:', new Date().toISOString())
  
  businessApi.saveInspectionInfo(formData).then((res:any)=>{
    console.log('saveInspectionInfo 响应:', res)
    console.log('响应 code:', res?.code, '响应 msg:', res?.msg)
    uni.hideLoading()
    // 根据 request.ts 的返回结构，使用 code 字段判断成功
    // 支持多种可能的成功码：'200', '0', 'success' 等
    const isSuccess = res.success
    
    if(isSuccess){
        uni.showToast({
            title: '提交成功',
            icon: 'success',
            duration: 2000
        })
        // 延迟返回，确保 toast 显示
        setTimeout(() => {
          goBack()
        }, 1500)
    }else{
        // 防止 res.msg 为 undefined，提供默认值
        const errorMessage = (typeof res?.msg === 'string' && res.msg.trim()) 
          ? res.msg 
          : '提交失败，请稍后重试'
        console.warn('提交失败，错误信息:', errorMessage, '完整响应:', res)
        uni.showToast({
            title: errorMessage,
            icon: 'none',
            duration: 2000
        })
    }
  }).catch((err:any)=>{
    console.error('saveInspectionInfo 请求失败:', err)
    console.error('错误详情:', {
      errMsg: err?.errMsg,
      msg: err?.msg,
      statusCode: err?.statusCode,
      data: err?.data,
      fullError: err
    })
    
    // 处理网络错误或其他异常，确保 title 始终是字符串
    let errorMessage = '提交失败，请检查网络'
    if (err?.errMsg && typeof err.errMsg === 'string') {
      errorMessage = err.errMsg
    } else if (err?.msg && typeof err.msg === 'string') {
      errorMessage = err.msg
    } else if (err?.data?.msg && typeof err.data.msg === 'string') {
      errorMessage = err.data.msg
    }
    
    uni.showToast({
        title: errorMessage,
        icon: 'none',
        duration: 2000
    })
  }).finally(()=>{
    // 只在这里调用一次 hideLoading，避免重复调用导致的错误
    try {
      uni.hideLoading()
    } catch (e) {
      console.warn('hideLoading 调用失败（可能没有显示 loading）:', e)
    }
    submitFormLock.value = false
  })
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}
const wholesaleMarket = ref<{label:string,value:string}[]>([])
// 获取客户大仓列表
const fetchCustomerList = async () => {
  if (!checkLoginStatus()) return
  
  try {
    const response = await businessApi.getCustomerList()
    customerList.value = response.data.customerList.map(item=>{ return { label: item, value: item } })
    kaList.value = response.data.kaList.map(item=>{ return { label: item, value: item } })
    wholesaleMarket.value = response.data.wholesaleMarket.map(item=>{ return { label: item, value: item } })
    console.log('客户大仓列表:', customerList.value)
  } catch (error) {
    console.error('获取客户列表失败:', error)
    // 使用默认数据
  }
}

// 班次号转成大写
const onShiftNumberBlur = () => {
  if(shiftNumber.value){
    shiftNumber.value = shiftNumber.value.toUpperCase()
  }
}

// 页面加载时获取位置和列表数据
onMounted(() => {
  getLocation()
  if (isLoggedIn.value) {
    fetchCustomerList()
  }
})
</script>

<style scoped lang="scss">
.detail-form-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 20rpx;
}

// 顶部导航栏
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  background-color: #522870;
  padding: 0 30rpx;
  color: #fff;
}

.header-left {
  width: 60rpx;
}

.header-title {
  font-size: 32rpx;
  font-weight: 500;
}

.header-right {
  display: flex;
  align-items: center;
  width: 60rpx;
  justify-content: flex-end;
}

// 位置信息
.location-section {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 20rpx 30rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #f0f0f0;
}

.location-text {
  font-size: 28rpx;
  color: #333;
}

// 稽查产品信息
.product-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.product-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
}

.scan-count {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.count-text {
  font-size: 28rpx;
  color: #666;
}

// 表单区域
.form-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.form-item {
  margin-bottom: 30rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 15rpx;
}

.form-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  background-color: #fafafa;
}

.selector-text {
  font-size: 28rpx;
  color: #999;
}

.form-input {
  width: calc(100% - 40rpx);    
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 28rpx;
  background-color: #fafafa;
}

// 门店位置选择样式
.store-location-container {
  margin-top: 15rpx;
}

.store-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  background-color: #fafafa;
  cursor: pointer;
  
  &:active {
    background-color: #f0f0f0;
  }
}

.store-name-section {
  flex: 1;
  margin-right: 20rpx;
}

.store-name {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.store-address {
  display: block;
  font-size: 24rpx;
  color: #666;
  line-height: 1.4;
}

.location-tip {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
  text-align: center;
}




:deep(.uni-combox__input-box) {
  border: none !important;
  background: none !important;
  padding: 0 !important;
  width: 100%;
}

:deep(.uni-combox__input-text) {
  color: #999;
  font-size: 28rpx;
}

:deep(.uni-combox__selector) {
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  background-color: #fff;
  max-height: 400rpx;
}

:deep(.uni-combox__selector-item) {
  padding: 20rpx;
  font-size: 28rpx;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:hover {
    background-color: #f5f5f5;
  }
}

:deep(.uni-combox__input-box) {
  position: relative;
}

:deep(.uni-combox__clear) {
  position: absolute;
  right: 20rpx;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
  font-size: 16rpx;
}

:deep(.uni-combox__selector-arrow) {
  position: absolute;
  right: 20rpx;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
  font-size: 16rpx;
}

.input-wrapper {
  margin-top: 15rpx;
}

// 操作按钮
.action-buttons {
  display: flex;
  gap: 20rpx;
  margin-top: 30rpx;
}

.action-btn {
  flex: 1;
  height: 80rpx;
  border: none;
  border-radius: 8rpx;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  
  &:disabled {
    opacity: 0.5;
  }
}

.manual-btn {
  background-color: #f0f0f0;
  color: #666;
}

.scan-btn {
  background-color: #522870;
  color: #fff;
}

// 图片上传区域
.upload-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.upload-item {
  margin-bottom: 40rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.upload-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.upload-label {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.required {
  color: #ff4757;
  font-weight: bold;
}

.upload-count {
  font-size: 24rpx;
  color: #999;
}

.upload-content {
  margin-bottom: 15rpx;
}

.upload-placeholder {
  width: 120rpx;
  height: 120rpx;
  border: 2rpx dashed #e0e0e0;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
}

.upload-tip {
  font-size: 24rpx;
  color: #999;
  line-height: 1.5;
}

// 说明记录
.description-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.description-input {
  min-height: 200rpx;
  margin-top: 20rpx;
  width: calc(100% - 40rpx);
  padding: 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 28rpx;
  background-color: #fafafa;
  resize: none;
}

// 提交按钮
.submit-section {
  background-color: #fff;
  padding: 30rpx;
}

.submit-btn {
  width: 100%;
  height: 88rpx;
  background-color: #522870;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  font-size: 32rpx;
  font-weight: 500;
  
  &:disabled {
    opacity: 0.5;
  }
}

:deep(.uni-combox__input){
    border: none !important;
    background: none !important;
}

// 手动输入弹窗样式
.manual-input-popup {
  width: 100%;
  background-color: #fff;
  border-radius: 16rpx 16rpx 0 0;
  overflow: hidden;
}

.popup-header {
  padding: 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #f0f0f0;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
  flex: 1;
  text-align: center;
}

.popup-content {
  padding: 30rpx;
}

.popup-form-item {
  margin-bottom: 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  &:last-child {
    margin-bottom: 0;
  }
}

.popup-label {
  display: flex;
  align-items: center;
  width: 200rpx;
  flex-shrink: 0;
}

.label-text {
  font-size: 28rpx;
  color: #333;
}

.required-mark {
  color: #ff4757;
  font-weight: bold;
  margin-left: 5rpx;
}

.popup-input {
  width: 100%;
  height: 60rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 28rpx;
  background-color: #fafafa;
}

.popup-date-display,
.popup-time-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  background-color: #fafafa;
}

.date-text,
.time-text {
  font-size: 28rpx;
  color: #999;
}

.popup-btn {
  background: none;
  border: none;
  font-size: 24rpx;
  padding: 10rpx 20rpx;
  border-radius: 8rpx;
  height: 60rpx;
  line-height: 40rpx;
  margin: 0;
}

.cancel-btn {
  color: #666;
}

.confirm-btn {
  background-color: #522870;
  color: #fff;
  font-weight: 500;
}

// 扫码详情弹窗样式
.scan-detail-popup {
  width: 600rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.scan-detail-popup .popup-header {
  padding: 30rpx;
  text-align: center;
  border-bottom: 1rpx solid #f0f0f0;
  background-color: #522870;
}

.scan-detail-popup .popup-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #fff;
}

.scan-detail-popup .popup-content {
  padding: 30rpx;
  max-height: 600rpx;
  overflow-y: auto;
}

.empty-state {
  text-align: center;
  padding: 60rpx 0;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.scan-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.scan-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  background-color: #fafafa;
}

.scan-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  width: 300rpx;
}

.qrcode-text {
  font-size: 24rpx;
  color: #333;
  font-weight: 500;
  word-break: break-all;
}

.type-text {
  font-size: 24rpx;
  color: #666;
}

.delete-btn {
  background-color: #ff4757;
  color: #fff;
  border: none;
  border-radius: 6rpx;
  width: 100rpx;
  height: 60rpx;
  font-size: 24rpx;
  margin: 0;
  padding: 0;
  text-align: center;
}

.scan-detail-popup .popup-footer {
  padding: 30rpx;
  text-align: center;
  border-top: 1rpx solid #f0f0f0;
}

.close-btn {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background-color: #522870;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}


</style>