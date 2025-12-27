<template>
	<view class="container">
		<view class="detail-box" v-if="productData">
			<view class="title">{{ productData.product || '未知产品' }}</view>
			<view class="item">
                <view class="label">
                批次号：
                </view>
                <view class="value">
                    {{ productData.bachNo || '--' }}
                </view>
            </view>
			<view class="item">
                <view class="label">
                生产日期：
                </view>
                <view class="value">
                    {{ formatDate(productData.productDate) || '--' }}
                </view>
            </view>
			<view class="item">
                <view class="label">
                保质期至：
                </view>
                <view class="value">
                    {{ expiryDate || '--' }}
                </view>
            </view>
			<view class="item">
                <view class="label">
                产品新鲜度：{{ productData.freshness ? productData.freshness + ' Days' : '--' }}
                </view>
                <view class="value" style="color: #FF6A34;">
                    {{ freshnessPercent }}%
                </view>
            </view>
			<view class="progress-bar-bg">
				<view class="progress-bar-fill" :style="`width: ${freshnessPercent}%;`"></view>
			</view>
			<view class="tag-container" v-if="productData.isZp">
				<view class="tag">产品已验证</view>
			</view>
			<view class="tag-container">
				<view class="tag b-tag" v-if="inspectionStats.market > 0">市场稽查：{{ inspectionStats.market }}次</view>
				<view class="tag b-tag" v-if="inspectionStats.store > 0">终端门店：{{ inspectionStats.store }}次</view>
				<view class="tag b-tag" v-if="inspectionStats.consumer > 0">消费者：{{ inspectionStats.consumer }}次</view>
			</view>
		</view>

		<view class="timeline-container">
			<view 
				class="timeline-item" 
				v-for="(item, index) in timelineList" 
				:key="index"
			>
				<view class="timeline-line-wrapper">
					<view class="timeline-node"></view>
					<view 
						class="timeline-line" 
						v-if="index !== timelineList.length - 1"
					></view>
				</view>
				<view class="timeline-content">
					<view class="timeline-card">
						<view class="card-header">
							<view class="card-title">{{ item.title }}</view>
							<view class="card-status" :class="item.statusClass">
								{{ item.status }}
							</view>
						</view>
						<view class="card-info">
							<view class="info-item-container">
								<view class="info-item">
									<uni-icons type="calendar" size="16" class="info-icon"></uni-icons>
									<text class="info-text">{{ item.dateTime }}</text>
								</view>
								<view class="info-item">
									
									<uni-icons type="location" size="16" class="info-icon"></uni-icons>
									<text class="info-text">{{ item.location }}</text>
								</view>
							</view>
							<view class="info-item-container">
								<view class="info-item">
									<text class="freshness-text">新鲜度: {{ item.freshness }} Days</text>
								</view>
								<view 
									class="card-detail-btn" 
									v-if="item.details"
									@click="toggleDetail(index)"
								>
									<text>查看详情</text>
									<uni-icons 
									class="arrow-icon" 
									:class="{ 'arrow-up': expandedIndex === index }"  
									type="down" size="20" color="#51AAFF"></uni-icons>
									
								</view>
							</view>
						</view>
						
						<view 
							class="card-detail-content" 
							v-if="item.details && expandedIndex === index"
						>
							<view 
								class="detail-item" 
								v-for="(detail, detailIndex) in item.details" 
								:key="detailIndex"
							>
								<text class="detail-label">{{ detail.label }}：</text>
								<text class="detail-value">{{ detail.value }}</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue';
import businessApi, { type ProductDetailsVo, type ProductDetailsHistoryVo } from '@/api/business';
import { onLoad } from '@dcloudio/uni-app';

// 产品详情数据
const productData = ref<ProductDetailsVo | null>(null);

// 默认数据（接口调不通时使用）
const defaultProductData: ProductDetailsVo = {
	bachNo: 'batch20250501001 zUIT2S',
	product: '奥利奥梦想限定系列 97G CVS',
	productDate: '2025-09-25T13:01:38.789+00:00',
	sku: '4325613',
	imei: null,
	qrCode: null,
	inspectionCount: 2,
	freshness: 330,
	isZp: true,
	historyDetails: [
		{
			name: '生产加工',
			time: '2025-06-01T10:10:20.000+00:00',
			address: '湖西工厂',
			freshness: 0,
			inspector: null,
			inspectionLocation: null,
			bu: null,
			province: null,
			city: null,
			createTime: null
		},
		{
			name: '苏州CN80',
			time: '2025-08-19T15:21:39.733+00:00',
			address: '',
			freshness: 0,
			inspector: null,
			inspectionLocation: null,
			bu: null,
			province: null,
			city: null,
			createTime: null
		},
		{
			name: '市场稽查',
			time: '2025-10-30T02:23:02.000+00:00',
			address: '江苏省南京市鼓楼区山西路124号',
			freshness: null,
			inspector: 'SZ',
			inspectionLocation: null,
			bu: '',
			province: '江苏省',
			city: '南京市',
			createTime: null
		}
	]
};

onLoad((options: any) => {
	if (options.qrCode) {
		getDetailData(options.qrCode);
	} else {
		// 接口调不通时使用默认值
		productData.value = defaultProductData;
	}
});

const getDetailData = (qrCode: string) => {
	businessApi.queryProductRetrospectDetails({ qrCode })
		.then((res) => {
			console.log(res);
			if (res.success && res.data) {
				productData.value = res.data;
			} else {
				// 接口失败时使用默认值
				productData.value = defaultProductData;
			}
		})
		.catch((err) => {
			console.error('获取详情失败:', err);
			// 接口调不通时使用默认值
			productData.value = defaultProductData;
		});
};

const expandedIndex = ref<number | null>(null);

const toggleDetail = (index: number) => {
	if (expandedIndex.value === index) {
		expandedIndex.value = null;
	} else {
		expandedIndex.value = index;
	}
};

// 格式化日期
const formatDate = (dateStr: string | null): string => {
	if (!dateStr) return '';
	const date = new Date(dateStr);
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
};

// 格式化日期时间
const formatDateTime = (dateStr: string | null): string => {
	if (!dateStr) return '';
	const date = new Date(dateStr);
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	const hours = String(date.getHours()).padStart(2, '0');
	const minutes = String(date.getMinutes()).padStart(2, '0');
	return `${year}-${month}-${day} ${hours}:${minutes}`;
};

// 计算保质期至（假设保质期为365天）
const expiryDate = computed(() => {
	if (!productData.value?.productDate) return '';
	const productDate = new Date(productData.value.productDate);
	productDate.setDate(productDate.getDate() + 365);
	return formatDate(productDate.toISOString());
});

// 计算新鲜度百分比
const freshnessPercent = computed(() => {
	if (!productData.value?.freshness) return 0;
	return Math.round((productData.value.freshness / 365) * 100);
});

// 统计各类稽查次数
const inspectionStats = computed(() => {
	if (!productData.value?.historyDetails) {
		return { market: 0, store: 0, consumer: 0 };
	}
	
	let market = 0; // 市场稽查
	let store = 0; // 终端门店
	let consumer = 0; // 消费者
	
	productData.value.historyDetails.forEach((item) => {
		if (item.name.includes('市场稽查') || item.name.includes('稽查')) {
			market++;
		} else if (item.name.includes('门店') || item.name.includes('超市') || item.name.includes('商店')) {
			store++;
		} else if (item.name.includes('消费者') || item.name.includes('购买')) {
			consumer++;
		}
	});
	
	return { market, store, consumer };
});

// 转换历史记录为时间线数据
const timelineList = computed(() => {
	if (!productData.value?.historyDetails) return [];
	
	return productData.value.historyDetails.map((item: ProductDetailsHistoryVo) => {
		const isInspection = item.name.includes('市场稽查') || item.name.includes('稽查');
		const isStore = item.name.includes('门店') || item.name.includes('超市') || item.name.includes('商店');
		const isConsumer = item.name.includes('消费者') || item.name.includes('购买');
		const isProduction = item.name.includes('生产') || item.name.includes('加工');
		
		let status = '已完成';
		let statusClass = 'status-completed';
		
		if (isInspection) {
			status = '已稽查';
			statusClass = 'status-inspected';
		} else if (isStore) {
			status = '已上架';
			statusClass = 'status-shelved';
		} else if (isConsumer) {
			status = '已购买';
			statusClass = 'status-purchased';
		} else if (isProduction) {
			status = '已完成';
			statusClass = 'status-completed';
		}
		
		// 构建详情数据
		const details: Array<{ label: string; value: string }> = [];
		
		if (isInspection) {
			if (item.time) {
				details.push({ label: '稽查时间', value: formatDateTime(item.time) });
			}
			if (item.inspector) {
				details.push({ label: '稽查人员', value: item.inspector });
			}
			if (item.bu) {
				details.push({ label: 'BU', value: item.bu });
			}
			if (item.province) {
				details.push({ label: '省份', value: item.province });
			}
			if (item.city) {
				details.push({ label: '城市', value: item.city });
			}
			if (item.inspectionLocation) {
				details.push({ label: '稽查地点', value: item.inspectionLocation });
			}
		}
		
		return {
			title: item.name,
			dateTime: formatDateTime(item.time),
			location: item.address || '未知地址',
			freshness: item.freshness ?? 0,
			status,
			statusClass,
			details: details.length > 0 ? details : null
		};
	});
});
</script>

<style lang="scss" scoped>
.container {
	width: 710rpx;
    padding: 20rpx;
	min-height: 100vh;
	background-color: #f5f5f5;
    padding-bottom: 80rpx;
}

.detail-box {
    width: 650rpx;
    height: 460rpx;
    background-color: #fff;
    border-radius: 20rpx;
    padding: 20rpx 30rpx;
    box-shadow: 0 0 10rpx 0 rgba(0, 0, 0, 0.1);
	.title{
		font-size: 30rpx;
		color: #484848;
		font-weight: 600;
		margin-bottom: 20rpx;
	}
    .item{
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 30rpx;
        .label{
            font-size: 28rpx;
            color: #7D8390;
            width: 300rpx;
        }
        .value{
            font-size: 28rpx;
            color: #333;
        }

        .tag{
            font-size: 28rpx;
            color: #fff;
            background-color: #522870;
            padding: 10rpx 20rpx;
            border-radius: 40rpx;
        }


    }
}

.progress-bar-bg {
    width: 100%;
    height: 12rpx;
    background-color: #F3F4F6;
    border-radius: 6rpx;
    overflow: hidden;
    margin-top: 10rpx;
}

.progress-bar-fill {
    height: 100%;
    background-color: #FF6A34;
    border-radius: 6rpx;
    transition: width 0.3s ease;
}

.tag-container {
    display: flex;
    flex-wrap: wrap;
    gap: 8rpx;
    margin-top: 20rpx;
}

.tag{
	font-size: 24rpx;
	color: #58D58D;
	background-color: #DCFCE7;
	padding: 6rpx 12rpx;
	border-radius: 6rpx;
}
.b-tag{
	background-color: #DBEAFE;
	color: #51AAFF;
}
.g-tag{
	background-color: #A5F3FC;
	color: #11B9D7;
}

.timeline-container {
	width: 710rpx;
	background-color: #fff;
	border-radius: 20rpx;
	padding: 30rpx 0;
	margin-top: 20rpx;
	box-shadow: 0 0 10rpx 0 rgba(0, 0, 0, 0.1);
}

.timeline-item {
	display: flex;
	position: relative;
	padding: 0 30rpx;
	&:last-child {
		.timeline-line {
			display: none;
		}
	}
}

.timeline-line-wrapper {
	position: relative;
	width: 40rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-right: 20rpx;
}

.timeline-node {
	width: 24rpx;
	height: 24rpx;
	border-radius: 50%;
	background-color: #522870;
	border: 4rpx solid #fff;
	box-shadow: 0 0 0 2rpx #522870;
	z-index: 2;
	flex-shrink: 0;
}

.timeline-line {
	width: 2rpx;
	flex: 1;
	background-color: #522870;
	margin-top: 4rpx;
	min-height: 100rpx;
}

.timeline-content {
	flex: 1;
	padding-bottom: 30rpx;
}

.timeline-card {
	background-color: #fff;
	border-radius: 12rpx;
	padding: 24rpx;
	box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.card-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
}

.card-title {
	font-size: 30rpx;
	color: #333;
	font-weight: 600;
}

.card-status {
	font-size: 24rpx;
	padding: 6rpx 16rpx;
	border-radius: 20rpx;
}

.status-completed {
	background-color: #DCFCE7;
	color: #58D58D;
}

.status-shelved {
	background-color: #DBEAFE;
	color: #51AAFF;
}

.status-inspected {
	background-color: #DBEAFE;
	color: #51AAFF;
}

.status-purchased {
	background-color: #DCFCE7;
	color: #58D58D;
}

.card-info {
	margin-bottom: 16rpx;
}

.info-item-container {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 12rpx;
}

.info-item {
	display: flex;
	align-items: center;
	&:last-child {
		margin-bottom: 0;
	}
}

.info-icon {
	font-size: 28rpx;
	margin-right: 8rpx;
}

.info-text {
	font-size: 24rpx;
	color: #666;
}

.freshness-text {
	font-size: 26rpx;
	color: #522870;
	font-weight: 500;
}

.card-detail-btn {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	margin-top: 16rpx;
	padding: 12rpx 0;
	color: #51AAFF;
	font-size: 26rpx;
	cursor: pointer;
}

.arrow-icon {
	margin-left: 8rpx;
	font-size: 20rpx;
	transition: transform 0.3s ease;
}

.arrow-up {
	transform: rotate(180deg);
}

.card-detail-content {
	margin-top: 20rpx;
	padding-top: 20rpx;
	border-top: 1rpx solid #F3F4F6;
	animation: slideDown 0.3s ease;
}

@keyframes slideDown {
	from {
		opacity: 0;
		transform: translateY(-10rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.detail-item {
	display: flex;
	margin-bottom: 16rpx;
	&:last-child {
		margin-bottom: 0;
	}
}

.detail-label {
	font-size: 26rpx;
	color: #7D8390;
	width: 160rpx;
	flex-shrink: 0;
}

.detail-value {
	font-size: 26rpx;
	color: #333;
	flex: 1;
}

</style>