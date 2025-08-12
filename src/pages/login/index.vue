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

			<button class='login-btn' @click='login'>登录</button>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { reactive, ref } from 'vue';
	import JSEncrypt from 'jsencrypt'
	import userApi from "@/api/user/user"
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
	const formRef = ref()

	const login = () => {
		console.log('登录')
		formRef.value.validate().then(() => {
			// {data:loginByRSA(formData)}
				userApi.getToken(loginByRSA(formData)).then(res=>{
					console.log(res.data.token)
					uni.setStorageSync('token',res.data.token)
					uni.showToast({
						icon:'none',
						title:"登录成功"
					})
					uni.reLaunch({
						url:'/pages/index/index'
					})
				})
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
	}
</style>