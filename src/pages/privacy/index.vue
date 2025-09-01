<template>
	<view class="privacy-page">

		<!-- 隐私条款内容 -->
		<scroll-view class="content-scroll" scroll-y>
			<view class="privacy-content">
				<view class="privacy-text">
					<view class="date">发布日期：2025年7月</view>
					
					<view class="paragraph">
						本隐私条款说明了当您使用本小程序时，亿滋食品企业管理（上海）有限公司（以下简称"亿滋"或"我们"）将如何处理您的个人信息。
					</view>
					
					<view class="section">
						<view class="section-title">个人信息收集与使用</view>
						<view class="paragraph">
							由于本小程序仅限特定的亿滋员工和亿滋外包人员使用，我们需要通过微信平台读取您的身份信息包括OpenID、亿滋邮箱地址，以完成身份验证。
						</view>
						<view class="paragraph">
							为了开展稽查活动，您需要使用本小程序扫描亿滋产品上具有唯一识别性的二维码，我们将通过微信平台调取和收集您扫码时的设备定位信息，从而将产品的一物一码信息与货物所在位置关联，并在后台开展记录和分析。通过扫码，您可以查阅该产品的一物一码数据和扫码次数等信息。
						</view>
						<view class="paragraph">
							为了落实产品稽查、溯源和物码系统管理之目的，亿滋还可能将您的个人信息用于商业统计研究、系统运维等合理目的。
						</view>
						<view class="paragraph">
							亿滋仅在必要范围内收集您的个人信息。如果您拒绝授权或提供前述个人信息，将无法实现使用本小程序的目的或功能。
						</view>
					</view>
					
					<view class="section">
						<view class="section-title">信息共享与披露</view>
						<view class="paragraph">
							除本隐私政策另有说明或法律法规另有规定，亿滋不会在未经用户知情和同意（如需）的情况下向亿滋关联公司之外的第三方共享或披露您的个人信息。但是，我们可能委托具备良好安全能力的第三方供应商代表亿滋处理个人信息。
						</view>
					</view>
					
					<view class="section">
						<view class="section-title">信息安全和保存期限</view>
						<view class="paragraph">
							亿滋将采取相应的安全措施（例如访问控制）来保护您的信息安全，并在必要的期限内保存您的个人信息。您的个人信息将存储在中国境内。
						</view>
					</view>
					
					<view class="section">
						<view class="section-title">联系我们</view>
						<view class="paragraph">
							如果您就本隐私条款或小程序处理个人信息的情况有任何疑问，或者希望行使您的个人信息主体权利（例如访问、更正您的个人信息），请与亿滋中国区数字化部门（MDS）联系并同步告知亿滋法务部数据隐私负责人。
						</view>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup lang="ts">
	import { onLoad } from '@dcloudio/uni-app'

	// 返回上一页
	const goBack = () => {
		uni.navigateBack()
	}

	onLoad(() => {
		// 设置页面标题
		uni.setNavigationBarTitle({
			title: '隐私条款'
		})
	})
</script>

<style lang="scss" scoped>
	.privacy-page {
		height: 100vh;
		background-color: #f8f9fa;
		display: flex;
		flex-direction: column;
	}

	.page-header {
		background-color: #fff;
		border-bottom: 1rpx solid #e5e5e5;
		padding: 20rpx 0;
		flex-shrink: 0;
	}

	.header-content {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 30rpx;
	}

	.back-btn {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.page-title {
		font-size: 36rpx;
		font-weight: 600;
		color: #333;
	}

	.placeholder {
		width: 60rpx;
	}

	.content-scroll {
		flex: 1;
		background-color: #fff;
	}

	.privacy-content {
		padding: 40rpx 30rpx;
	}

	.privacy-text {
		.date {
			font-size: 28rpx;
			color: #666;
			text-align: center;
			margin-bottom: 40rpx;
			padding: 20rpx;
			background-color: #f8f9fa;
			border-radius: 12rpx;
		}

		.paragraph {
			font-size: 30rpx;
			color: #333;
			line-height: 1.7;
			margin-bottom: 24rpx;
			text-align: justify;
		}

		.section {
			margin-bottom: 40rpx;

			&:last-child {
				margin-bottom: 0;
			}
		}

		.section-title {
			font-size: 34rpx;
			font-weight: 600;
			color: #333;
			margin-bottom: 20rpx;
			padding-bottom: 12rpx;
			border-bottom: 2rpx solid #522870;
		}
	}
</style>
