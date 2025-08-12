# 稽查类型功能更新说明

## 功能概述

根据需求，稽查类型现在支持四种不同的类型，每种类型都有不同的输入方式：

1. **批发市场** - 使用输入框
2. **客户大仓** - 使用下拉选择器（从API获取列表）
3. **KA门店** - 使用下拉选择器（从API获取列表）
4. **其他门店** - 使用输入框

## 主要修改

### 1. 模板更新 (`src/pages/index/detailForm.vue`)

#### 稽查类型选择区域：
```vue
<!-- 批发市场 -->
<view class="form-item" v-if="selectedInspectionType === '批发市场'">
  <text class="form-label">批发市场:</text>
  <input 
    class="form-input" 
    placeholder="请输入批发市场名称" 
    v-model="marketName"
  />
</view>

<!-- 客户大仓 -->
<view class="form-item" v-if="selectedInspectionType === '客户大仓'">
  <text class="form-label">客户大仓:</text>
  <view class="form-selector" @click="showCustomerSelector">
    <text class="selector-text">{{ selectedCustomer || '请选择' }}</text>
    <uni-icons type="right" size="16" color="#666"></uni-icons>
  </view>
</view>

<!-- KA门店 -->
<view class="form-item" v-if="selectedInspectionType === 'KA门店'">
  <text class="form-label">KA门店:</text>
  <view class="form-selector" @click="showKaSelector">
    <text class="selector-text">{{ selectedKa || '请选择' }}</text>
    <uni-icons type="right" size="16" color="#666"></uni-icons>
  </view>
</view>

<!-- 其他门店 -->
<view class="form-item" v-if="selectedInspectionType === '其他门店'">
  <text class="form-label">其他门店:</text>
  <input 
    class="form-input" 
    placeholder="请输入门店名称" 
    v-model="otherStoreName"
  />
</view>
```

### 2. 数据状态管理

#### 新增的响应式变量：
```typescript
// 批发市场名称
const marketName = ref<string>('')

// 客户大仓列表
const customerList = ref<string[]>([])
const selectedCustomer = ref<string>('')

// KA门店列表
const kaList = ref<string[]>([])
const selectedKa = ref<string>('')

// 其他门店名称
const otherStoreName = ref<string>('')
```

### 3. 计算属性更新

#### 扫码按钮启用条件：
```typescript
const canStartScan = computed(() => {
  if (!selectedInspectionType.value) return false
  
  switch (selectedInspectionType.value) {
    case '批发市场':
      return marketName.value.trim()
    case '客户大仓':
      return selectedCustomer.value
    case 'KA门店':
      return selectedKa.value
    case '其他门店':
      return otherStoreName.value.trim()
    default:
      return false
  }
})
```

### 4. 选择器方法

#### 客户大仓选择器：
```typescript
const showCustomerSelector = () => {
  uni.showActionSheet({
    itemList: customerList.value,
    success: (res) => {
      const selectedIndex = res.tapIndex
      selectedCustomer.value = customerList.value[selectedIndex]
    }
  })
}
```

#### KA门店选择器：
```typescript
const showKaSelector = () => {
  uni.showActionSheet({
    itemList: kaList.value,
    success: (res) => {
      const selectedIndex = res.tapIndex
      selectedKa.value = kaList.value[selectedIndex]
    }
  })
}
```

### 5. API接口更新 (`src/api/business/index.ts`)

#### 新增接口：
```typescript
// 获取客户大仓列表
async getCustomerList() {
  return await http.get<CustomerListResponse>(`${basePath}/customer/getCustomerList`, {})
},

// 获取KA门店列表
async getKaList() {
  return await http.get<KaListResponse>(`${basePath}/ka/getKaList`, {})
},
```

#### 接口类型定义：
```typescript
// 客户大仓列表接口
interface CustomerListResponse {
  code: string
  data: string[]
  message: string
}

// KA门店列表接口
interface KaListResponse {
  code: string
  data: string[]
  message: string
}
```

### 6. 数据获取方法

#### 获取客户列表：
```typescript
const fetchCustomerList = async () => {
  try {
    const response = await businessApi.getCustomerList()
    if (response.code === '200' && response.data && Array.isArray(response.data)) {
      customerList.value = response.data
    } else {
      // 如果API调用失败，使用默认数据
      customerList.value = ['客户A', '客户B', '客户C', '客户D']
    }
  } catch (error) {
    console.error('获取客户列表失败:', error)
    // 使用默认数据
    customerList.value = ['客户A', '客户B', '客户C', '客户D']
  }
}
```

#### 获取KA门店列表：
```typescript
const fetchKaList = async () => {
  try {
    const response = await businessApi.getKaList()
    if (response.code === '200' && response.data && Array.isArray(response.data)) {
      kaList.value = response.data
    } else {
      // 如果API调用失败，使用默认数据
      kaList.value = ['KA门店A', 'KA门店B', 'KA门店C', 'KA门店D']
    }
  } catch (error) {
    console.error('获取KA门店列表失败:', error)
    // 使用默认数据
    kaList.value = ['KA门店A', 'KA门店B', 'KA门店C', 'KA门店D']
  }
}
```

### 7. 表单提交数据更新

#### 提交数据结构：
```typescript
const formData = {
  latitude: latitude.value,
  longitude: longitude.value,
  address: currentAddress.value,
  inspectionType: selectedInspectionType.value,
  market: selectedInspectionType.value === '批发市场' ? marketName.value : '',
  customerStoreName: selectedInspectionType.value === '客户大仓' ? selectedCustomer.value : 
                    selectedInspectionType.value === 'KA门店' ? selectedKa.value :
                    selectedInspectionType.value === '其他门店' ? otherStoreName.value : '',
  scannedCount: scannedCount.value,
  storefrontPhotos: storefrontPhotos.value,
  inventoryPhotos: inventoryPhotos.value,
  productPhotos: productPhotos.value,
  description: description.value
}
```

## 功能特点

### 1. 动态表单显示
- 根据选择的稽查类型动态显示对应的输入控件
- 每种类型都有独立的验证逻辑

### 2. 数据来源
- **批发市场** 和 **其他门店**：用户手动输入
- **客户大仓** 和 **KA门店**：从API获取列表供用户选择

### 3. 错误处理
- API调用失败时使用默认数据
- 完整的错误日志记录

### 4. 用户体验
- 选择稽查类型时自动重置相关字段
- 实时验证输入内容
- 清晰的视觉反馈

## 使用流程

1. 用户选择稽查类型（批发市场/客户大仓/KA门店/其他门店）
2. 根据类型显示对应的输入控件：
   - 批发市场：显示输入框
   - 客户大仓：显示选择器（从API获取客户列表）
   - KA门店：显示选择器（从API获取KA门店列表）
   - 其他门店：显示输入框
3. 用户填写或选择相应信息
4. 系统验证输入内容
5. 启用扫码和提交功能

## 注意事项

1. **API配置**：确保后端提供了客户列表和KA门店列表的API接口
2. **错误处理**：API调用失败时会使用默认数据，确保功能可用
3. **数据验证**：每种类型都有相应的验证逻辑
4. **用户体验**：选择类型时会重置相关字段，避免数据混乱
