<template>
	<view class="container">
		<image src="http://css.packifys.com/prod-api/profile/upload/2024/04/29/login-bg_20240429094017A002.png" />
		<view class='back-arr' @click="handleBack">
			<u-icon name="arrow-left" color="#fff" size="28"></u-icon>
		</view>
		<view class="header">
			<view class="header-line1">你好,</view>
			<view style="font-size: 44rpx;padding-top: 20rpx;">欢迎使用零零柒智能柜</view>
		</view>
		<view class="body-box">
			<block v-if="loginWay == 1">
				<view class="input-box">
					<view class="input-top-box">
						<image src="../../static/img/login-user.png" />
						<view class="input-title">账号</view>
					</view>
					<u-input prefixIconStyle="font-size:64rpx" border="none" color="#333" placeholder="请输入账号"
						name="input" :customStyle="{ height: '72rpx', width: '90%' }" :placeholderStyle="{
				color: '#999999',
				'font-size': '26rpx',
				'font-weight': 400,
				'font-family': 'PingFangSC',
			}" v-model="userName">
					</u-input>
				</view>
				<view class="input-box">
					<view class="input-top-box">
						<image src="../../static/img/login-pass.png" />
						<view class="input-title">密码</view>
					</view>
					<u-input prefixIconStyle="font-size:64rpx" border="none" color="#333" placeholder="请输入密码"
						:password="!showPassword" :customStyle="{ height: '72rpx', width: '95%' }" v-model="password"
						:placeholderStyle="{
				color: '#999999',
				'font-size': '26rpx',
				'font-weight': 400,
				'font-family': 'PingFangSC',
			}">
						<template slot="suffix">
							<u-icon width="48" height="32"
								:name="showPassword ? '/static/img/eye-open.png' : '/static/img/eye-close.png'"
								@click="changePassword"></u-icon>
						</template>
					</u-input>
				</view>
				<view class="submit text-center margin-top" style="padding-top: 390rpx;margin:0rpx 20rpx 0rpx 20rpx; ">
					<u-button size="large" type="primary" shape="circle" :loading="loading" @tap="onLogin"
						:text="loading ? '登录中...' : '登录 '" :customStyle="{ fontSize: '32rpx' }">
					</u-button>
					<view class="xieyi-warp flex flex-jc-center">
						<u-checkbox-group iconSize="40" activeColor="#FFA234" labelSize="26" size="30" shape="circle"
							v-model="agree">
							<u-checkbox name="agree"></u-checkbox>
							<view class="text-wrap flex flex-ai-center" style="color: #999999;">登录即同意 <text class="link"
									@tap.stop="handleUserXieyiClick">《用户协议》</text>和
								<text class="link" @click.stop="handleYinsiClick">《隐私协议》</text>
							</view>
						</u-checkbox-group>
					</view>
				</view>
			</block>
			<block v-else>
				<view class="cu-form-group margin-top  shadow-warp" :class="[shape == 'round' ? 'round' : '']">
					<u-input prefixIcon="phone" prefixIconStyle="font-size:44rpx" placeholder="请输入手机号" type="number"
						maxlength="11" v-model="phoneNo"></u-input>
				</view>
				<view class="cu-form-group margin-top shadow-warp" :class="[shape == 'round' ? 'round' : '']">
					<u-input class="uni-input" placeholder="请输入验证码" v-model="smsCode"></u-input>
					<view class="action">
						<u-button class="cu-btn line-blue sm" :disabled="!isSendSMSEnable" @click="onSMSSend"> {{
				getSendBtnText
			}}</u-button>
					</view>
				</view>
				<view class="padding text-center margin-top">
					<u-button class="zai-btn" :loading="loading" shape="circle" @tap="onSMSLogin">
						{{ loading ? "登录中..." : " 登录" }}
					</u-button>
					<u-button class="cu-btn line-blue lg margin-left shadow" :loading="loading"
						:class="[shape == 'round' ? 'round' : '']" @tap="loginWay = 1">账户登录
					</u-button>
				</view>
			</block>
			<privacy :skipRead="true"></privacy>
		</view>
	</view>
</template>

<script>
	// import { ACCESS_TOKEN, USER_NAME, USER_INFO } from "@/common/util/constants"
	import {
		mapActions
	} from "vuex"
	// import configService from '@/common/service/config.service.js';

	export default {
		data() {
			return {
				shape: '', //round 圆形
				loading: false,
				userName: '',
				password: '',
				agree: [],
				phoneNo: '',
				smsCode: '',
				showPassword: false, //是否显示明文
				loginWay: 1, //1: 账密，2：验证码
				smsCountDown: 0,
				smsCountInterval: null,
				toggleDelay: false,
				version: '',
				//第三方登录相关信息
				thirdType: "",
				thirdLoginInfo: "",
				thirdLoginState: false,
				bindingPhoneModal: false,
				thirdUserUuid: '',
				// url: {
				// 	bindingThirdPhone: '/sys/thirdLogin/bindingThirdPhone'
				// }
			};
		},
		onLoad: function() {

			// #ifdef APP-PLUS
			var that = this
			plus.runtime.getProperty(plus.runtime.appid, function(wgtinfo) {
				that.version = wgtinfo.version
			});
			// #endif
		},
		computed: {
			isSendSMSEnable() {
				return this.smsCountDown <= 0 && this.phoneNo.length > 4;
			},
			getSendBtnText() {
				if (this.smsCountDown > 0) {
					return this.smsCountDown + '秒后发送';
				} else {
					return '发送验证码';
				}
			},
			canSMSLogin() {
				return this.userName.length > 4 && this.smsCode.length > 4;
			},
			canPwdLogin() {
				return this.userName.length > 4 && this.password.length > 4;
			},
		},
		methods: {
			...mapActions(["oldLogin", "PhoneLogin", "ThirdLogin"]),
			onLogin: function() {
				if (!this.userName || this.userName.length == 0) {
					this.$tip.alert('请填写用户名');
					return;
				}
				if (!this.password || this.password.length == 0) {
					this.$tip.alert('请填写密码');
					return;
				}
				if (!this.agree.length) {
					this.$tip.alert("请同意用户协议!");
					return;
				}
				let loginParams = {
					username: this.userName,
					password: this.password,
					userType: '12'
				}
				this.loading = true;
				if (this.userName == 'gc-test') {
					this.oldLogin(loginParams).then((res) => {
						this.loading = false;
						// #ifdef APP-PLUS
						this.saveClientId()
						// #endif
						// #ifndef APP-PLUS
						this.$tip.success('登录成功')
						uni.redirectTo({
							url: '/pageSub/factoryTest/factoryTest/factoryTest'
						});
						uni.$emit('login');
						// #endif

					}).catch((err) => {
						const msg = err.msg || "请求出现错误，请稍后再试"
						this.loading = false;
						this.$tip.alert(msg);
					}).finally(() => {
						this.loading = false;
					})
				} else {
					this.oldLogin(loginParams).then((res) => {
						this.loading = false;
						// #ifdef APP-PLUS
						this.saveClientId()
						// #endif
						// #ifndef APP-PLUS
						this.$tip.success('登录成功')
						uni.switchTab({
							url: '/pages/statitic/index'
						});
						uni.$emit('login');
						// #endif

					}).catch((err) => {
						const msg = err.msg || "请求出现错误，请稍后再试"
						this.loading = false;
						this.$tip.alert(msg);
					}).finally(() => {
						this.loading = false;
					})
				}
			},
			saveClientId() {
				var info = plus.push.getClientInfo();
				var cid = info.clientid;
				this.$http.get("/sys/user/saveClientId", {
					params: {
						clientId: cid
					}
				}).then(res => {
					console.log("res::saveClientId>", res)
					this.$tip.success('登录成功')
					this.$Router.replaceAll({
						name: 'index'
					})
				})
			},
			changePassword() {
				this.showPassword = !this.showPassword;
			},
			onSMSSend() {
				let smsParams = {};
				smsParams.mobile = this.phoneNo;
				smsParams.smsmode = "0";
				let checkPhone = new RegExp(/^[1]([3-9])[0-9]{9}$/);
				if (!smsParams.mobile || smsParams.mobile.length == 0) {
					this.$tip.toast('请输入手机号');
					return false
				}
				if (!checkPhone.test(smsParams.mobile)) {
					this.$tip.toast('请输入正确的手机号');
					return false
				}
				this.$http.post("/sys/sms", smsParams).then(res => {
					if (res.data.success) {
						this.smsCountDown = 60;
						this.startSMSTimer();
					} else {
						this.smsCountDown = 0;
						this.$tip.toast(res.data.msg);
					}
				});
			},
			handleBack() {
				uni.navigateBack({
					delta: 1
				})
			},
			startSMSTimer() {
				this.smsCountInterval = setInterval(() => {
					this.smsCountDown--;
					if (this.smsCountDown <= 0) {
						clearInterval(this.smsCountInterval);
					}
				}, 1000);
			},
			onSMSLogin() {
				let checkPhone = new RegExp(/^[1]([3-9])[0-9]{9}$/);

				if (!this.phoneNo || this.phoneNo.length == 0) {
					this.$tip.toast('请填写手机号');
					return;
				}
				if (!checkPhone.test(this.phoneNo)) {
					this.$tip.toast('请输入正确的手机号');
					return false
				}
				if (!this.smsCode || this.smsCode.length == 0) {
					this.$tip.toast('请填短信验证码');
					return;
				}
				let loginParams = {
					mobile: this.phoneNo,
					captcha: this.smsCode
				};
				this.PhoneLogin(loginParams).then((res) => {
					console.log("res====》", res)
					if (res.data.success) {
						this.$tip.success('登录成功')
						this.$Router.replaceAll({
							name: 'index'
						})
					} else {
						this.$tip.error(res.data.msg);
					}
				}).catch((err) => {
					let msg = ((err.response || {}).data || {}).msg || err.data.msg || "请求出现错误，请稍后再试"
					this.$tip.error(msg);
				});
			},
			loginSuccess() {
				// 登陆成功，重定向到主页
				this.$Router.replace({
					name: 'index'
				})
			},
			requestFailed(err) {
				this.$message.warning("登录失败")
			},
			handleUserXieyiClick() {
				uni.navigateTo({
					url: '/pageSub/protocol/protocol?type=user'
				})
			},
			handleYinsiClick() {
				uni.navigateTo({
					url: '/pageSub/protocol/protocol?type=privacy'
				})
			}
		},
		beforeDestroy() {
			if (this.smsCountInterval) {
				clearInterval(this.smsCountInterval);
			}
		},
	}
</script>

<style lang="scss">
	.container {
		image {
			width: 100%;
			height: 560rpx;
			display: block;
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

		.header {
			top: 190rpx;
			left: 60rpx;
			width: 442rpx;
			height: 144rpx;
			color: #ffffff;
			font-size: 56rpx;
			font-weight: 400;
			font-family: PingFangSC;
			position: absolute;
		}

		.body-box {
			top: 394rpx;
			padding-top: 30rpx;
			position: absolute;
			background-color: #ffffff;
			border-radius: 56rpx 56rpx 0 0 !important;
			height: 50%;
			width: 100%;
			padding-top: 40rpx;
			z-index: 10;

			.input-box {
				margin: 30rpx 60rpx 50rpx 60rpx;
				height: 18%;
				display: flex;
				flex-direction: column;
				align-items: start;
				justify-content: space-around;
				color: #999999;
				border-bottom: 1rpx solid #f3efec;

				.input-top-box {
					display: flex;

					image {
						width: 44rpx;
						height: 44rpx;
						display: block;
					}

					.input-title {
						font-family: PingFangSC;
						padding-left: 20rpx;
						color: #333333;
						font-size: 32rpx;
						font-weight: 600 !important;
					}
				}

			}

		}


		::v-deep .u-input__content {
			.u-icon__icon {
				color: #FF6A00 !important;
				opacity: 0.3;
			}

			&:hover,
			&:active {
				.u-icon__icon {
					opacity: 1;
				}
			}
		}

		::v-deep.u-input {
			display: flex;
			flex-direction: row;
			/* align-items: center; */
			justify-content: space-between;
			/* flex: 1; */
		}

		.submit {
			padding-top: 40rpx;

			.xieyi-warp {
				padding-top: 32rpx;
			}

			.text-wrap {
				font-size: 26rpx;
				font-weight: 400;
			}

			.link {
				color: #FF6A00 !important;
			}
		}

		.zai-btn {
			background: linear-gradient(134deg, #FF9900 0%, #FF6A00 100%);
			color: #fff;
			border: 0;
			border-radius: 100rpx;
			height: 96rpx !important;
			font-size: 32rpx !important;
			font-family: PingFangSC !important;
		}

		.u-button--primary {
			background: linear-gradient(134deg, #FF9900 0%, #FF6A00 100%) !important;
			height: 96rpx !important;
			font-size: 32rpx !important;
			font-family: PingFangSC !important;
		}

		.zai-btn:after {
			border: 0;
		}

		/*按钮点击效果*/
		.zai-btn.button-hover {
			transform: translate(1rpx, 1rpx);
		}
	}
</style>