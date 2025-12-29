<template>
	<view class="page">
		<view class="u-demo-block__content"
			style="width: 100vw;hieght:200rpx; background-color:#fff5ee;height: 180rpx;display: flex;align-items: center;">
			<u-steps :current="current" activeColor='#ff6a00' inactiveColor='#E0D7D0'>
				<u-steps-item :error="error0" title="扫描新二维码"></u-steps-item>
				<u-steps-item :error="error1" title="确认更换"></u-steps-item>
				<u-steps-item :error="error4" title="完成换码"></u-steps-item>
			</u-steps>
		</view>
		<view class='flexCenter' style="width: 100vw;height: 538rpx; margin: 70rpx 0 100rpx 0;">
			<image v-if='current==0' style="width: 500rpx; height:500rpx; display: block;"
				src="https://hge.lcllq.com/profile/upload/2025/12/03/replace1_20251203230303A001.png">
			</image>
			<image v-if='current==1' style="width: 500rpx; height:500rpx; display: block;"
				src="https://hge.lcllq.com/profile/upload/2025/12/04/replace2_20251204141811A002.png">
			</image>
			<image v-if='current==2' style="width: 500rpx; height:500rpx; display: block;"
				src="https://hge.lcllq.com/profile/upload/2025/12/04/replace3_20251204141946A003.png">
			</image>
		</view>
		<view class="tip-txt" v-if='current==0'>
			请扫描新的前置二维码
		</view>
		<view class="tip-txt" v-if='current==1'>
			扫码成功，点击按钮确认更换
		</view>       
		<view class="tip-txt" v-if='current==2'>
			更换成功
		</view>
		<view class="scan-btn" @click="handleScanTest" v-if="current== 0">
			<view>扫描新二维码</view>
		</view>
		<view class="scan-btn" @click="handleScanOk" v-if="current== 1">
			<view>确认更换</view>
		</view>
		<view class="scan-btn" @click="handleGo" v-if="current== 2">
			<view>更换成功，去补货</view>
		</view>
		<view class="scan-btn" style="margin-top: 20px; color: #333; background: transparent; " @click="handleReset"
			v-if="current!=0">
			<view>重置流程</view>
		</view>
		<u-modal :show="showErr" my_class="my-modal refund-modal" confirmColor="#FF6A00" mode="center"
			@confirm="handConfirm">
			<view class="pop-content">
				<image class="top-icon" :src="DiglogIcon.del_warn" mode="widthFix"></image>
				<!-- <view class="content-txt">系统提示</view> -->
				<view>
					<text class='dir-font'>{{ errTxt }}</text>
				</view>
			</view>
		</u-modal>
	</view>
</template>

<script>
	import {
		openShoppingDoor,
		getFacContainer,
		replaceQrcode
	} from '@/api/scan';
	import configService from '@/common/service/config.service.js';
	import {
		http
	} from '@/common/service/service.js'
	import { TIPS_OPTIONS, DIALOG_TOP_ICON } from "@/common/util/constants"
	import {
		meaningless
	} from '@/api/commonApi.js'
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				typeCode: '',
				showErr: false,
				productData: [],
				productItem: {},
				productList: [],
				error0: false,
				error1: false,
				error2: false,
				current: 0,
				errTxt: '',
				oldCode: '',
				params: {
					randomCode: '',
					imeiCode: ''
				},
				shapeList: [],
				model1: {},
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onLoad(options) {
			if (options.code) {
				this.oldCode = options.code
			}
		},
		methods: {
			//关闭系统提示弹窗
			handConfirm() {
				this.showErr = false
				// uni.showToast({
				// 	title: '已重置',
				// 	icon: "success",
				// 	mask: false,
				// 	duration: 1500
				// });
				this.current = 0;
				this.error0 = false;
			},
			//去补货
			handleGo() {
				uni.navigateTo({
					url: `/pageSub/container-info/container-info?isScan=y&qrCode=${this.params.randomCode}`
				});
			},
			handleBack() {
				uni.navigateBack({
					delta: 1
				})
			},
			handleScanOk() {
				const _q = {
					oldCode: this.oldCode,
					newCode: this.params.randomCode,
				}
				replaceQrcode(_q).then(res => {
					if (res.code == 200) {
						this.current = 2;
						this.error1 = false
						this.oldCode = this.params.randomCode
						uni.showToast({
							title: '更换成功',
							icon: 'success',
							duration: 1000
						});
					} else {
						this.errTxt = res.msg
						this.error1 = true
						this.showErr = true
					}
					
				})
			},
			//扫机柜码
			handleScanTest() {
				uni.showLoading({
					title: TIPS_OPTIONS.scan,
					mask: true,
				})
				var _that = this
				meaningless().then(r => {
					uni.scanCode({
						success: (res) => {
							if (res.result.startsWith('https://hge-test.lcllq.com') || res.result.startsWith('https://hge.lcllq.com')) {
								var position = res.result.indexOf('=')
								_that.params.randomCode = res.result.slice(position + 1).replace(/\s*/g, '')
								let platformNum = _that.params.randomCode
								getFacContainer(platformNum).then(cb => {
									if (cb.data) {
										this.errTxt = '该二维码已绑定'
										this.error0 = true
										this.showErr = true
									} else {
										_that.current = 1;
										_that.error0 = false
									}
								})

							} else {
								this.errTxt = '请扫描正确二维码'
								this.error0 = true
								this.showErr = true
							}
							uni.hideLoading();
						},
						fail() {
							uni.hideLoading();
							uni.showToast({
								title: "取消扫码",
								icon: 'none',
								position: 'center',
								duration: 500
							})
						},
					});
				})
			},
			handleReset() {
				uni.showToast({
					title: '已重置',
					icon: "success",
					mask: false,
					duration: 1500
				});
				this.current = 0;
				this.error0 = false;
				this.error1 = false;
				this.error2 = false;
				this.params.randomCode = '';
				this.params.imeiCode = '';
				// 重新开启扫码
				this.handleScanTest()
			},
		},
	}
</script>

<style lang="scss" scoped>
	.page {
		display: flex;
		flex-direction: column;
		align-items: center;
		background-color: #f8f9fb;
		
		::v-deep .u-steps {
			.u-steps-item__wrapper__circle {
				// background-color: #E0D7D0 !important;
			}
		}

		.content-txt {
			font-size: 40rpx;
			color: #333333;
			font-weight: 500;
			margin: 0 0 30rpx 0;
		}

		.dir-font {
			font-weight: 400;
			font-size: 32rpx;
			color: #333333;
		}

		.cabient-card {
			width: 100%;
			padding-bottom: 56rpx;
			margin: 20rpx 20px 135px 20px;
		}

		::v-deep .u-form-item__body__right__message {
			margin-top: 20rpx !important;
		}

		::v-deep .u-input__content__field-wrapper__field {
			text-align: end !important;
		}
		
		.tip-txt {
			margin-bottom: 80rpx;
		}

		.template-box {
			padding: 20rpx 40rpx;
			background-color: #fff;
			box-shadow: 0px 8px 8px 0px #D0D0D040;

			.info-form {
				position: relative;
				top: 100rpx;
				margin: 0rpx 20rpx 40rpx 20rpx;
				// margin-top: 100rpx;
				padding: 20rpx 50rpx;
				background-color: #fff;
				border-radius: 16rpx;
				z-index: 2;

				::v-deep .u-line {
					border-color: #F8F8F8 !important;
				}
			}
		}

		.header-box {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 100%;
			position: sticky;
			top: 0rpx;
			z-index: 10000;

			.title-container {
				position: relative;
				z-index: 10;
				color: #333333;
				font-family: PingFangSC;
				font-size: 36rpx;
				margin-left: 24rpx;
				font-size: 600;
			}

			.top-left {
				position: absolute;
				left: 30rpx;
				width: 80rpx;
				height: 30rpx;

				image {
					width: 18rpx;
					height: 30rpx;
				}
			}
		}

		::v-deep .u-icon__icon {
			font-size: 32rpx !important;
		}

		::v-deep.u-text__value--main {
			color: #303133;
			font-size: 12px !important;
			margin-top: 10rpx !important;
		}

		::v-deep .u-text__value--tips {
			font-size: 12px !important;
		}

		::v-deep .u-steps-item__wrapper__circle {
			width: 60rpx !important;
			height: 60rpx !important;
		}

		::v-deep .u-text__value--content {
			font-size: 12px !important;
			margin-top: 10rpx !important;
		}

		::v-deep .u-steps-item__wrapper {
			background: #fff5ee !important;
		}

		::v-deep .u-steps-item__wrapper__circle__text {
			font-size: 30rpx !important;
		}

		.scan-btn {
			display: flex;
			flex-direction: row;
			align-items: center;
			width: calc(100% - 40rpx);
			height: 48px;
			background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
			border-radius: 108rpx 108rpx 108rpx 108rpx;
			justify-content: center;
			font-size: 32rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #FFFFFF;
			line-height: 32rpx;
		}

		.scan-btn-blue {
			display: flex;
			flex-direction: row;
			align-items: center;
			width: calc(100% - 40rpx);
			height: 48px;
			background: linear-gradient(270deg, #0075FF 0%, #00C4FF 100%);
			border-radius: 108rpx 108rpx 108rpx 108rpx;
			justify-content: center;
			font-size: 32rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #FFFFFF;
			line-height: 32rpx;
		}

		.scan-btn-reset {
			display: flex;
			flex-direction: row;
			align-items: center;
			width: calc(100% - 40rpx);
			height: 81rpx;
			border-radius: 108rpx 108rpx 108rpx 108rpx;
			justify-content: center;
			font-size: 32rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #333333;
			line-height: 32rpx;
			margin-top: 20rpx;
		}

		.popModel-box {
			width: 100vw;
			display: flex;
			align-items: center;
			font-size: 28rpx;
			font-weight: 400;
		}

		.popModel {
			width: 80vw;
			display: flex;
			flex-wrap: wrap;
			justify-content: center;
			margin-top: -40rpx;
			margin-bottom: 30rpx;

			::v-deep .u-button--square {
				border-radius: 20px;
				width: 60px;
				font-size: 32rpx;
				height: 48px;
				margin: 10px 7px;
				background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
				color: #FFFFFF !important;
				white-space: nowrap;
			}
		}
	}
</style>