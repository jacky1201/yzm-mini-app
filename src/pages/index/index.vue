<template>
	<view class="content">
		<!-- <view>下载进度{{ downloadProgress }}</view> -->
		<view class="menu-row" @click="gotoDetailForm()">
			<image class="menu-img" src='/static/image/menu-bg-1.png'></image>
			<view class='name'>稽查</view>
		</view>
		<view class="menu-row" @click="gotoList()" >
			<image class="menu-img" src='/static/image/menu-bg-2.png'></image>
			<view class='name'>稽查记录</view>
		</view>
		<view class="menu-box">
			<view class="menu">
				<view class="item menu-bg4" @click="gotoUnrelated">
					<view class="num">{{ countData.todayCount }}</view>
					<view class='name' >今日稽查</view>
				</view>
				<view class="item menu-bg3" >
					<view class="num">{{ countData.allCount }}</view>
					<view class="name" >稽查总数</view>
				</view>
			</view>
		</view>
		<view class='user-box'>
			<view class='lt'>
				<view class="name">{{ isLoggedIn ? (userData.loginName || '--') : '未登录' }}</view>
				<view class="role">{{ isLoggedIn ? (userData.realName || '--') : '请先登录后使用功能' }}</view>
			</view>
			<view class='rt' @click="isLoggedIn ? userOut() : goToLogin()">
				<uni-icons :type="isLoggedIn ? 'undo' : 'person'" size="20" style="margin-right: 10rpx;"></uni-icons>
				<view>{{ isLoggedIn ? '退出' : '登录' }}</view>
			</view>
		</view>
		<view v-if='versionNum.old'  class="version-box">version:{{ versionNum.old }}</view>
		
	</view>
</template>

<script lang="ts" setup>
	import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
	import userApi from "@/api/user/user"
	import businessApi from "@/api/business/"
	import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
	import { useUserStore } from '@/store/user'

	const userStore = useUserStore()

	// 登录状态检查
	const isLoggedIn = computed(() => {
		return !!userStore.token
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
						goToLogin()
					}
				}
			})
			return false
		}
		return true
	}

	const gotoDetailForm = () => {
		if (!checkLoginStatus()) return
		uni.navigateTo({
			url: '/pages/index/detailForm'
			// url: '/pages/qrcode/addOutCustomer?order=1111'
		})
	}
	
	const gotoList = () => {
		if (!checkLoginStatus()) return
		uni.navigateTo({
			url: '/pages/index/list'
		})
	}
	
	const gotoUnrelated = ()=>{
		if (!checkLoginStatus()) return
		uni.navigateTo({
			url:'/pages/qrcode/unrelated'
		})
	}

	const goToLogin = () => {
		uni.navigateTo({
			url: '/pages/login/index'
		})
	}

	const countData = reactive({
		allCount: 0,
		todayCount:0,
	})

	const userData = ref({
		loginName: '',
		realName: '',
	})
	
	const versionNum = reactive({
		old:'',
		new:'',
	})

	// 获取用户信息和统计数据
	const fetchUserData = async () => {
		if (!isLoggedIn.value) return
		
		try {
			const userRes = await userApi.getUser({})
			userData.value = userRes.data
		} catch (error) {
			console.error('获取用户信息失败:', error)
		}
	}

	const fetchCountData = async () => {
		if (!isLoggedIn.value) return
		
		try {
			const countRes = await businessApi.getInspectionCount({})
			countData.allCount = countRes.data.allCount
			countData.todayCount = countRes.data.todayCount
		} catch (error) {
			console.error('获取统计数据失败:', error)
		}
	}



	onLoad(() => {
		// 页面加载时检查登录状态并更新数据
		// 确保store状态与本地存储同步
		const storedToken = uni.getStorageSync('token')
		if (storedToken && !userStore.token) {
			userStore.setToken(storedToken)
		}
		
		if (isLoggedIn.value) {
			fetchUserData()
			fetchCountData()
		}
		// wxWorkLogin()

	})

	onShow(() => {
		// 页面显示时检查登录状态并更新数据
		if (isLoggedIn.value) {
			fetchUserData()
			fetchCountData()
		}
	})

	// 监听登录状态变化，当登录状态变为已登录时刷新数据
	watch(isLoggedIn, (newValue, oldValue) => {
		if (newValue && !oldValue) {
			// 从未登录变为已登录，刷新数据
			fetchUserData()
			fetchCountData()
		}
	})
	
	const userOut = () => {
		// 使用store清除token，确保状态更新
		userStore.clearToken()
		userData.value = {
			loginName: '',
			realName: '',
		}
		countData.allCount = 0
		countData.todayCount = 0
		uni.showToast({
			title: '已退出登录',
			icon: 'success'
		})
	}
</script>

<style scoped lang="scss">
	.content {
		height: 100vh;
		background-color: #FBF6FF;
	}

	.menu-row {
		display: flex;
		width: 690rpx;
		height: 300rpx;
		margin: 10rpx auto;
		background-color: #F2F0FF;
		align-items: center;
		justify-content: center;

		.menu-img {
			width: 328rpx;
			height: 216rpx;
		}

		.name {
			font-size: 36rpx;
			color: #333;
		}
	}

	.user-box {
		padding: 40rpx;
		display: flex;
		margin-top: 20rpx;
		border-top: 1rpx solid rgb(187, 187, 187);

		.lt {
			width: 80%;

			.name {
				font-weight: 600;
				font-size: 40rpx;
				line-height: 60rpx;
			}

			.role {
				font-size: 28rpx;
				line-height: 44rpx;
				// color: ;
			}
		}

		.rt {
			width: 20%;
			display: flex;
			align-items: center;
			justify-content: flex-end;
		}
	}

	.menu-box {
		padding: 0rpx 40rpx;

		.menu {
			display: flex;
			justify-content: center;
			align-items: center;
			border-bottom: 1rpx solid rgb(187, 187, 187);
			gap: 60rpx;
			padding: 10rpx 0;

			&:last-child {
				border-bottom: 0;
			}

			.item {
				width: 340rpx;
				height: 264rpx;
				padding-top: 40rpx;
				// padding: 50rpx 16rpx ;
				border-radius: 16rpx;
				border: 1rpx solid rgb(187, 187, 187);
				;
				text-align: center;
				line-height: 120rpx;

				.num {
					color: #333;
					font-size: 120rpx;
				}

				.name {
					font-size: 36rpx;
				}
			}

			.menu-bg3 {
				background: url('/static/image/menu-bg-3.png') no-repeat;
				background-size: 100% 100%;
			}

			.menu-bg4 {
				background: url('/static/image/menu-bg-3.png') no-repeat;
				background-size: 100% 100%;
			}
		}
	}


	.speedy-box {
		width: 710rpx;
		height: 120rpx;
		margin: 0rpx auto;
		margin-top: -60rpx;
		display: flex;
		justify-content: space-between;
		background-color: #eff7fe;
		border-radius: 50rpx;
		position: relative;

		&:before {
			content: '';
			position: absolute;
			left: calc(50% - 2rpx);
			width: 2rpx;
			top: 20rpx;
			height: 80rpx;
			background-color: #1e2087;
		}
	}

	.speedy-btn {
		line-height: 80rpx;
		padding: 20rpx;
		width: 50%;
		font-weight: 600;
		text-align: center;
		color: #1e2087;
	}
	
	.install-btn{
		background-color: #522870;
		color: #fff;
	}
	.desc{
		margin: 10rpx 0;
	}
	
	.version-box{
		text-align: center;
		font-size: 24rpx;
		color: #666;
	}
</style>