<template>
	<view class="page">
		<u-navbar title="工厂测试" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'36rpx'}">
			<view class="u-nav-slot" slot="left">
				<u-icon name="arrow-left" size="42"></u-icon>
			</view>
		</u-navbar>
		<view class="head-img">
			<image
				src='https://hge-test.lcllq.com/profile/upload/2025/05/23/image 190_compressed_20250523160852A008.png'>
			</image>
		</view>
		<view class="welcome">欢迎使用货柜辅助工具</view>
		<view class="button-box">
			<view class='btn-line'>
				<view class="scan-btn" @click="handleScanTest">
					<view>货柜绑定</view>
					<image src="../../../static/employee/link-icon.png"></image>
				</view>
				<view class="scan-btn" @click="handleScanFree(1)">
					<view>货柜解绑</view>
					<image src="../../../static/employee/free-icon.png"></image>
				</view>
			</view>
			<view class='btn-line'>
				<view class="scan-btn" @click="handleScanFree(2)">
					<view>删除货柜</view>
					<image src='../../../static/employee/del-icon-fa.png' style="width: 70rpx;height: 70rpx;"></image>
				</view>
				<view class="scan-btn" @click="handleObserveCabnite">
					<view>查看版本</view>
					<image src="../../../static/employee/view-icon.png"></image>
				</view>
			</view>
			<view class='btn-line'>
				<view class="scan-btn" @click="handleNumber">
					<view>生成货柜码</view>
					<image src='../../../static/employee/doc-icon-fa.png' style="width: 74rpx;height: 74rpx;"></image>
				</view>
				<view class="scan-btn" @click="handlePrintCabnite">
					<view>打印芯片码</view>
					<image src="../../../static/employee/chip-icon.png"></image>
				</view>
			</view>
		</view>
		<u-modal :show="showNumber" :show-title="false" :showCancelButton="true" @confirm="handleCabniteNumber"
			@cancel="cancleCabniteNumberCancle">
			<u-input color="#333" placeholder="请输入机柜数:" name="input" border="none" v-model="cabniteNumber">
				<template slot="prefix">
					<span>机柜数：</span>
				</template>
			</u-input>
		</u-modal>
		<u-modal :show="showPrintCabnite" content="确认打印？" :show-title="false" :showCancelButton="true"
			@confirm="handleConfirmPrint" @cancel="handleCanclePrint"></u-modal>
	</view>
</template>

<script>
	import configService from '@/common/service/config.service.js';
	import {
		buffInit,
		linkBLE,
		openControl
	} from './printUtils.js';
	import globalBlue from '../../../main.js';
	import { TIPS_OPTIONS } from "@/common/util/constants"
	export default {
		data() {
			return {
				titleHeight: 0,
				titleTop: 0,
				fontTop: 0,
				showNumber: false,
				loading: false,
				showPrintCabnite: false,
				MCUcode: '',
				randomCode: '',
				cabniteNumber: 0,
				testOpenRandomCode: '',
				token: '',
				mcu: '',
				printCode: '',
				params: {
					randomCode: '',
					imeiCode: ''
				}
			}
		},
		created() {
			buffInit()
		},
		onLoad() {
			let titleInfo = uni.getMenuButtonBoundingClientRect();
			this.titleTop = titleInfo.top;
			this.titleHeight = titleInfo.height;
			this.fontTop = this.titleTop - this.titleHeight / 2 + 5
		},
		onShow() {
			const _that = this
			uni.getStorage({
				key: 'Access-Token',
				success: function(res) {
					_that.token = res.data
				},
				fail: function(res) {
					console.log('获取token失败', res);
				}
			});
		},
		destroyed() {
			uni.stopBluetoothDevicesDiscovery();
		},
		methods: {
			//扫码绑定
			handleScanTest() {
				uni.navigateTo({
					url: '/pageSub/factoryTest/bindCabnite/bindCabnite'
				})
			},
			//扫码解绑
			handleScanFree(type) {
				uni.navigateTo({
					url: '/pageSub/factoryTest/freeCabnite/freeCabnite?type=' + type
				})
			},
			//导出表格
			handleNumber() {
				this.showNumber = true;
			},
			handleCabniteNumber() {
				var _that = this;
				let reg = /(^[1-9]{1}[0-9]*$)|(^[0-9]*\.[0-9]{2}$)|(^[0-9]*\.[0-9]{1}$)/;
				if (reg.test(_that.cabniteNumber)) {
					const apiUrl = configService.apiUrl;
					uni.downloadFile({
						url: apiUrl + '/gateway/chip/randomUrl' + `?number=` + _that.cabniteNumber,
						method: "GET",
						timeout: 6000,
						sslVerify: false,
						withCredentials: false,
						header: {
							'X-Access-Token': _that.token,
						},
						success: ({
							tempFilePath
						}) => {
							_that.showNumber = false
							uni.saveFile({
								tempFilePath: tempFilePath,
								success: ({
									savedFilePath
								}) => {
									uni.showModal({
										title: '提示',
										content: '数据导出成功！',
										cancelText: '我知道了',
										confirmText: '打开文档',
										success: function(res) {
											if (res.confirm) {
												uni.openDocument({
													filePath: savedFilePath,
													fileType: 'xlsx',
													showMenu: true,
													success: () => {
														_that
															.cabniteNumber =
															0;
														uni.showToast({
															title: '打开文档成功',
															icon: 'success',
															mask: true,
														});
													},
													fail: (error) => {
														_that
															.cabniteNumber =
															0;
														_that.showNumber =
															false;
													},
												});
											} else if (res.cancel) {
												_that.cabniteNumber = 0;
											}
										},
									});
								},
								fail: (error) => {
									console.log('error1', error);
									console.log('tempFilePath', tempFilePath);
								},
							});
						},
						fail: (error) => {
							console.log('error2', error);
						},
					});
				} else {
					uni.showToast({
						title: '请输入正确的数值',
						icon: "error",
						mask: true,
						duration: 1000
					});
				}
			},
			cancleCabniteNumberCancle() {
				this.showNumber = false;
				this.cabniteNumber = 0;
			},
			handleOpen(e) {
				var _that = this
				_that.$http.post(
					`/gateway/chip/checkBindNums`, {
						randomCode: _that.testOpenRandomCode,
						nums: e
					}
				).then(res => {
					if (res.code == 200) {
						uni.showToast({
							title: '请求开柜成功',
							icon: "success",
							mask: true,
							duration: 1500
						});
					} else {
						uni.showToast({
							title: '请扫描正确的二维码',
							icon: "error",
							mask: true,
							duration: 1000
						});
					}
				})
			},
			handleOpenAll() {
				var _that = this
				_that.$http.post(
					`/gateway/chip/checkBind?`, {
						randomCode: _that.testOpenRandomCode
					}
				).then(res => {
					if (res.code == 200) {
						uni.showToast({
							title: '请求开柜成功',
							icon: "success",
							mask: true,
							duration: 1500
						});
					} else {
						uni.showToast({
							title: '请扫描正确的二维码',
							icon: "error",
							mask: true,
							duration: 1000
						});
					}
				})
			},
			//扫码打印
			handlePrintCabnite() {
				uni.showLoading({
					title: TIPS_OPTIONS.scan,
					mask: true,
				})
				var _that = this
				uni.scanCode({
					success: (res) => {
						_that.showPrintCabnite = true
						_that.printCode = res.result
					},
					complete() {
						uni.hideLoading()
					}
				});
			},
			handleConfirmPrint() {
				// this.showPrintCabnite=false
				if (!globalBlue.isConnect) {
					// 代表没连接打印机,先连接打印机
					linkBLE()
				} else {
					openControl(this.printCode)
				}
			},
			handleCanclePrint() {
				this.showPrintCabnite = false
			},
			//扫码查看版本
			handleObserveCabnite() {
				var _that = this;
				uni.scanCode({
					success: (res) => {
						uni.showLoading({
							title: '查询中'
						})
						let fillImeiCode = res.result
						let position = ''
						let imeiCode = ''
						if (fillImeiCode.indexOf(';') > 0) {
							position = fillImeiCode.indexOf(';')
							imeiCode = fillImeiCode.slice(0, position).replace(/\s*/g, '')
						} else if (fillImeiCode.indexOf(' ') > 0) {
							position = fillImeiCode.indexOf(' ')
							imeiCode = fillImeiCode.slice(position + 1).replace(/\s*/g, '')
						}
						_that.$http.get(
							`/prod-api/container/container/getVersion/${imeiCode}`,
						).then(res => {
							uni.hideLoading()
							uni.showModal({
								title: '查询成功',
								showCancel: false,
								content: '当前版本为：' + res.data
							})
						}).catch(error => {
							uni.showModal({
								title: '查询失败',
								content: error.msg,
								showCancel: false
							})
							uni.hideLoading()
						});
					},
					complete() {
						uni.hideLoading()
					}
				});
			},
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		background-color: #fff;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;

		.head-img {
			width: 100vw;
			height: 500rpx;

			image {
				width: 100%;
				height: 100%;
				display: block;
			}
		}

		.welcome {
			margin: 30px 0px 30px 0px;
			font-weight: 600;
			letter-spacing: 1px;
			z-index: 10;
			color: #333333;
			font-size: 36rpx;
		}

		.button-box {
			margin-top: -44rpx;
			width: 100vw;
			display: flex;
			align-items: center;
			flex-direction: column;
		}

		.header-box {
			display: flex;
			align-items: center;
			justify-content: center;
			position: sticky;
			top: 0rpx;
			z-index: 10000;
			width: 100%;

		}

		.scan-btn {
			display: flex;
			flex-direction: row;
			align-items: center;
			width: 252rpx;
			height: 120rpx;
			background: #eaeaea;
			border-radius: 6rpx;
			justify-content: space-between;
			font-size: 28rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #333333;
			line-height: 32rpx;
			margin-top: 40rpx;
			padding: 0 40rpx;

			image {
				width: 80rpx;
				height: 80rpx;
				display: block;
			}
		}

		.btn-line {
			display: flex;
			width: calc(100vw - 50rpx);
			justify-content: space-between;
		}

	}
</style>