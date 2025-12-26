<template>
	<view class="content">
		<view class="head-box">

		</view>

		<view class='title'>
			<view class='name'>欢迎访问</view>
		</view>

		<view class='form-box'>
			<uni-forms :modelValue="formData" ref='formRef' :rules='rules'>
				<uni-forms-item name="loginName">
					<uni-easyinput type="text" v-model="formData.loginName" placeholder="请输入用户名" />
				</uni-forms-item>
				<uni-forms-item name="password">
					<uni-easyinput type="password" v-model="formData.password" placeholder="请输入密码" />
				</uni-forms-item>

			</uni-forms>

			<!-- 隐私条款同意 -->
			<view class="privacy-section">
				<view class="privacy-checkbox" @click="togglePrivacyAgreement">
					<view class="checkbox-icon" :class="{ 'checked': isPrivacyAgreed }">
						<uni-icons v-if="isPrivacyAgreed" type="checkmarkempty" size="16" color="#fff"></uni-icons>
					</view>
					<text class="privacy-text">
						我已阅读并同意
						<text class="privacy-link" @click.stop="showPrivacyPolicy">《隐私政策》</text>
						<!-- 和
						<text class="privacy-link" @click.stop="showUserAgreement">《用户协议》</text> -->
					</text>
				</view>
			</view>

			<button class='login-btn' @click='login' :disabled="!isPrivacyAgreed">登录</button>
			<button class='login-btn' style="margin-top: 20rpx;" @click='wxWorkLogin' >企业微信登录</button>
		</view>


	</view>
</template>

<script setup lang="ts">
	import { reactive, ref } from 'vue';
	import JSEncrypt from 'jsencrypt'
	import userApi from "@/api/user/user"
	import { useUserStore } from '@/store/user'

	// 微信企业微信类型声明
	declare const wx: {
		qy: {
			login: (options: {
				success?: (res: { code: string; errMsg: string }) => void;
				fail?: (err: any) => void;
			}) => void;
		};
	};
	
	const encryptor = new JSEncrypt()
	encryptor.setPublicKey('MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDB5Eav34fVVvcBWW/sso9fMl2wNmNmHu998UuYevdbXADi3FVfeBaWpft5Br4cQGlPG3VzY+lSWFVj/RSBU9OaG23blDkmy7MCTXBzfjzVlssezSz7CxIJ1b6+3CFM7xQ9Fbu8Kv3YXLPk5tI7hon6NQlH+a+t0jDvymeQRZKWCQIDAQAB')
	
	const formData = reactive({
		loginName: '',
		password: '',
	})
	
	const rules = {
		loginName: {
			rules: [
				{
					required: true,
					errorMessage: '请输入用户名',
				},
			]
		},
		password: {
			rules: [
				{
					required: true,
					errorMessage: '请输入密码',
				},
			]
		},
	}

	const wxWorkLogin = () => {

		//需要先同意隐私条款
		if(!isPrivacyAgreed.value){
			uni.showToast({
				title: '请先同意隐私条款',
				icon: 'none'
			})
			return
		}
		uni.showLoading({
			title: '登录中...'
		})
		wx.qy.login({
			success: (res: any) => {
				uni.hideLoading()
				if(res.errMsg === 'qy__login:ok'){
					userApi.getQyLogin({code: res.code}).then((res: any) => {
					// 检查返回的token是否有效
					if (res.data && res.data.token) {
						// 使用store设置token，确保状态更新
							userStore.setToken(res.data.token)
							uni.showToast({
								icon: 'success',
								title: "登录成功"
							})
							// 登录成功后返回上一页，如果没有上一页则跳转到首页
							const pages = getCurrentPages()
							if (pages.length > 1) {
								uni.navigateBack()
							} else {
								// 使用 reLaunch 跳转到首页，确保页面重新加载
								uni.reLaunch({
									url: '/pages/index/index'
								})
							}
						} else {
							// token无效的情况
							uni.showToast({
								title: '登录失败，请检查用户名和密码',
								icon: 'none'
							})
						}
					})
				}
			},
			fail: (err) => {
				uni.hideLoading()
				uni.showToast({
					title: '登录失败，请稍后重试',
					icon: 'none'
				})
			}
		})
	}
	
	const formRef = ref()
	
	// 用户store
	const userStore = useUserStore()
	
	// 隐私条款相关
	const isPrivacyAgreed = ref(false)

	// 切换隐私协议同意状态
	const togglePrivacyAgreement = () => {
		isPrivacyAgreed.value = !isPrivacyAgreed.value
	}

	// 显示隐私政策
	const showPrivacyPolicy = () => {
		// 跳转到隐私政策页面
		uni.navigateTo({
			url: '/pages/privacy/index'
		})
	}

	// 显示用户协议
	const showUserAgreement = () => {
		// 跳转到用户协议页面
		uni.navigateTo({
			url: '/pages/agreement/index'
		})
	}

			const login = () => {
			console.log('登录')
			
			// 检查是否同意隐私条款
			if (!isPrivacyAgreed.value) {
				uni.showToast({
					title: '请先同意隐私条款',
					icon: 'none'
				})
				return
			}
			
			formRef.value.validate().then(() => {
				// 显示加载提示
				uni.showLoading({
					title: '登录中...'
				})
				
				// {data:loginByRSA(formData)}
				userApi.getToken(loginByRSA(formData)).then(res => {
					uni.hideLoading()
					console.log(res.data.token)
					
					// 检查返回的token是否有效
					if (res.data && res.data.token) {
						// 使用store设置token，确保状态更新
						userStore.setToken(res.data.token)
						uni.showToast({
							icon: 'success',
							title: "登录成功"
						})
						// 登录成功后返回上一页，如果没有上一页则跳转到首页
						const pages = getCurrentPages()
						if (pages.length > 1) {
							uni.navigateBack()
						} else {
							// 使用 reLaunch 跳转到首页，确保页面重新加载
							uni.reLaunch({
								url: '/pages/index/index'
							})
						}
					} else {
						// token无效的情况
						uni.showToast({
							title: '登录失败，请检查用户名和密码',
							icon: 'none'
						})
					}
				}).catch(error => {
					uni.hideLoading()
					console.error('登录失败:', error)
					
					// 根据错误类型显示不同的提示
					let errorMessage = '登录失败，请稍后重试'
					
					if (error.response) {
						// 服务器返回错误状态码
						const status = error.response.status
						if (status === 401) {
							errorMessage = '用户名或密码错误'
						} else if (status === 403) {
							errorMessage = '账号已被禁用'
						} else if (status === 500) {
							errorMessage = '服务器错误，请稍后重试'
						}
					} else if (error.message) {
						// 网络错误或其他错误
						if (error.message.includes('timeout')) {
							errorMessage = '网络超时，请检查网络连接'
						} else if (error.message.includes('Network Error')) {
							errorMessage = '网络连接失败，请检查网络'
						}
					}
					
					uni.showToast({
						title: errorMessage,
						icon: 'none',
						duration: 3000
					})
				})
			}).catch((validationError: any) => {
				// 表单验证失败
				console.log('表单验证失败:', validationError)
			})
		}

	const loginByRSA = (data : object) => {
		return encryptor.encrypt(JSON.stringify(data))
	}
</script>

<style lang='scss' scoped>
	.head-box {
		background-color: #522870;
		height: 200rpx;
	}

	.title {
		padding: 40rpx 0;

		.name {
			font-size: 40rpx;
			text-align: center;
		}
	}

	.form-box {
		padding: 40rpx;
		margin-top: 100rpx;
	}

	// 隐私条款样式
	.privacy-section {
		margin: 30rpx 0;
	}

	.privacy-checkbox {
		display: flex;
		align-items: center;
		gap: 20rpx;
		cursor: pointer;
	}

	.checkbox-icon {
		width: 40rpx;
		height: 40rpx;
		border: 2rpx solid #ddd;
		border-radius: 6rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #fff;
		transition: all 0.3s ease;

		&.checked {
			background-color: #522870;
			border-color: #522870;
		}
	}

	.privacy-text {
		font-size: 26rpx;
		color: #666;
		line-height: 1.5;
	}

	.privacy-link {
		color: #522870;
		text-decoration: underline;
	}

	.login-btn {
		background-color: #522870;
		opacity: 0.8;
		width: 100%;
		border-radius: 40rpx;
		height: 80rpx;
		line-height: 80rpx;
		font-size: 28rpx;
		color: #fff;
		text-align: center;
		transition: opacity 0.3s ease;

		&:disabled {
			opacity: 0.4;
			cursor: not-allowed;
		}
	}


</style>