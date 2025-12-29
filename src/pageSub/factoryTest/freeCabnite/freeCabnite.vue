<template>
	<view class="page">
		<view class="header-box" style="background-color: #ffffff;">
			<view :style="{'padding-top':titleTop + 'px', 'height':titleHeight+10 + 'px','line-height':titleHeight + 'px','display': 'flex',
						'align-items': 'center'}">
			</view>
			<view class="top-left" @click="handleBack"
				:style="{'padding-top':fontTop + 'px', 'height':titleHeight + 'px','line-height':titleHeight + 'px'}">
				<image src="../../../static/employee/back.png"></image>
			</view>
			<view class="title-container"
				:style="{'padding-top':fontTop + 'px', 'height':titleHeight + 'px','line-height':titleHeight + 'px'}">
				{{type>1?'删除货柜':'货柜解绑'}}
			</view>
		</view>
		<view class="u-demo-block__content">
			<u-steps :current="current" activeColor='#ff6a00' inactiveColor='#e0d7d0'>
				<u-steps-item :error="error0" title="扫描货柜码"></u-steps-item>
				<u-steps-item :error="error1" :title="type>1?'删除货柜':'货柜解绑'"></u-steps-item>
				<u-steps-item :error="error2" :title="type>1?'完成删除':'完成解绑'"></u-steps-item>
			</u-steps>
		</view>
		<view class='flexCenter' style="width: 100vw;height: 538rpx; margin: 70rpx 0 166rpx 0;">
			<image style="width: 538rpx; height:538rpx; display: block;" v-if='current==0'
				src="https://hge-test.lcllq.com/profile/upload/2025/05/23/4_compressed_20250523161929A006.png">
			</image>
			<image style="width: 538rpx; height:538rpx; display: block;" v-if='current==1'
				src="https://hge-test.lcllq.com/profile/upload/2025/05/23/Group 1713_20250523162027A007.png">
			</image>
			<image style="width: 538rpx; height:538rpx; display: block;" v-if='current==2'
				src="https://hge-test.lcllq.com/profile/upload/2025/05/23/1_20250523162047A008.png">
			</image>
		</view>
		<view class="scan-btn" @click="handleScanCode" v-if="current== 0">
			<view>扫描货柜码</view>
		</view>
		<view class="current-2" v-if="current== 1">
			<view class='current-text'>{{apiErr?apiErr:'扫码成功，点击确认按钮进行操作'}}</view>
		</view>
		<view class="current-2" v-if="current== 2">
			<view class='current-text'> {{type>1?'删除成功':'解绑成功'}}</view>
		</view>
		<view class="scan-btn" @click="handleConfirmFreeCabnite" v-if="current== 1&&!apiErr">
			<view>{{type>1?'确认删除':'确认解绑'}}</view>
		</view>
		<view class="scan-btn"
			style="margin-top: 20px; background:#fff"
			@click="handleReset" v-if="current== 1">
			<view>返回</view>
		</view>
		<view class="scan-btn" @click="handleReset" v-if="current==2">
			<view>{{type>1?'删除下一个':'解绑下一个'}}</view>
		</view>
	</view>
</template>

<script>
	import {
		freeCabnite,
		deleteCabnite
	} from '../../../api/scan.js'
	import { TIPS_OPTIONS } from "@/common/util/constants"
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				type: -1,
				apiErr: '',
				titleHeight: 0,
				titleTop: 0,
				fontTop: 0,
				error0: false,
				error1: false,
				error2: false,
				current:0,
				params: {
					randomCode: '',
				},
			};
		},
		onLoad(options) {
			this.type = options.type
			let titleInfo = uni.getMenuButtonBoundingClientRect();
			this.titleTop = titleInfo.top;
			this.titleHeight = titleInfo.height;
			this.fontTop = this.titleTop - this.titleHeight / 2 + 5
			this.handleScanCode()
		},
		methods: {
			handleBack() {
				uni.navigateBack({
					delta: 1
				})
			},
			//扫机柜码
			handleScanCode() {
				uni.showLoading({
					title: TIPS_OPTIONS.scan,
					mask: true,
				})
				var _that = this
				uni.scanCode({
					success: (res) => {
						let code = res.result
						if (res.result.startsWith('https://hge-test.lcllq.com') || res.result.startsWith('https://hge.lcllq.com')) {
							_that.current = 1;
							this.error0 = false
							let position = -1
							if (code.indexOf('?code=') > 0) {
								position = code.indexOf('=') + 1
								_that.params.randomCode = code.slice(position).replace(/\s*/g, '')
							}
						} else {
							uni.showToast({
								title: "请扫描正确二维码",
								icon: 'none',
								position: 'center'
							})
							_that.error0 = true
						}
						uni.hideLoading();
					},
					fail() {
						uni.showToast({
							title: "取消扫码",
							icon: 'none',
							position: 'center',
							duration: 500
						})
					},
					complete() {
						uni.hideLoading()
					}
				});
			},
			handleConfirmFreeCabnite() {
				var _that = this
				if (this.type > 1) {
					deleteCabnite(_that.params.randomCode).then(res => {
						uni.showToast({
							title: '删除成功',
							icon: "success",
							mask: true,
							duration: 1500
						});
						this.current = 2;
						this.error2 = false

					}).catch((err) => {
						this.error1 = true
						this.apiErr = err.msg
						// uni.showToast({
						// 	title: err.msg,
						// 	icon: 'none',
						// 	mask: true,
						// 	duration: 1000
						// });
					})
				} else {
					freeCabnite(_that.params.randomCode).then(res => {
						uni.showToast({
							title: '解绑成功',
							icon: "success",
							mask: true,
							duration: 1500
						});
						this.current = 2;
						this.error2 = false

					}).catch((err) => {
						this.error1 = true
						this.apiErr = err.msg
						uni.showToast({
							title: err.msg,
							icon: 'none',
							mask: true,
							duration: 1000
						});
					})
				}
			},
			handleReset() {
				uni.showToast({
					title: '已重置',
					icon: "success",
					mask: false,
					duration: 1500
				});
				this.current = 0;
				this.error1 = false;
				this.error2 = false
				this.params.randomCode = '';
				this.apiErr = ''
			},
		},
	}
</script>

<style lang="scss" scoped>
	.page {
		display: flex;
		flex-direction: column;
		align-items: center;
		background-color: #FFFFFF;

		.current-2 {
			display: flex;
			flex-direction: column;
			align-items: center;
			margin-bottom: 80rpx;
			margin-top: -130rpx;
			z-index: 100;

			.current-text {
				font-size: 32rpx;
				line-height: 50rpx;
				color: #333333;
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

		.u-demo-block__content {
			width: 100vw;
			hieght: 200rpx;
			background-color: #fff5ee;
			height: 180rpx;
			display: flex;
			align-items: center;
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

		::v-deep .u-icon__icon {
			font-size: 32rpx !important;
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
	}
</style>