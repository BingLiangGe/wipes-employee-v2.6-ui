<template>
	<view class="login-container">
		<image mode="heightFix" src="https://hge-test.lcllq.com/profile/upload/2025/05/23/image_20250523155229A002.png"
			style="height: 100vh;width: auto;"></image>
		<view class="bg-content"></view>
		<view class='back-arr' @click="handleBack">
			<u-icon name="arrow-left" color="#fff" size="28"></u-icon>
		</view>
		<view class="login-box">
			<view class="title-top">欢迎使用</view>
			<view class="title-center">懒厂·零零柒卫生柜</view>
			<view class="title-bottom">开启智能化零售时代</view>
		</view>
		<button v-if="!value.length" @click="getUserProfile" class="login-btn">
			手机号快捷登录
		</button>
		<button v-else class="login-btn" open-type="getPhoneNumber" @getphonenumber="getPhoneNumber">
			手机号快捷登录
		</button>
		<view class="protocol-box">
			<radio-group @change="handleChange">
				<radio color="#FF6A00" value="agree" class="form-radio" />
			</radio-group>
			<view class="protocol-lable">我已阅读并同意《<text @click="goProtocol('user')"
					class="protocol-tip">用户协议</text>》与《<text @click="goProtocol('privacy')"
					class="protocol-tip">隐私政策</text>》
			</view>
		</view>
		<u-popup my_class="role-modal" :show="showRole" mode="bottom" :closeOnClickOverlay="true" @close="close">
			<view>
				<view class="tit">
					请选择以下身份进行登陆
				</view>
				<button v-if="roleLogin.userTypes.includes('11')" :class="['role', 'role1']"
					@click="rLogin('agent', '11')">
					<image src="../../static/employee/agent.svg" mode="widthFix" style="width: 48rpx;"></image>
					代理商
					<image class="right" type="image" src="../../static/employee/cash-right.png" mode="widthFix" />
				</button>
				<button v-if="roleLogin.userTypes.includes('13')" :class="['role', 'role2']"
					@click="rLogin('site', '13')">
					<image src="../../static/desk/desk-wd.svg" mode="widthFix"></image>
					网点
					<image class="right" type="image" src="../../static/employee/cash-right.png" mode="widthFix" />
				</button>
				<button v-if="roleLogin.userTypes.includes('12')" :class="['role', 'role3']"
					@click="rLogin('staff', '12')">
					<image src="../../static/desk/desk-yg.svg" mode="widthFix"></image>
					员工
					<image class="right" type="image" src="../../static/employee/cash-right.png" mode="widthFix" />
				</button>
			</view>
		</u-popup>
	</view>
</template>

<script>
	import {
		mapActions
	} from "vuex"
	import {
		authByWechat
	} from '@/api/index.js';
	export default {
		name: 'login',
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				loginBtnStatus: 'getUserProfile',
				// 用户手机信息
				phoneNumberInfo: {},
				// 用户个人信息
				userInfo: {},
				// 微信登录code
				loginCode: '',
				loginRes: '',
				//判断是否勾选协议
				value: '',
				showRole: false,
				roleLogin: {
					userTypes: []
				},
				sR: 'agent',
			}
		},
		onShow() {
			this.loginBtnStatus = 'getUserProfile'
			this.phoneNumberInfo = {}
			this.userInfo = {}
			this.loginCode = ''
		},
		methods: {
			...mapActions(["mLogin", "PhoneLogin", "ThirdLogin"]),
			// 同意隐私协议的回调
			handleChange(e) {
				const _this = this
				this.value = e.detail.value;
				if (this.value.length == 0) {
					uni.$u.toast('您需要阅读并勾选《用户协议》和《隐私协议》')
				} else {
					console.log('勾选成功')
					uni.login({
						provider: 'weixin',
						success: loginRes => {
							_this.loginRes = loginRes
						}
					})
				}
			},
			handleBack() {
				uni.navigateBack({
					delta: 1
				})
			},
			loginWxHand (loginParams, _this) {
				authByWechat(loginParams).then(res => {
					_this.roleLogin = res.data
					// 只有一个角色默认登录
					if (_this.roleLogin.userTypes.length == 1) {
											
						_this.roleLogin.userType = _this.roleLogin
							.userTypes[0]
						let loginRole = ''
						if (_this.roleLogin.userType == 11) {
							loginRole = 'agent'
						} else if (_this.roleLogin.userType == 13) {
							loginRole = 'site'
						} else if (_this.roleLogin.userType == 12) {
							loginRole = 'staff'
						}
						uni.setStorageSync('loginRole', loginRole)
						_this.mLogin(_this.roleLogin).then((res) => {
							_this.$tip.success('登录成功')
							uni.switchTab({
								url: '/pages/statitic/index'
							});
							uni.$emit('login');
						}).catch((err) => {
							uni.setStorageSync('loginRole',
								'staff')
											
						}).finally(() => {
							uni.login({
								provider: 'weixin',
								success: loginRes => {
									_this.loginRes = loginRes
								}
							})
							// uni.hideLoading()
						})
					} else if (_this.roleLogin.userTypes.length > 0) {
						uni.showLoading({
							title: '请选择身份'
						})
						_this.showRole = true
					} else {
						uni.$u.toast('无权限')
					}
				}).finally(err => {
					uni.login({
						provider: 'weixin',
						success: loginRes => {
							_this.loginRes = loginRes
						}
					})
				})
			},
			getPhoneNumber(phoneNumberRes, tag) {
				const _this = this
				uni.checkSession({
					success(ckRes) {
						if (ckRes.errMsg == 'checkSession:ok') {
							if (phoneNumberRes.detail.errMsg == "getPhoneNumber:ok") {
								const loginParams = {
									"code": _this.loginRes.code,
									"phoneEncryptedData": phoneNumberRes.detail.encryptedData,
									"phoneIv": phoneNumberRes.detail.iv,
									'loginClientType': 'SYSTEM_APP',
								}
								_this.loginWxHand(loginParams, _this)
								return
							
							} else {
								uni.login({
									provider: 'weixin',
									success: loginRes => {
										_this.loginRes = loginRes
									}
								})
								uni.$u.toast('已拒绝')
							}
						} else {
							uni.login({
								provider: 'weixin',
								success: loginRes => {
									_this.loginRes = loginRes
									uni.showLoading({
										title: '登录中'
									})
									if (phoneNumberRes.detail.errMsg == "getPhoneNumber:ok") {
										const loginParams = {
											"code": _this.loginRes.code,
											"phoneEncryptedData": phoneNumberRes.detail.encryptedData,
											"phoneIv": phoneNumberRes.detail.iv,
											'loginClientType': 'SYSTEM_APP',
										}
										_this.loginWxHand(loginParams, _this)
										return
							
									} else {
										uni.login({
											provider: 'weixin',
											success: loginRes => {
												_this.loginRes = loginRes
											}
										})
										uni.$u.toast('已拒绝')
									}
								}
							})
						}
						
					},
					fail(err) {
						console.log(err);
						uni.$u.toast('校验检测失败')
					}
				})

			},
			rLogin(role, type) {
				uni.showLoading({
					title: '登录中'
				})
				this.showRole = false
				const _this = this
				uni.setStorageSync('loginRole', role)
				_this.roleLogin.userType = type
				_this.mLogin(_this.roleLogin).then((res) => {
					_this.$tip.success('登录成功')
					uni.switchTab({
						url: '/pages/statitic/index'
					});
					uni.$emit('login');
				}).catch((err) => {
					uni.setStorageSync('loginRole', 'staff')
				}).finally(() => {
					// uni.hideLoading()
				})
			},
			close() {
				const _this = this
				uni.login({
					provider: 'weixin',
					success: loginRes => {
						_this.loginRes = loginRes
					}
				})
				this.showRole = false
				uni.hideLoading()
			},
			getUserProfile() {
				if (this.value.length == 0) {
					uni.$u.toast('您需要阅读并勾选《用户协议》和《隐私协议》')
				} else {
					// uni.getUserProfile({
					// 	desc: "员工登录",
					// 	success: function(userInfoRes) {
					// 		console.log(userInfoRes)
					// 		_this.userInfo = userInfoRes
					// 	},
					// 	fail() {
					// 		console.log('shiba')
					// 	}
					// })
				}
			},
			goProtocol(type) {
				uni.navigateTo({
					url: "/pageSub/protocol/protocol?type=" + type
				})
			},
			handleCancel() {
				this.loginBtnStatus = 'getUserProfile'
			}
		}
	};
</script>

<style lang="scss" scoped>
	.login-container {
		position: relative;
		display: flex;
		justify-content: center;
		align-items: center;
		flex-direction: column;
		height: 100vh;

		.bg-content {
			position: absolute;
			width: 100vw;
			height: 100vh;
			background: #000000CC;
			opacity: 80%;
		}

		.back-arr {
			position: absolute;
			top: 96rpx;
			left: 14rpx;
			width: 120rpx;
			height: 60rpx;
			display: flex;
			align-items: center;
		}

		.login-box {
			position: absolute;
			height: 400rpx;
			top: 200rpx;
			left: 63rpx;
			font-family: PingFangSC;
			font-weight: 500;

			.title-top {
				font-weight: 500;
				font-size: 56rpx;
				color: #ffffff;
			}

			.title-center {
				font-weight: 600;
				font-size: 74rpx;
				color: #ff6a00;
				margin: 10rpx 20rpx 38rpx 0;
			}

			.title-bottom {
				font-weight: 400;
				font-size: 32rpx;
				color: #cccccc;
			}
		}

		.login-btn {
			position: absolute;
			display: flex;
			top: 1234rpx;
			flex-direction: row;
			align-items: center;
			width: calc(100% - 44rpx);
			height: 96rpx;
			background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
			border-radius: 108rpx 108rpx 108rpx 108rpx;
			justify-content: center;
			font-size: 30rpx;
			font-family: PingFang SC-Medium, PingFang SC;
			font-weight: 500;
			color: #FFFFFF;
		}

		.protocol-box {
			display: flex;
			top: 1364rpx;
			position: absolute;
			flex-direction: row;
			align-items: center;

			.form-radio {
				transform: scale(0.7)
			}

			.protocol-lable {
				margin-left: 16rpx;
				font-size: 26rpx;
				font-family: PingFang SC-Regular, PingFang SC;
				font-weight: 400;
				color: #ffffff;
				line-height: 30rpx;

				.protocol-tip {
					color: #FF6A00;
				}
			}
		}

		::v-deep .u-popup {
			.u-popup__content {
				border-radius: 20rpx 20rpx 10rpx 10rpx;

				.u-safe-bottom {
					margin-bottom: 5px;
				}
			}
		}

		.bind-content {
			display: flex;
			flex-direction: column;
			justify-content: center;
			position: relative;
			align-items: center;
			background: rgba(255, 255, 255, 1);
			border-radius: 10rpx 10rpx 10rpx 10rpx;
			width: 291px;
			height: 200px;

			image {
				width: 98px;
				height: 98px;
				position: absolute;
				top: -59px;
			}

			.bind-call {
				font-family: PingFangSC;
				font-weight: 600;
				font-size: 20px;
				line-height: 18px;
				margin-top: 80px;
				letter-spacing: -0.17 px;
				text-align: center;
			}
		}

		.bind-content .bind-tit {
			font-size: 13px;
			color: #333;
			padding: 40rpx 60rpx 70rpx 60rpx;
			line-height: 45rpx;
			text-align: Center;
		}

		.bind-content .bind-operation {
			display: flex;
			border-top: 2rpx solid #e6e6e6;
			width: 100%;
			height: 100%;
			line-height: 100rpx;
			text-align: center;
			font-size: 30rpx;
		}

		.bind-content .bind-operation .cancle-btn {
			width: 50%;
			background-color: white;
			border-right: 2rpx solid #e6e6e6;
			border-radius: 0 0 0 10rpx;
			font-size: 26rpx;
			line-height: 100rpx;
			color: #999999;
		}

		.bind-content .bind-operation .btn {
			width: 50%;
			color: #FF6A00;
			line-height: 100rpx;
			background-color: white;
			font-size: 26rpx;
			border-radius: 0 0 10rpx 0;
		}

		.bind-content .bind-operation .btn::after {
			border: none;
			border-radius: 0 0 0 10rpx;
		}

		.bind-content .bind-operation .cancle-btn::after {
			border: none;
			border-radius: 0 0 10rpx 0;
		}


	}
</style>