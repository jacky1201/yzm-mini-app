<template>
	<view class="container">
		<view class="detail-box">
			<view class="title">奥利奥原味夹心饼干</view>
			<view class="item">
                <view class="label">
                批次号：
                </view>
                <view class="value">
                    12344567890
                </view>
            </view>
			<view class="item">
                <view class="label">
                生产日期：
                </view>
                <view class="value">
                    12344567890
                </view>
            </view>
			<view class="item">
                <view class="label">
                保质期至：
                </view>
                <view class="value">
                    12344567890
                </view>
            </view>
			<view class="item">
                <view class="label">
                产品新鲜度：330 Days
                </view>
                <view class="value" style="color: #FF6A34;">
                    80%
                </view>
            </view>
			<view class="progress-bar-bg">
				<view class="progress-bar-fill" style="width: 80%;"></view>
			</view>
			<view class="tag-container">
				<view class="tag">产品已验证</view>
			</view>
			<view class="tag-container">
				
				<view class="tag b-tag">市场稽查：1次</view>
				<view class="tag b-tag">终端门店：3次</view>
				<view class="tag b-tag">消费者：3次</view>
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
import { ref } from 'vue';
import  businessApi  from '@/api/business';
import { onLoad } from '@dcloudio/uni-app';

onLoad((options:any) => {
	if(options.qrCode){
		getDetailData(options.qrCode);
	}
});

const getDetailData = (qrCode:string) => {
	businessApi.queryProductRetrospectDetails({ qrCode }).then((res) => {
		console.log(res);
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

const timelineList = ref([
	{
		title: '民生商贸城',
		dateTime: '2025-12-17 09:00',
		location: '北京市朝阳区',
		freshness: 330,
		status: '已完成',
		statusClass: 'status-completed',
		details: null
	},
	{
		title: '北京朝阳大悦城超市',
		dateTime: '2025-12-17 09:00',
		location: '北京市朝阳区',
		freshness: 325,
		status: '已上架',
		statusClass: 'status-shelved',
		details: null
	},
	{
		title: '市场稽查',
		dateTime: '2025-12-17 14:00',
		location: '北京朝阳大悦城超市',
		freshness: 315,
		status: '已稽查',
		statusClass: 'status-inspected',
		details: [
			{ label: '稽查时间', value: '2025-12-17 14:00' },
			{ label: '稽查人员', value: '李芳 (工号: 00567)' },
			{ label: 'BU', value: '华北区' },
			{ label: '省份', value: '北京市' },
			{ label: '城市', value: '北京' },
			{ label: '稽查地点', value: '朝阳大悦城超市休闲食品区' }
		]
	},
	{
		title: '消费者购买',
		dateTime: '2025-12-17 15:30',
		location: '北京市朝阳区',
		freshness: 310,
		status: '已购买',
		statusClass: 'status-purchased',
		details: [
			{ label: '参与活动', value: '新年红包活动' },
			{ label: '获得奖励', value: '1元红包' }
		]
	}
]);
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