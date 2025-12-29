<template>
	<view class="page">
		<view class="img-box">
			<image
				src="https://hge-test.lcllq.com/profile/upload/2025/05/23/Group 1723_20250523160359A004.png"
				mode="widthFix"></image>
		</view>
		<view class="text-1"><text>请对准智能柜二维码进行扫描</text></view>
		<view class="button-box">
			<view class="btn btn-orange" @click="handleScan">
				<view>扫码查看</view>
			</view>
			<view class="btn btn-gray" @click="handMyCon">
				<view>我的货柜</view>
			</view>
		</view>
	</view>
</template>
<script>
	import {
		scanViewContainer,
		scanOpen,
		scanNewOpen
	} from '@/api/scan';
	import { TIPS_OPTIONS } from "@/common/util/constants"
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		onLoad(options) {},
		onShow() {
			// 更新消息数量
			// this.$http.get(
			// 	`/gateway/notice/unread`
			// ).then(res => {
			// 	if (res.data && res.data > 0) {
			// 		uni.setTabBarBadge({
			// 			index: 2,
			// 			text: res.data + ''
			// 		})
			// 	}
			// })

		},
		data() {
			return {
				scanCode: '',
			}
		},
		methods: {
			//转发分享的回调
			onShareAppMessage(e) {
				console.log(e, '转发了');
			},
			// 补货列表
			handMyCon() {
				uni.navigateTo({
					url: "/pageSub/my-container/my-container"
				})
			},
			handleScan() {
				uni.showLoading({
					title: TIPS_OPTIONS.scan,
					mask: true,
				})
				uni.scanCode({
					scanType: ['qrCode'],
					success: (res) => {
						this.loadScanCodeData(res.result);
					},
					
					fail: () => {
						uni.showToast({
							title: '取消扫码',
							icon: 'none',
							mask: false,
							duration: 1500
						});
					}
				});
			},
			loadScanCodeData(code) {
				this.scanCode = code;
				let position = -1
				let platformNum = ''
				if (code.indexOf('?code=') > 0) {
					position = code.indexOf('=') + 1
					platformNum = code.slice(position).replace(/\s*/g, '')
				} else if (code.indexOf(';') > 0) {
					position = code.indexOf(';')
					platformNum = code.slice(0, position).replace(/\s*/g, '')
				} else {
					position = code.indexOf(' ')
					platformNum = code.slice(position).replace(/\s*/g, '')
				}
				scanViewContainer(platformNum).then(res => {
					const _container = JSON.stringify(res.data)
					uni.setStorageSync('scanContainerInfo', _container)
					uni.navigateTo({
						url: `/pageSub/container-info/container-info?containerInfo=inStorage&isScan=y&qrCode=${platformNum}`,
					});
					uni.hideLoading()
				}).catch(err => {
					uni.showToast({
						title: err.msg,
						icon: 'none',
						mask: true,
						duration: 1500
					});
				})
			},
		}
	}
</script>

<style lang="scss">
	.page {
		width: 100vw;
		background-color: #ffffff !important;
		height: 100vh;
		font-family: PingFangSC;
		letter-spacing: 2rpx;

		.header-box {
			display: flex;
			align-items: center;
			justify-content: center;
			position: sticky;
			top: 0rpx;
			z-index: 10000;
			width: 100%;

			.title-container {
				position: relative;
				z-index: 10;
				color: #333333;
				font-family: PingFangSC;
				font-size: 36rpx;
				margin-left: 24rpx;
				font-size: 600;
			}
		}

		.img-box {
			padding-top: 265rpx;
			width: 100vw;
			justify-content: center;
			display: flex;
			align-items: center;

			image {
				width: 67vw;
			}
		}

		.text-1 {
			color: #333333;
			font-size: 30rpx;
			font-weight: 400;
			justify-content: center;
			padding-top: 100rpx;
			align-items: center;
			width: 100vw;
			display: flex;
		}

		.button-box {
			    padding-top:194rpx;

			.btn {
				display: flex;
				justify-content: center;
				align-items: center;
				width: calc(100% - 40rpx);
				height: 96rpx;
				border-radius: 96rpx;
				font-size: 28rpx;
				font-family: PingFang SC;
				font-weight: 400;
				margin: 0 auto;
			}

			.btn-orange {
				background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
				margin-bottom: 30rpx;
				color: #FFF;
			}

			.btn-gray {
				background-color: #eee;
				color: #666;
			}
		}
	}
</style>