<template>
	<view class="content">
		<u-navbar title="修改密码" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'36rpx'}"></u-navbar>
		<view class="info-form">
			<u--form labelPosition="left" labelWidth="80px" :model="psdFom" :rules="rules" ref="uForm">
				<u-form-item label="旧密码" prop="oldPassword" borderBottom :required="true">
					<u--input v-model.trim="psdFom.oldPassword" type="password" border="none" :maxlength="6" placeholder="请填写"></u--input>
					<u-icon slot="right" :name="color1.icon" :color="color1.color"></u-icon>
				</u-form-item>
				<u-form-item label="新密码" prop="newPassword" borderBottom :required="true">
					<u--input v-model.trim="psdFom.newPassword" type="password" placeholder="请填写" border="none"
						:maxlength="6"></u--input>
					<u-icon slot="right" :name="color2.icon" :color="color2.color"></u-icon>
				</u-form-item>
				<u-form-item label="确认密码" prop="qNPassword" :required="true">
					<u--input v-model.trim="psdFom.qNPassword" type="password" placeholder="请填写" border="none"
						:maxlength="6"></u--input>
					<u-icon slot="right" :name="color3.icon" :color="color3.color"></u-icon>
				</u-form-item>
			</u--form>
		</view>
		<view class="bottom-btn">
			<view :class="['btn-orange']" @click="toBind">
				<view>确认修改</view>
			</view>
		</view>
		<u-modal :show="ifshowBind" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="submit" @cancel="ifshowBind = false">
			<view class="pop-content">
				<image src="../../static/employee/Group150612.png" mode="widthFix"></image>
				<view class="content-txt" style="color: #ff6a00;">修改密码</view>
				<view class="content-txt normal" style="margin-top: 20rpx;">修改密码后需要重新登录</view>
			</view>
		</u-modal>
	</view>
</template>

<script>
	import {
		mapGetters,
		mapActions,
	} from 'vuex';
	import {
		updatePwd
	} from '@/api/commonApi.js'
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				isAdd: true,
				ifshowBind: false,
				psdFom: {
					oldPassword: '',
					newPassword: '',
					qNPassword: '',
				},
				rules: {
					'oldPassword': {
						type: 'string',
						required: true,
						message: '请填写旧密码',
						trigger: ['blur', 'change']
					},
					'newPassword': [{
						type: 'string',
						required: true,
						len: 6,
						message: '请填写6位数新密码',
						trigger: ['blur', 'change']
					}],
					'qNPassword': [{
						type: 'string',
						required: true,
						message: '请再次输入新密码',
						trigger: ['blur', 'change']
					}, {
						validator: (rule, value, callback) => {
							return this.psdFom.newPassword === value;
						},
						message: '两次输入新密码不一致',
						trigger: ['change', 'blur'],
					}],
				},
				loginRole: '',
			};
		},
		computed: {
			...mapGetters(['managerName', 'username']),
			color1 () {
				if (this.psdFom.oldPassword.length < 6 && this.psdFom.oldPassword.length > 0) {
					return {
						color: '#FF6A00',
						icon: 'close-circle'
					}
				} else if (this.psdFom.oldPassword.length == 6) {
					return {
						color: '#0075FF',
						icon: 'checkmark-circle'
					}
				} else {
					return {
						color: '#ccc',
						icon: 'close-circle'
					}
				}
			},
			color2 () {
				if (this.psdFom.newPassword.length < 6 && this.psdFom.newPassword.length > 0) {
					return {
						color: '#FF6A00',
						icon: 'close-circle'
					}
				} else if (this.psdFom.newPassword.length == 6) {
					return {
						color: '#0075FF',
						icon: 'checkmark-circle'
					}
				} else {
					return {
						color: '#ccc',
						icon: 'close-circle'
					}
				}
			},
			color3 () {
				if (this.psdFom.qNPassword.length < 6 && this.psdFom.qNPassword.length > 0 || this.psdFom.newPassword != this.psdFom.qNPassword) {
					return {
						color: '#FF6A00',
						icon: 'close-circle'
					}
				} else if (this.psdFom.qNPassword.length == 6 && this.psdFom.newPassword == this.psdFom.qNPassword ) {
					return {
						color: '#0075FF',
						icon: 'checkmark-circle'
					}
				} else {
					return {
						color: '#ccc',
						icon: 'close-circle'
					}
				}
			},
		},
		
		onLoad(options) {
			// this.getSiteList()
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
		},
		onReady() {
			uni.hideLoading()
			this.$refs.uForm.setRules(this.rules)
		},
		methods: {
			...mapActions(['Logout']),
			toBind() {
				console.log(this.psdFom);
				this.$refs.uForm.validate().then(res => {
					this.ifshowBind = true
				}).catch(errors => {
					uni.$u.toast('请将信息补充完整')
				})
			},
			submit() {
				let that = this
				this.ifshowBind = false
				const params = uni.$u.deepClone(this.psdFom)
				updatePwd(params).then(res => {
					uni.showToast({
						title: '设置成功，请重新登录',
						icon: "success",
						mask: true,
						duration: 1500
					});
					setTimeout(() => {
						this.Logout().then(() => {});
					}, 1500)
				})

			},
		}
	}
</script>

<style lang="scss" scoped>
	.content {
		letter-spacing: 2rpx;

		::v-deep .u-input {
			background-color: #fff !important;

		}

		::v-deep .u-input__content__field-wrapper__field {
			text-align: right !important;
			color: #999 !important;
		}

		::v-deep .u-icon {
			margin-left: 20rpx;
		}

		::v-deep .u-icon__icon {
			font-size: 32rpx !important;
		}



		::v-deep .u-form-item {
			.u-form-item__body {
				padding: 30rpx 20rpx;
			}

			.u-form-item__body__right__message {
				text-align: right;
			}

			.u-form-item__body__left__content__label {
				white-space: nowrap;
			}
		}

		::v-deep .u-number-box {

			.u-number-box__input {
				width: 100rpx !important;
				margin: 0 20rpx !important;
			}

			>view {
				width: 50rpx !important;
				height: 50rpx !important;
				border-radius: 50% !important;
				display: flex;
				justify-content: center;
				align-items: center;
				background-color: #FF6A00 !important;

				>view {
					margin: 0;

					.u-icon__icon {
						color: #fff !important;
					}
				}
			}
		}


		height: 100%;
		background-color: #f8f8f8;


		.info-form {
			margin: 20rpx 20rpx 40rpx 20rpx;
			// margin-top: 100rpx;
			padding: 20rpx 20rpx;
			background-color: #fff;
			border-radius: 16rpx;
			z-index: 2;

			::v-deep .u-line {
				// border-color: #F8F8F8 !important;
			}
		}

		.bottom-btn {
			display: flex;
			justify-content: space-between;
			padding: 0 40rpx;
			position: fixed;
			bottom: 0;
			left: 0;
			width: calc(100vw - 80rpx);
			text-align: center;
			background-color: #fff;
			padding-top: 30rpx;
			padding-bottom: 40rpx;
			z-index: 1;

			.btn-orange {
				width: calc(100%);
				height: 96rpx;
				background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
				border-radius: 96rpx;
				font-size: 32rpx;
				color: #FFFFFF;
				line-height: 96rpx;
			}
			
			
			.btn-cancel {
				width: calc(40% - 20rpx);
				height: 96rpx;
				background-color: #fff;
				border: 2rpx solid #FF6A00;
				border-radius: 96rpx;
				justify-content: center;
				font-size: 32rpx;
				color: #FF6A00;
				line-height: 96rpx;
			}

		}

	}
</style>