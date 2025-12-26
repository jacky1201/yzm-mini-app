<template>
  <view class="list-container">
    <!-- 筛选区域 -->
    <view class="filter-section">
      <!-- 时间筛选 -->
      <view class="time-filter">
        <view class="time-input-group">
                     <uni-datetime-picker
             v-model="dateRange"
             type="daterange"
             return-type="timestamp"
             :clear-icon="false"
             @change="onDateRangeChange"
             @maskClick="onMaskClick"
           >
            <view class="time-display">
              <text class="time-text">{{ formatDateRange() }}</text>
              <uni-icons type="calendar" size="16" color="#666"></uni-icons>
            </view>
          </uni-datetime-picker>
        </view>
      </view>
      
             <!-- 稽查点类型选择 -->
       <view class="type-filter">
         <text class="filter-label">稽查类型:</text>
         <view class="type-selector" @click="showTypeSelector">
           <text class="type-text">{{ selectedType || '请选择' }}</text>
           <uni-icons type="right" size="16" color="#666"></uni-icons>
         </view>
       </view>
       <view class="filter-btn-group">
        <button class="filter-btn" @click="resetFilter">重置</button>
        <button class="search-btn" @click="fetchInspectionList">刷新</button>
       </view>
    </view>

    <!-- 列表区域 -->
    <view class="list-section">
      <!-- 加载状态 -->
      <view v-if="loading" class="loading-container">
        <uni-load-more status="loading" :content-text="loadingText"></uni-load-more>
      </view>
      
      <!-- 空状态 -->
      <view v-else-if="auditList.length === 0" class="empty-container">
        <text class="empty-text">暂无稽查记录</text>
      </view>
      
      <!-- 列表内容 -->
      <view 
        v-else
        class="list-item" 
        v-for="(item, index) in auditList" 
        :key="index"
        @click="handleItemClick(item)"
      >
        <!-- 左侧信息 -->
        <view class="item-content">
          <view class="item-header">
            <uni-icons type="calendar" size="16" color="#666"></uni-icons>
            <text class="item-time">{{ formatInspectionTime(item.inspectionTime) }}</text>
          </view>
          <view class="item-info">
            <text class="info-text">稽查点类型: {{ item.inspectionPointType }}</text>
          </view>
          
          <view class="item-info">
            <text class="info-text">客户/门店名称: {{ item.customerStoreName }}</text>
          </view>
          <view class="item-info">
            <text class="info-text">稽查地点: {{ item.marketName }}</text>
          </view>
        </view>
        
        <!-- 右侧数字 -->
        <view class="item-number">
          <view class="number-circle">
            <text class="number-text">{{ item.scanQuantity }}</text>
          </view>
         
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import businessApi from '@/api/business'
import { useUserStore } from '@/store/user'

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

// 稽查记录数据类型
interface AuditRecord {
  id: string
  inspectionTime: string
  inspectionPointType: string
  marketName: string
  customerStoreName: string
  scanQuantity: number
}

// 日期范围数据
const dateRange = ref<[number, number] | []>([])

// 稽查点类型选项
const auditTypeOptions = [
  '批发市场',
  '客户大仓',
  'KA门店',
  '其他门店',
]

// 选中的稽查点类型
const selectedType = ref<string>('')

// 加载状态
const loading = ref<boolean>(false)

// 加载文本配置
const loadingText = {
  contentdown: '上拉显示更多',
  contentrefresh: '正在加载...',
  contentnomore: '没有更多数据了'
}

// 稽查记录列表数据
const auditList = ref<AuditRecord[]>([])

// 格式化日期范围显示
const formatDateRange = (): string => {
  if (!dateRange.value || dateRange.value.length !== 2) {
    return '请选择时间范围'
  }
  const [startTimestamp, endTimestamp] = dateRange.value
  const startDate = new Date(startTimestamp).toLocaleDateString()
  const endDate = new Date(endTimestamp).toLocaleDateString()
  return `${startDate} - ${endDate}`
}

// 格式化时间为 YYYY-MM-DD hh:mm:ss
const formatDateTime = (timestamp: number): string => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 格式化稽查时间，添加8小时时差
const formatInspectionTime = (timeStr: string): string => {
  if (!timeStr) return ''
  
  try {
    // 解析时间字符串
    const date = new Date(timeStr)
    
    // 添加8小时 (8 * 60 * 60 * 1000 毫秒)
    const adjustedDate = new Date(date.getTime() + 8 * 60 * 60 * 1000)
    
    // 格式化为 YYYY-MM-DD HH:mm:ss
    const year = adjustedDate.getFullYear()
    const month = String(adjustedDate.getMonth() + 1).padStart(2, '0')
    const day = String(adjustedDate.getDate()).padStart(2, '0')
    const hours = String(adjustedDate.getHours()).padStart(2, '0')
    const minutes = String(adjustedDate.getMinutes()).padStart(2, '0')
    const seconds = String(adjustedDate.getSeconds()).padStart(2, '0')
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  } catch (error) {
    console.error('时间格式化错误:', error)
    return timeStr // 如果解析失败，返回原始字符串
  }
}

// 获取稽查记录列表
const fetchInspectionList = async () => {
  if (!checkLoginStatus()) return
  
  try {
    loading.value = true
    
    // 构建请求参数
    const params = {
      startTime: dateRange.value[0] ? formatDateTime(dateRange.value[0]) : '',
      //结束时间需要时23:59:59
      endTime: dateRange.value[1] ? (formatDateTime(dateRange.value[1]).split(' ')[0]) + ' 23:59:59' : '',
      inspectionPointType: selectedType.value || '',
      marketName: '',
      customerStoreName: '',
      pageNum: 1,
      pageSize: 9999
    }
    
    const response = await businessApi.getInspectionList(params)
    auditList.value = response.data.records || []
    console.log(auditList.value)
  } catch (error) {
    console.error('获取稽查记录失败:', error)
    uni.showToast({
      title: '获取数据失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

// 日期范围变化处理
const onDateRangeChange = (value: [number, number]) => {
  console.log('日期范围变化:', value)
  dateRange.value = value
  // 重新获取数据
  fetchInspectionList()
}

// 重置筛选条件
const resetFilter = () => {
  dateRange.value = []
  selectedType.value = ''
  fetchInspectionList()
}

// 遮罩点击处理
const onMaskClick = () => {
  console.log('点击了遮罩')
}

// 显示稽查点类型选择器
const showTypeSelector = () => {
  uni.showActionSheet({
    itemList: auditTypeOptions,
    success: (res) => {
      const selectedIndex = res.tapIndex
      selectedType.value = auditTypeOptions[selectedIndex]
      console.log('选择了稽查点类型:', selectedType.value)
      // 重新获取数据
      fetchInspectionList()
    },
    fail: (err) => {
      console.log('用户取消选择:', err)
    }
  })
}

// 处理列表项点击
const handleItemClick = (item: AuditRecord) => {
  // console.log('点击了稽查记录:', item)
  // uni.showToast({
  //   title: `点击了记录 ${item.id}`,
  //   icon: 'none' 
  // })
  uni.navigateTo({
    url: `/pages/detail/index?id=${item.id}`
  })
}

// 页面加载时获取数据
onMounted(() => {
  if (isLoggedIn.value) {
    fetchInspectionList()
  }
})
</script>

<style scoped lang="scss">
.list-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20rpx;
}

// 筛选区域样式
.filter-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.time-filter {
  margin-bottom: 20rpx;
}

.time-input-group {
  display: flex;
  align-items: center;
}

.time-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  background-color: #fafafa;
}

.time-text {
  font-size: 28rpx;
  color: #333;
}

.type-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.filter-label {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.type-selector {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 20rpx 30rpx;
//   border: 2rpx solid #e0e0e0;
//   border-radius: 8rpx;
//   background-color: #fafafa;
}

.type-text {
  font-size: 28rpx;
  color: #999;
}

// 列表区域样式
.list-section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60rpx 0;
}

.empty-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 120rpx 0;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.list-item {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
  position: relative;
}

.item-content {
  flex: 1;
  margin-right: 30rpx;
}

.item-header {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 20rpx;
}

.item-time {
  font-size: 28rpx;
  color: #666;
}

.item-info {
  margin-bottom: 15rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.info-text {
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
}

.item-number {
  display: flex;
  align-items: center;
  position: relative;
}

.number-circle {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}

.number-text {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

// 特殊标记样式
.special-mark {
  position: relative;
  display: flex;
  align-items: center;
}

.mark-line {
  width: 40rpx;
  height: 2rpx;
  background-color: #e0e0e0;
  margin-right: 10rpx;
}

.mark-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background-color: #ffd700;
}
.filter-btn,.search-btn {
  background-color: #fff;
  color: #522870;
  border: none;
  border-radius: 8rpx;
  padding: 10rpx 20rpx;
  font-size: 28rpx;
  flex: 1;
  height: 60rpx;
  line-height: 40rpx;
}

.search-btn{
  background-color: #522870;
  color: #fff;
}
.filter-btn-group {
  display: flex;
  gap: 20rpx;
  margin-top: 20rpx;
}

</style>