<script>
const app = getApp().$vm.$options
const appGlobalData = getApp().globalData
export default {
  data() {
    return {
      empower: false,
      BasicInfo: appGlobalData.BasicInfo,
      orderFlag: false,
      orderNum: [],
      userInfo: {
        surplusAmt: 0,
        vipScore: 0,
        couponsNmus: 0,
      },
      instInfo: {},
      versionNum: '',
      consultantList: [], // 顾问信息
      cacheValue: [],
    }
  },
  onLoad() {
    this.versionNum = appGlobalData.Version
    this.empower = appGlobalData.empower
    if (!this.empower)
      this.getAuthorize()
  },
  onShow() {
    // if (!this.empower && appGlobalData.empower) {
    // 	this.empower = appGlobalData.empower;
    // this.getUsrOrderStatus();
    // }
    this.BasicInfo = appGlobalData.BasicInfo
    console.log(appGlobalData.BasicInfo)
    if (this.empower)
      this.getUserInfo()

    // const _this = this;
    // console.log(this.BasicInfo)
  },
  onShareAppMessage(e) {
    return {
      title: '美邻，致力美好邻里生活！',
      path: `pages/index/index?id=${appGlobalData.userId}` || '',
      imageUrl: '/static/images/logo/shareImg.png',
    }
  },
  onPullDownRefresh() {
    // this.getUsrOrderStatus();

    uni.stopPullDownRefresh()
  },
  methods: {
    // 地址管理
    addressList() {
      uni.navigateTo({
        url: '/pageGroupGoods/setAddr/addrList',
      })
    },
    goAboutUs() {
      uni.navigateTo({
        url: '/pages/my/about-us',
      })
    },
    goBillPay() {
      if (!this.empower) {
        this.getAuthorize()
        return
      }
      uni.navigateTo({
        url: '/pages/my/billPayment',
      })
    },
    gotoMineInfo() {
      if (this.BasicInfo) {
        uni.navigateTo({
          url: '/pages/my/my-info',
        })
      }
    },
    toDepositor() {
      if (!this.empower) {
        this.getAuthorize()
        return
      }
      uni.navigateTo({
        url: '/pages/my/depositor/index',
      })
    },
    houseClick() {
      if (!this.empower) {
        this.getAuthorize()
        return
      }
      if (appGlobalData.AuthorizationDoor) {
        uni.navigateTo({
          url: '/pageDoor/doorHome/doorHome',
        })
      }
      else {
        const phone = appGlobalData.mobile
        const urlParams = app.cfg.service.tokenByUnionIdAndChannelFlag
        const send = {
          phone,
        }
        urlParams.send = send
        app.common
          .server(this, urlParams)
          .then((commRes) => {
            if (commRes.code !== '0')
              return

            appGlobalData.AuthorizationDoor = commRes.data
            uni.navigateTo({
              url: '/pageDoor/doorHome/doorHome',
            })
          })
          .catch((error) => {
            uni.showToast({
              title: '敬请期待！',
              icon: 'none',
            })
          })
      }
    },
    showToast() {
      uni.showToast({
        title: '敬请期待！',
        icon: 'none',
      })
    },
    // 打电话
    callPhone(phone = '') {
      uni.makePhoneCall({
        phoneNumber: phone,
      })
    },
    getConsultant() {
			 this.instInfo = app.module.getAddr()
      const userId = appGlobalData.userId
      if (userId) {
        const urlParams = app.cfg.service.getConsultant
        const instId = this.instInfo.instId
        // console.log(urlParams,'urlParams',instId)
        const send = { clientId: userId, instId }
        urlParams.send = send
        app.common.server(this, urlParams).then((res) => {
          if (res.code === '0') {
            this.consultantList = res.data
            this.$refs.consultant.open()
          }
        })
      }
    },

    orderClick() {
      syncLock(() => {
        if (!this.empower) {
          this.getAuthorize()
          return
        }
        uni.navigateTo({
          url: '/pages/my/myOrder',
        })
      })
    },
    // 获取用户信息
    getUserProfile() {
      if (!this.empower) {
        uni.navigateTo({
          url: '/pages/authorize/authorize',
        })
        return
      }
      this.gotoMineInfo()
    },
    getAuthorize() {
      uni.showModal({
        title: '提示',
        content: '您还未授权登录，请前往授权！',
        success(res) {
          if (res.confirm) {
            uni.navigateTo({
              url: '/pages/authorize/authorize',
            })
          }
        },
      })
    },
    getUserInfo() {
      const urlParams = app.cfg.service.getUserInfo
      app.common.server(this, urlParams).then((res) => {
				 this.userInfo = res.data
      })
    },
    toCoupon() {
      if (!this.empower) {
        this.getAuthorize()
        return
      }
      uni.navigateTo({
        url: '/pages/coupon/index',
      })
    },
    goExchange() {
      if (!this.empower) {
        this.getAuthorize()
        return
      }
      uni.navigateTo({
        url: '/pageCardBag/keyExchange/index',
      })
    },
    // getUsrOrderStatus() {
    // 	let that = this;
    // 	var urlParams = app.cfg.service.getUsrOrderStatus;
    // 	var send = {};
    // 	send.statusCode = [0, 1, 2, 4, 7];
    // 	// --订单状态：0->待付款；n1->待发货；2->已发货；n3->已收货；4->已关闭；5->无效订单；
    // 	// 6->订单用户已经取消；7->待成团；8->系统取消
    // 	// 9->已付款未成团取消；10->发起退货,审核中  11->已退货
    // 	urlParams.send = send;
    // 	app.common.server(this, urlParams).then(commRes => {
    // 		if (commRes.code !== '0') {
    // 			return;
    // 		}
    // 		that.orderFlag = true;
    // 		if (commRes.data) {
    // 			commRes.data.statusNums[2] = (commRes.data.statusNums[2] || 0) + (commRes.data.statusNums[4] || 0);
    // 			that.orderNum = commRes.data.statusNums;
    // 		}
    // 	});
    // }

  },
}
</script>

<template>
  <view class="my-container">
    <view class="header-box">
      <view class="user-info">
        <!-- <view class="user-avatal" @click="getUserProfile">
					<image v-if="BasicInfo"  :src="BasicInfo.avatarUrl" mode=""></image>
					<image v-else src="../../static/images/icon/userAvatal.png" mode=""></image>
				</view>
				<view style="display: flex; justify-content: space-between;">
					<view class="user-name" @click="getUserProfile" >{{ BasicInfo ? BasicInfo.nickName : '点击登录' }}</view>
					<view class="consultant" @click="getConsultant">
						<image src="../../static/images/icon/counUser.png" mode=""></image>
						<text>我的顾问</text>
					</view>
				</view> -->
        <view class="money-box">
          <view @click="toDepositor">
            <view>{{ userInfo.surplusAmt }}</view>
            <view>我的余额</view>
          </view>
          <view @click="toCoupon">
            <view>{{ userInfo.couponsNmus }}</view>
            <view>优惠券</view>
          </view>
          <view>
            <view>{{ userInfo.vipScore }}</view>
            <view>我的积分</view>
          </view>
        </view>
      </view>
    </view>
    <view class="content-menu">
      <view class="menu-box">
        <view @click="houseClick">
          <image src="../../static/images/icon/my-house.png" mode="" />
          <view>我的房屋</view>
        </view>
        <view @click="orderClick()">
          <image src="../../static/images/icon/my-order.png" mode="" />
          <view>我的订单</view>
        </view>
        <view @click="showToast">
          <image src="../../static/images/icon/my-msg.png" mode="" />
          <view>消息通知</view>
        </view>
      </view>
    </view>
    <view class="content-list">
      <view @click="addressList">
        <view>
          <image src="../../static/images/icon/address-icon-my.png" mode="" />
          <text>地址管理</text>
        </view>
        <UniIcons type="arrowright" />
      </view>
      <view @click="goBillPay">
        <view>
          <image src="../../static/images/icon/payment-icon-my.png" mode="" />
          <text>缴费查询</text>
        </view>
        <UniIcons type="arrowright" />
      </view>
      <view @click="goExchange">
        <view>
          <image src="../../static/images/icon/keyExchange-icon.png" mode="" />
          <text>商品兑换</text>
        </view>
        <UniIcons type="arrowright" />
      </view>
      <button open-type="contact">
        <view>
          <image src="../../static/images/icon/feedback.png" mode="" />
          <text>意见反馈</text>
        </view>
        <UniIcons type="arrowright" />
      </button>
      <button open-type="share">
        <view>
          <image src="../../static/images/icon/to-share.png" mode="" />
          <text>推荐分享</text>
        </view>
        <UniIcons type="arrowright" />
      </button>
      <view @click="goAboutUs">
        <view>
          <image src="../../static/images/icon/about-us.png" mode="" />
          <text>关于我们</text>
        </view>
        <UniIcons type="arrowright" />
      </view>
    </view>
    <view v-if="versionNum" class="version-num">
      版本号：{{ versionNum }}
    </view>
    <!-- <view class="my-order" @tap.native.stop="onOrderTap" data-flag="0">
			<text class="my-order-text" style="margin-left:20rpx">我的订单</text>
			<view class="my-order-right" style="margin-right:20rpx">
				<text class="my-order-right-text">查看全部订单</text>
				<uni-icons type="arrowright"></uni-icons>
			</view>
		</view>
		<view v-if="orderFlag" class="my-order-list">
			<view class="my-order-list-item" @tap.native.stop="onOrderTap" data-flag="1">
				<view class="my-order-list-item-view">
					<image src="../../static/images/icon/icon_17.png" class="my-order-list-item-view-img" mode=""></image>
					<text class="my-order-list-item-text">待付款</text>
				</view>
				<text v-if="orderNum[0]" class="my-order-list-item-num">
					{{orderNum[0]}}
				</text>
			</view>
			<view class="my-order-list-item" @tap.native.stop="onOrderTap" data-flag="2">
				<view class="my-order-list-item-view">
					<image src="../../static/images/icon/icon_18.png" class="my-order-list-item-view-img" mode=""></image>
					<text class="my-order-list-item-text">待发货</text>
				</view>
				<text v-if="orderNum[1]" class="my-order-list-item-num">
					{{orderNum[1]}}
				</text>
			</view>
			<view class="my-order-list-item" @tap.native.stop="onOrderTap" data-flag="3">
				<view class="my-order-list-item-view">
					<image src="../../static/images/icon/icon_19.png" class="my-order-list-item-view-img" mode=""></image>
					<text class="my-order-list-item-text">待收货</text>
				</view>
				<text v-if="orderNum[2]" class="my-order-list-item-num">
					{{orderNum[2]}}
				</text>
			</view>
			<view class="my-order-list-item" @tap.native.stop="onOrderTap" data-flag="4">
				<view class="my-order-list-item-view">
					<image src="../../static/images/icon/icon_44.png" class="my-order-list-item-view-img" mode=""></image>
					<text class="my-order-list-item-text">待成团</text>
				</view>
				<text v-if="orderNum[7]" class="my-order-list-item-num">
					{{orderNum[7]}}
				</text>
			</view>
		</view>
		 -->
  </view>
</template>

<style lang="scss">
page {
	background-color: #f7f9fc;
}
.my-container {
	.header-box {
		width: 750upx;
		background: url(../../static/image/my-haderBg.png) no-repeat;
		background-size: 100% 100%;
		.user-info {
			width: 690upx;
			margin: 0 auto;
			background-color: #fff;
			transform: translateY(67upx);
			border-radius: 20upx;
			.user-avatal {
				height: 60upx;
				& > image {
					width: 100%;
					height: 100%;
					border-radius: 50%;
					margin-left: 30upx;
					transform: translateY(-40upx);
				}
				& > button {
					padding: 0;
					margin-left: 30upx;
					margin-right: 0;
					width: 100upx;
					height: 100upx;
					border-radius: 50%;
					background-color: transparent !important;
					transform: translateY(-40upx);
				}
				image {
					width: 100upx;
					height: 100upx;
					border-radius: 50%;
				}
			}
			.user-name {
				min-width:180rpx;
				font-size: 30upx;
				color: #0f1835;
				font-weight: bold;
				text-align: center;
			}

			.consultant {
				background-color: #456ef1;
				border-radius: 30upx 0 0 30upx;
				& > image {
					width: 30upx;
					height: 30upx;
					margin-left: 20upx;
					vertical-align: middle;
				}
				& > text {
					font-size: 26upx;
					color: #fff;
					line-height: 60upx;
					margin-right: 20upx;
					margin-left: 10upx;
				}
			}
			.money-box {
				padding: 40upx 50upx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				& > view {
					& > view:nth-of-type(1) {
						text-align: center;
						color: #0f1835;
						font-size: 40upx;
						line-height: 40upx;
						font-weight: bold;
						margin-bottom: 20upx;
					}
					& > view:nth-of-type(2) {
						text-align: center;
						color: #9195ab;
						font-size: 24upx;
						line-height: 24upx;
					}
				}
			}
		}
	}
	.content-menu {
		width: 690upx;
		height: 152upx;
		margin: 0 auto;
		background-color: #fff;
		margin-top: 87upx;
		border-radius: 20upx;
		.menu-box {
			display: flex;
			justify-content: space-between;
			height: 100%;
			align-items: center;
			padding: 0 50upx;
			& > view {
				text-align: center;
				image {
					width: 50upx;
					height: 50upx;
				}
				view {
					font-size: 24upx;
					color: #0f1835;
				}
			}
		}
	}
	.content-list {
		width: 690upx;
		margin: 0 auto;
		margin-top: 20upx;
		background-color: #fff;
		border-radius: 20upx;
		& > view,
		& > button {
			margin: 0 30upx;
			border-bottom: 1upx solid #f1f1f1;
			display: flex;
			align-items: center;
			justify-content: space-between;
			&:nth-last-of-type(1) {
				border-bottom: none;
			}
			& > view {
				image {
					width: 50upx;
					height: 50upx;
					vertical-align: middle;
				}
				text {
					font-size: 26upx;
					color: #0f1835;
					line-height: 96upx;
					margin-left: 20upx;
				}
			}
		}
		& > button {
			padding: 0;
			background-color: #fff;
			border-bottom: 1upx solid #f1f1f1 !important;
			border-radius: 0;
		}
	}
}
</style>

<style>
page {
	background-color: #f7f9fc;
}
.version-num {
	width: 100%;
	font-size: 24rpx;
	line-height: 24rpx;
	text-align: center;
	color: #9095ad;
	position: fixed;
	bottom: 30rpx;
}
.consultantBox {
	width: 498rpx;
	height: 434rpx;
	border-radius: 20rpx;
}
.headInfo {
	width: 100%;
	height: 163rpx;
	background-color: #4c7ef1;
	border-radius: 20rpx 20rpx 0 0;
}
.headerInfo {
	width: 230rpx;
	margin: 0 auto;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-top: 38rpx;
}
.infoText {
	font-size: 24rpx;
	line-height: 24rpx;
	color: rgba(255, 255, 255, 0.5);
	text-align: center;
	padding: 30rpx 0 40rpx 0;
}
.centerInfoTxt {
	font-size: 32rpx;
	line-height: 32rpx;
	color: #ffffff;
}
.counLeftIcon {
	width: 42rpx;
	height: 18rpx;
}
.counRightIcon {
	width: 42rpx;
	height: 18rpx;
}
.footUser {
	width: 100%;
	height: 271rpx;
	background-color: #ffffff;
	border-radius: 0 0 20rpx 20rpx;
}
.footContent {
	padding: 0 30rpx;
}
.footContentTwo {
	width: 100%;
	height: 100%;
}
.imgBox {
	text-align: center;
}
.noConsultant {
	width: 175rpx;
	height: 123rpx;
	padding: 40rpx 0 30rpx 0;
}
.noConsultantTxt {
	color: #9095ad;
	text-align: center;
	font-size: 30rpx;
	line-height: 30rpx;
}
.instName {
	color: #9095ad;
	font-size: 24rpx;
	line-height: 24rpx;
	padding-top: 30rpx;
}
.consultantInfo {
	display: flex;
	height: 82rpx;
	justify-content: space-between;
	align-items: center;
	border-bottom: 1rpx solid #e5e5e5;
}
.consultantName {
	font-size: 30rpx;
	line-height: 30rpx;
	color: #333333;
}
.phoneNum {
	color: #4c7ef1;
	text-decoration: underline;
}

.my-order-text {
	color: #0f1835;
	font-size: 30upx;
	font-weight: 600;
}
.my-order-list {
	width: 670rpx;
	margin: 0 auto;
	border-radius: 0 0 20rpx 20rpx;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-around;
	background-color: #fff;
	margin-top: 2rpx;
	padding: 30rpx 0;
}

.my-order-list-item {
	position: relative;
}

.my-order-list-item-view {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.my-order-list-item-text {
	color: #383838;
	padding-top: 10rpx;
}

.my-order-list-item-view-img {
	width: 60rpx;
	height: 60rpx;
}

.my-order-list-item-num {
	background-color: #fff;
	color: #ff5129;
	font-size: 24upx;
	height: 34upx;
	width: 34upx;
	line-height: 34upx;
	text-align: center;
	position: absolute;
	right: -5rpx;
	top: -10rpx;
	border-radius: 50%;
	border: 2upx solid #ff5129;
}

.my-head {
	display: flex;
	flex-direction: row;
	padding: 54rpx 0 40rpx 0;
	height: 80rpx;
}

.my-head-left {
	width: 80rpx;
	text-align: center;
	padding-left: 40rpx;
	padding-right: 20rpx;
}

.my-head-left-btn {
	width: 80rpx;
	height: 80rpx;
	padding: 0;
	background-color: transparent !important;
}

.my-head-left-img {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
}

.my-head-cent {
	font-size: 40rpx;
	width: 450rpx;
	height: 80rpx;
	line-height: 80rpx;
}
.my-head-right {
	align-self: center;
	align-content: flex-end;
	width: 188rpx;
	height: 60rpx;
	background-color: #4267de;
	border-radius: 30rpx 0 0 30rpx;
	display: flex;
}

.my-head-right-img {
	width: 30rpx;
	height: 30rpx;
	padding: 15rpx 20rpx;
}
.my-head-right-txt {
	font-size: 26rpx;
	line-height: 60rpx;
	color: #ffffff;
}

.my-order {
	width: 670rpx;
	margin: 0 auto;
	border-radius: 20rpx 20rpx 0 0;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	background-color: #fff;
	padding: 20rpx 0;
}

.my-order-right {
	display: flex;
	flex-direction: row;
	align-items: center;
}

.my-order-right-text {
	color: #999999;
}

.my-order-right-img {
	width: 30rpx;
	height: 30rpx;
}
</style>
