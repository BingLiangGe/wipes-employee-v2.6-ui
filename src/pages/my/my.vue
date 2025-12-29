<template>
	<view class="page">
		<view class="my-bg">
			<image class="imageBlock"
				src="http://css.packifys.com/prod-api/profile/upload/2024/06/19/my-bg_20240619181609A001.png"></image>
		</view>
		<view class="my-bg" style="height: 380rpx;">
		</view>
		<view class="header-box">
			<view :style="{'padding-top':titleTop + 'px', 'height':titleHeight+10 + 'px','line-height':titleHeight + 'px','display': 'flex',
				'align-items': 'center'}">
			</view>
			<view class="title-container"
				:style="{'padding-top':titleTop + 'px', 'height':titleHeight + 'px','line-height':titleHeight + 'px'}">
				我的
			</view>
		</view>
		<view v-if="nickname" class="header-container">
			<image v-if="isLogin" class="not-logged-avatar-img" :src="userInfo.avatar"></image>
			<image v-else class="not-logged-avatar-img" src="../../static/img/avatar.png"></image>
			<view class="info-box">
				<view style="display: flex;align-items: flex-start;flex-direction: column;" @click="editInfo">
					<view style="display:flex;">
						<text class="name-text">{{ nickname }} </text>
						<view class="editIcon" v-if="loginRole != 'staff'">
							<image src="../../static/employee/pencil-square-icon.png" mode="widthFix"></image>
						</view>
					</view>
				</view>
				<view style="display: flex;align-items: center;padding-top: 10rpx;" @click="showSwitch">
					<view style="margin-right: 6rpx;">
						<image style="width: 32rpx; height: 32rpx;" src="../../static/employee/switch-role.svg"></image>
					</view>
					<text class="phone-text">{{ roleName }}：{{ phone }}</text>
				</view>
			</view>
			<view @click="handleShowOut" class="go-to-more-info-box">
				<image class="subscript-right-img" src="../../static/employee/arrow-right-on-rectangle.svg"></image>
			</view>
		</view>
		<navigator url="/commonSub/login/login" v-else class="header-container unlogin-box">
			<view class="left-box">
				<image class="not-logged-avatar-img" src="../../static/img/avatar.png"></image>
				<view class="info-box">
					<text>立即登录</text>
				</view>
			</view>
			<image class="subscript-right-img" src="../../static/employee/subscript-right.png"></image>
		</navigator>

		<view v-if="!isCheck && token" class="my-current">
			<view class="top">
				<view class="left">
					<view class="line1">钱包余额(元)</view>
					<view class="line2">{{myCurrent.remainAmount | filterCurrent}}</view>
				</view>
				<navigator url="/commonSub/cash/cash" class="right"><text>查看</text></navigator>
			</view>
			<view class="bottom">
				<view class="left">
					<view class="line1" style="display: flex; z-index: 100;" @click="handleFrozen">冻结金额(元)
					</view>
					<view class="line2">{{myCurrent.frozenAmount | filterCurrent}}</view>
				</view>
				<view class="center" style="z-index: 100;">
					<view class="line1">已提现金额(元)</view>
					<view class="line2">{{myCurrent.cashAmount | filterCurrent}}</view>
				</view>
				<view class="right">
					<view class="line1">累计收益(元)</view>
					<view class="line2">{{myCurrent.earnAmount | filterCurrent}}</view>
				</view>
			</view>
		</view>
		<view class="order-box">
			<view>常用功能</view>
		</view>
		<view class="second-card">
			<view class='button-1'>
				<view class="button-bgc">
					<view class="button-top">
						<image src="../../static/employee/chat-bubble-left-right.svg"></image>
					</view>
				</view>
				<view class="button-bottom">
					<view>人工客服</view>
				</view>
			</view>
			<button open-type="contact" bindcontact="handleContact" session-from="sessionFrom"
				style="position: absolute;opacity: 0; width: 180rpx;height: 150rpx;"></button>
			<view v-if="!!testStatus" class="button-1" @click="handleFactory">
				<view class="button-bgc">
					<view class="button-top">
						<image src="../../static/employee/fectory.png"></image>
					</view>
				</view>
				<view class="button-bottom">
					<view>工厂测试</view>
				</view>
			</view>
			<!-- <view class='button-1'>
				<view class="button-bgc" @click="handleContainer">
					<view class="button-top">
						<image src="../../static/img/view-c.png" mode="widthFix"></image>
					</view>
				</view>
				<view class="button-bottom">
					<view>查看货柜</view>
				</view>
			</view> -->
			<view v-if="loginRole != 'staff'" class='button-1' @click="toPage('pageSub/my-container/my-container')">
				<view class="button-bgc">
					<view class="button-top">
						<image src="../../static/desk/desk-hgmb.svg"></image>
					</view>
				</view>
				<view class="button-bottom">
					<view>货柜管理</view>
				</view>
			</view>
			<view v-if="loginRole == 'agent'" class='button-1' @click="toPage('commonSub/site-manage/site-list')">
				<view class="button-bgc">
					<view class="button-top">
						<image src="../../static/desk/desk-wd.svg"></image>
					</view>
				</view>
				<view class="button-bottom">
					<view>网点管理</view>
				</view>
			</view>
			<view v-if="loginRole != 'staff'" class='button-1' @click="toPage('commonSub/location-manage/location-list')">
				<view class="button-bgc">
					<view class="button-top">
						<image src="../../static/desk/desk-dw.svg"></image>
					</view>
				</view>
				<view class="button-bottom">
					<view>点位管理</view>
				</view>
			</view>
			<view v-if="loginRole != 'staff'" class='button-1' @click="toPage('commonSub/staff/staff')">
				<view class="button-bgc">
					<view class="button-top">
						<image src="../../static/desk/desk-yg.svg"></image>
					</view>
				</view>
				<view class="button-bottom">
					<view>员工管理</view>
				</view>
			</view>
			<view v-if="loginRole != 'staff'" class='button-1' @click="toPage('commonSub/productTemp-manage/productTemp-list')">
				<view class="button-bgc">
					<view class="button-top">
						<image src="../../static/desk/desk-spmb.svg"></image>
					</view>
				</view>
				<view class="button-bottom">
					<view>商品模版</view>
				</view>
			</view>
			<view class='button-1'>
				<view class="button-bgc" @click="handleMsg">
					<view class="button-top">
						<image src="../../static/desk/desk-xx.svg" mode="widthFix"></image>
					</view>
					<view v-if="newsNum" class="news-num">
						{{ newsNum }}
					</view>
				</view>
				<view class="button-bottom">
					<view>消息通知</view>
				</view>
			</view>
		</view>
		<u-modal :show="showOut" my_class="my-modal" ref="uModal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="handleLogout" @cancel="handleCancel">
			<view class="pop-content">
				<image src="../../static/employee/logOut.svg" class="header-img" mode="widthFix"></image>
				<view class="content-txt">是否退出登录</view>
			</view>
		</u-modal>
		<u-modal :show="showLogin" my_class="my-modal" ref="uModal" confirmColor="#FF6A00" confirmText="去登录"
			showCancelButton mode="center" @confirm="handleLogin" @cancel="handleCancel">
			<view class="pop-content">
				<image class="top-icon" :src="DiglogIcon.del_warn"
					mode="widthFix"></image>
				<view class="content-txt">您还没有登录</view>
			</view>
		</u-modal>
		<!-- 切换角色 -->
		<u-popup my_class="role-modal" :show="showRole" mode="bottom" :closeOnClickOverlay="true" @close="close">
			<view>
				<view class="tit">
					请选择以下身份进行切换
				</view>
				<button v-if="switchRoleList.includes('11')" :class="['role', 'role1']" @click="rLogin('agent', '11')">
					<image src="../../static/employee/agent.svg" mode="widthFix" style="width: 48rpx;"></image>
					代理商
					<image class="right" type="image" src="../../static/employee/cash-right.png" mode="widthFix" />
				</button>
				<button v-if="switchRoleList.includes('13')" :class="['role', 'role2']" @click="rLogin('site', '13')">
					<image src="../../static/desk/desk-wd.svg" mode="widthFix"></image>
					网点
					<image class="right" type="image" src="../../static/employee/cash-right.png" mode="widthFix" />
				</button>
				<button v-if="switchRoleList.includes('12')" :class="['role', 'role3']" @click="rLogin('staff', '12')">
					<image src="../../static/desk/desk-yg.svg" mode="widthFix"></image>
					员工
					<image class="right" type="image" src="../../static/employee/cash-right.png" mode="widthFix" />
				</button>
			</view>
		</u-popup>
		<u-modal :show="showEdit" my_class="my-modal info-modal" ref="uModal" confirmColor="#FF6A00"
			showCancelButton mode="center" @confirm="handleEditCancel" @cancel="handleEditCancel">
			<view class="pop-content">
				<image class="top-icon" :src="DiglogIcon.d_warn" mode="widthFix"></image>
				<view class="infoFrom">
					<view class="line1 line">
						<view class="left-box">头像</view>
						<view class="right-box">
							<image :src="avatar || '../../static/img/avatar.png'" class="imageBlock"
								style="border-radius: 50%;">
							</image>
							<!-- <button class="getAvatar" open-type="chooseAvatar" @chooseavatar="onChooseAvatar"> -->
							<!-- <button class="getAvatar" open-type="chooseAvatar"> -->
							<button class="getAvatar">
								<image class="avatar" :src="avatar"></image>
							</button>
						</view>
					</view>
					<view class="line2 line">
						<text class="left-box">昵称</text>
						<view class="right-box">
							<!-- <input type="nickname" style="text-align: right;" v-model="userName" @blur="bindblur" /> -->
							<input type="nickname" style="text-align: right;" v-model="userName" disabled />
						</view>
					</view>
					<view class="line2 line">
						<text class="left-box">手机号</text>
						<view class="right-box">
							<input type="nickname" style="text-align: right;" v-model="userPhone" disabled />
						</view>
					</view>
					<view class="line2 line" @click="toNavPage('/commonSub/edit-psd/edit-psd')">
						<text class="left-box">密码</text>
						<view class="right-box flex" style="align-items: center;height: 80rpx;">
							<input style="text-align: right;padding-right: 10rpx;" v-model="psd" disabled />
							<u-icon name="arrow-right" color="#ccc"></u-icon>
						</view>
					</view>
				</view>
			</view>
		</u-modal>
		<MyTabBar v-if="loginRole == 'agent' || loginRole == 'site'" :tIndex="4"  :dot="newsNum > 0" />
	</view>
</template>

<script>
	import {
		getStaffInfo
	} from '@/api/balance'
	import {
		getCurrentBelong,
		unread
	} from '@/api/commonApi.js'
	import {
		getUserTypes,
		switchUserType
	} from '@/api/index.js'

	import {
		http
	} from '@/common/service/service.js'
	import {
		mapGetters,
		mapActions
	} from 'vuex';
	import MyTabBar from "@/components/my-tabbar.vue"
	import { SHARE_APP_PARAMS, DIALOG_TOP_ICON } from "@/common/util/constants"
	
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		components: {
			MyTabBar
		},
		data() {
			return {
				allBalance: 0,
				titleHeight: 0,
				titleTop: 0,
				showOut: false,
				showLogin: false,
				showRole: false,
				isCheck: true,
				testStatus: '',
				loginRole: '',
				roleName: '',
				myCurrent: {},
				switchRoleList: [],
				showEdit: false,
				avatar: '',
				userName: '',
				userPhone: '',
				psd: '******',
				newsNum: 0,
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		computed: {
			...mapGetters(['username', 'phone', 'nickname', 'token'])
		},
		filters: {
			filterCurrent(num) {
				return num || 0;
			},
		},
		
		
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
			if (this.loginRole != 'staff') {
				uni.hideTabBar()
			}
			if (this.token) {
				getCurrentBelong().then(res => {
					this.myCurrent = res.data.balance
				})
				this.userName = this.nickname
				this.userPhone = this.phone
				
				unread().then(res => {
					this.newsNum = res.data
					if (this.loginRole == 'staff') {
						if (this.newsNum > 0) {
							uni.showTabBarRedDot({
								index: 3, // 底部菜单栏的索引（从0开始）
							});
						} else {
							uni.removeTabBarBadge()
						}
					}
					
				})
			}
			// 是否显示钱包
			http.get('/gateway/audit/operate').then(res => {
				this.isCheck = res.data
			})

			const info = uni.getStorageSync('login_user_info')
			if (info) {
				this.testStatus = info.testStatus
				if (info.userType == '11') {
					this.roleName = '代理商'
				} else if (info.userType == '13') {
					this.roleName = '网点'
				} else if (info.userType == '12') {
					this.roleName = '员工'
				}
			}
			// this.getAllCash()
		},
		onLoad() {
			let titleInfo = uni.getMenuButtonBoundingClientRect();
			this.titleTop = titleInfo.top;
			this.titleHeight = titleInfo.height;
			

		},
		methods: {
			...mapActions(["toggleLogin", 'Logout']),
			editInfo() {
				if (this.loginRole == 'staff') return
				this.showEdit = true
				uni.hideTabBar()
			},
			handleEditCancel() {
				if (this.loginRole == 'staff') {
					uni.showTabBar()
				}
				this.showEdit = false
			},
			toPage(src) {
				if(!src) return
				uni.navigateTo({
					url: src
				})
			},
			onChooseAvatar(e) {
				const {
					avatarUrl
				} = e.detail
				this.avatar = avatarUrl
				this.uploadFilePromise(avatarUrl)
			},
			showSwitch() {
				if (this.isCheck) return
				getUserTypes(this.phone).then(res => {
					const info = uni.getStorageSync('login_user_info')
					this.switchRoleList = res.data.filter(item => item != info.userType)
					if (!this.switchRoleList || this.switchRoleList.length == 0) {
						return this.$tip.error('无其他角色权限')
					}
					uni.hideTabBar()
					this.showRole = true
				})
			},
			
			rLogin(role, type) {
				this.showRole = false
				const _this = this
				const info = uni.getStorageSync('login_user_info')
				uni.setStorageSync('loginRole', role)
				
				this.toggleLogin(type).then((res) => {
					_this.$tip.success('切换成功')
					uni.switchTab({
						url: '/pages/statitic/index'
					});
					uni.$emit('login');
				}).catch((err) => {
					// _this.$tip.error('切换失败')
				}).finally(() => {
					// uni.hideLoading()
				})
			},
			close() {
				this.showRole = false
				if (this.loginRole == 'staff') {
					uni.showTabBar()
				}
			},
			handleLogin() {
				this.handleCancel()
				uni.navigateTo({
					url: '/commonSub/login/login',
				})
			},
			handleShowOut() {
				uni.hideTabBar()
				this.showOut = true;
			},
			handleCancel() {
				this.showLogin = false
				this.showOut = false;
				if (this.loginRole == 'staff') {
					uni.showTabBar()
				}
			},
			handleLogout() {
				if (this.loginRole == 'staff') {
					uni.showTabBar()
				}
				this.Logout().then(() => {});
			},
			handleContainer() {
				if (!this.token) {
					uni.hideTabBar()
					this.showLogin = true
					return
				}
				uni.navigateTo({
					url: '/pageSub/my-container/my-container'
				})
			},
			handleMsg() {
				uni.navigateTo({
					url: '/commonSub/msg/index'
				})
			},
			handleFactory() {
				if (!this.token) {
					uni.hideTabBar()
					this.showLogin = true
					return
				}
				uni.navigateTo({
					url: '/pageSub/factoryTest/factoryTest/factoryTest'
				})
			},
			toNavPage(url) {
				uni.navigateTo({
					url
				})
			},
			uploadFilePromise(url) {
				uni.showLoading({
					title: '加载中',
					mask: true
				});
				let that = this
				return new Promise((resolve, reject) => {
					uni.uploadFile({
						url: baseUploadURL,
						filePath: url,
						name: 'file',
						success: (res) => {
							resolve(JSON.parse(res.data))
							// that.avatar=JSON.parse(res.data).url
							that.avatarUrl = JSON.parse(res.data).data.fileName
							uni.hideLoading();
						}
					})
				})
			},
			//获取全部余额
			getAllCash() {
				getStaffInfo().then(res => {
					if (typeof(res.data.remainAmount) == 'number') {
						this.allBalance = res.data.remainAmount
					} else {
						this.allBalance = 0
					}
				});
			},
			//转发分享的回调
			onShareAppMessage(e) {
				return SHARE_APP_PARAMS
			},
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		background-color: #FFFFFF !important;
		letter-spacing: 2rpx;
		overflow-y: hidden;

		.imageBlock {
			width: 100%;
			height: 100%;
			display: block;
		}

		::v-deep .u-popup {}

		.bind-content {}
		
		.info-modal {
			.u-modal__content {
				padding-bottom: 15rpx !important;
			}
		
			.getAvatar {
				position: absolute;
				width: 100rpx;
				height: 100rpx;
				right: 40rpx;
				opacity: 0;
				top: 120rpx;
				z-index: 2;
			}
		
			.avatar {
				width: 88rpx;
				height: 88rpx;
				border-radius: 50%;
				display: block;
			}
		
			.pop-content {
				padding-top: 60rpx;
				padding-bottom: 0;
				width: 100%;
		
				.infoFrom {
					.line {
						display: flex;
						width: 100%;
						height: 120rpx;
						justify-content: space-between;
						align-items: center;
						border-bottom: 1px solid #f5f5f5;
		
						.left-box {
							font-family: PingFangSC;
							font-size: 24rpx;
							color: #222;
							padding-right: 52rpx;
						}
		
						.right-box {
							image {
								width: 88rpx;
								height: 88rpx;
								border-radius: 50%;
							}
						}
					}
		
					.line1 {
						.left-box {
							font-family: PingFangSC;
						}
					}
		
					.line2 {
						height: 90rpx;
		
						.right-box {
							font-size: 26rpx;
							color: #999999;
						}
					}
				}
			}
		}

		.my-current {
			height: 300rpx;
			width: calc(100vw - 140rpx);
			margin-left: 30rpx;
			padding: 0 40rpx;
			padding-bottom: 20rpx;
			margin-top: 10rpx;
			border-radius: 16rpx;
			background: linear-gradient(to bottom, #FFE0CB 50%, #FFF6C9 93.91%);


			.top {
				height: 150rpx;
				align-items: center;
				display: flex;
				justify-content: space-between;
				margin-top: 10rpx;

				.left {
					color: #333333;
					font-family: PingFangSC;
					margin-top: 40rpx;

					.line1 {
						font-size: 24rpx;
						color: #C2885E;
					}

					.line2 {
						margin-top: 20rpx;
						font-size: 48rpx;
						color: #FF6A00;
					}
				}

				.right {
					margin-top: 40rpx;
					width: 170rpx;
					height: 62rpx;
					border-radius: 48rpx;
					border: 2rpx solid #FF6A00;
					display: flex;
					align-items: center;
					justify-content: center;
					color: #FF6A00;
					font-size: 24rpx;
					z-index: 2;
				}
			}

			.bottom {
				margin-top: 36rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				font-family: PingFangSC;

				.line1 {
					color: #C2885E;
					font-size: 24rpx;

					image {
						width: 38rpx;
						height: 38rpx;
						display: block
					}
				}

				.line2 {
					font-size: 36rpx;
					color: #FF6A00;
					margin-top: 16rpx;
				}
			}
		}


		.header-box {
			display: flex;
			align-items: center;
			justify-content: center;
			position: relative;
			width: 100%;

			.title-container {
				position: relative;
				z-index: 10;
				color: #ffffff;
				font-family: PingFangSC;
				font-size: 36rpx;
				margin-left: 24rpx;
				font-size: 600;
			}
		}

		.unlogin-box {
			display: flex;
			align-items: center;
			justify-content: space-between;

			.left-box {
				display: flex;
				align-items: center;
			}

			.subscript-right-img {
				width: 24rpx;
				height: 36rpx;
			}
		}

		.my-bg {
			position: absolute;
			width: 100vw;
			height: 360rpx;
			background: linear-gradient(180deg, rgb(255 106 30 / 0.3) 0%, #ffffff 100%);
		}

		.order-box {
			padding-bottom: 38rpx;
			padding-top: 36rpx;
			width: calc(100vw - 80rpx);
			display: flex;
			align-items: center;
			justify-content: space-between;
			color: #333333;
			font-weight: 600;
			margin-left: 40rpx;

			.order-right {
				display: flex;
				align-items: center;

				image {
					width: 32rpx;
					height: 32rpx;
					display: flex;
				}
			}
		}

		.header-container {
			display: flex;
			position: relative;
			align-items: center;
			background: linear-gradient(180deg, rgb(251 242 233 / 57%) 0%, #FFFFFF 100%);
			height: 130rpx;
			border-radius: 12rpx;
			padding: 40rpx 20rpx;
			width: calc(100vw - 100rpx);
			margin-left: 30rpx;
			margin-top: 26rpx;


			.not-logged-avatar-img {
				height: 130rpx;
				width: 130rpx;
				border-radius: 50%;
			}

			.info-box {
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				padding-left: 24rpx;

				text {
					font-size: 36rpx;
					font-family: PingFangSC, PingFang SC;
					font-weight: 400;
					color: #333333;
					word-spacing: -0.33rpx;
				}

				.name-text {
					font-size: 36rpx;
					color: #333333;
					line-height: inherit;

				}
				.editIcon {
					margin-left: 10rpx;
					display: flex;
					align-items: center;
					image {
						width: 36rpx;
					}
				}

				.phone-text {
					font-size: 24rpx;
					color: #FFBC8D;
					line-height: inherit;
					// padding-top: 5rpx;
				}
			}

			.go-to-more-info-box {
				font-size: 24rpx;
				position: absolute;
				right: 36rpx;
				font-family: PingFang SC-Medium, PingFang SC;
				font-weight: 500;
				color: #333333;
				line-height: 24rpx;
				display: flex;
				align-items: center;
				top: 60rpx;

				.subscript-right-img {
					width: 42rpx;
					height: 42rpx;
					display: block;
				}
			}
		}
	}

	.purse-box {
		width: calc(100vw - 180rpx);
		margin-left: 30rpx;
		display: flex;
		align-items: center;
		background: linear-gradient(96.84deg, #FCCF31 5.57%, #FF6A00 98.64%);
		z-index: 2;
		height: 176rpx;
		border-radius: 12rpx;
		justify-content: space-between;
		padding: 0rpx 60rpx;

		.fund-box {
			width: 96rpx;
			height: 96rpx;
			z-index: 2;
		}

		.right {
			font-family: PingFangSC;
			font-size: 56rpx;
			font-weight: 500;
			color: #ffffff;
		}
	}

	.img-bg {
		width: 690rpx;
		height: 176rpx;
		margin: -176rpx 0rpx 0rpx 30rpx;
	}

	.second-card {
		width: 90vw;
		display: grid;
		grid-template-columns: 1fr 1fr 1fr 1fr;
		row-gap: 20px;
		// padding-top: 20rpx;
		min-height: 77px;
		background-color: #ffffff;
		border-radius: 6px;
		margin: 0 auto;

		.button-1 {
			width: 168rpx;

			.button-bgc {
				border-radius: 50%;
				background-color: #fafafa;
				width: 96rpx;
				height: 96rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				margin: 0 auto;
				position: relative;

				.button-top {
					width: 40rpx;
					height: 40rpx;

					image {
						width: 100%;
						height: 100%;
						display: flex;
					}
				}
				.news-num {
					position: absolute;
					top: 3rpx;
					left: 70rpx;
					min-width: 40rpx;
					height: 40rpx;
					border-radius: 999px;
					display: flex;
					align-items: center;
					justify-content: center;
					background-color: #FF6A00;
					color: #FFFFFF;
					font-size: 20rpx;
					padding: 0 .5em;
					box-sizing: border-box;
				}
			}

			.button-bottom {
				display: flex;
				justify-content: center;
				font-family: PingFangSC;
				font-size: 26rpx;
				font-weight: 400;
				padding-top: 18rpx;
			}
		}
	}
</style>