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
				<view class="name">{{ userData.loginName || '--' }}</view>
				<view class="role">{{ userData.realName || '--' }}</view>
			</view>
			<view class='rt' @click="userOut">

				<uni-icons type="undo" size="20" style="margin-right: 10rpx;"></uni-icons>
				<view>退出</view>
			</view>
		</view>
		<view v-if='versionNum.old'  class="version-box">version:{{ versionNum.old }}</view>
		
	</view>
</template>

<script lang="ts" setup>
	import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
	import userApi from "@/api/user/user"
	import businessApi from "@/api/business/"
	import { computed, nextTick, onMounted, reactive, ref } from 'vue'

	const gotoDetailForm = () => {
		uni.navigateTo({
			url: '/pages/index/detailForm'
			// url: '/pages/qrcode/addOutCustomer?order=1111'
		})
	}
	
	const gotoList = () => {
		uni.navigateTo({
			url: '/pages/index/list'
		})
	}
	
	const gotoUnrelated = ()=>{
		uni.navigateTo({
			url:'/pages/qrcode/unrelated'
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

	//
	//MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCKg9OBS0/WVjNRefPFv5myZCUYPf8ThXmerMVBjYGJzNVxRj5c46sqlFjfpXhgz1Hjf2UNn3B9QQ6uXoHmck1I89suw9MaYQdpYWLvRPh66jRBvuxaoGGtPbVByoHN75iPJRK5bXIBiTozoJzQvHKzxKt4CJhgwns9oIR25RbpgwIDAQAB
	onLoad(() => {
		
		if (!uni.getStorageSync('token')) {
			uni.reLaunch({
				url: '/pages/login/index'
			})
			return false
		}
		
		userApi.getUser({}).then(res => {
			userData.value = res.data
		})
		
		businessApi.getInspectionCount({}).then(res => {
			countData.allCount = res.data.allCount
			countData.todayCount = res.data.todayCount
		})
	

	})




	
	const userOut = () => {
		uni.removeStorageSync('token')
		uni.reLaunch({
			url: '/pages/login/index'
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