<template>
	<view class="page1">
		
		<view class="img-box">
			<image mode="widthFix"
				src="https://hge.lcllq.com/profile/upload/2025/12/04/scan_bg_20251204141638A001.png">
			</image>
		</view>
		<view class="text-1"><text>请对准智能柜二维码进行扫描</text></view>
		<view v-if="token" class="button-box">
			<view class="btn btn-orange" @click="handleScan">
				<view>扫 码 补 货</view>
			</view>
			<view class="other-btn">
				<view class="btn btn-gray-circle" @click="handRestock('pageSub/replenishmentPoint/replenishmentPoint')">
					<view>查看补货点位</view>
				</view>
				<view class="btn btn-gray-circle" @click="handRestock('/pageSub/restock-list/restock-list')">
					<view>查看补货清单</view>
				</view>
			</view>

		</view>
		<view v-else class="button-box">
			<view class="btn btn-gray" @click="toLogin">
				<view>请 先 登 录</view>
			</view>
		</view>
	</view>
</template>
<script>
	import MyTabBar from "@/components/my-tabbar.vue"
	import {
		scanCode,
		scanOpen,
		scanNewOpen,
		qrcodeByImei,
		scanViewContainer
	} from '@/api/scan';
	import {
		meaningless
	} from '@/api/commonApi.js'
	import {
		mapGetters
	} from 'vuex'
	import { SHARE_APP_PARAMS, TIPS_OPTIONS } from "@/common/util/constants"
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		components: {
			MyTabBar
		},
		onLoad(options) {
			const { isSwitchTab }  = options
			this.isSwitchTab = isSwitchTab
		},
		computed: {
			...mapGetters(['token'])
		},
		// onShow() {
		// 	this.loginRole = uni.getStorageSync('loginRole')
		// 	if (this.loginRole != 'staff' && this.directScan) {
		// 		this.handleScan()
		// 	}
		// },
		data() {
			return {
				scanCode: '',
				loginRole: '',
				directScan: true,
				isSwitchTab: '',
			}
		},
		methods: {
			//转发分享的回调
			onShareAppMessage(e) {
				return SHARE_APP_PARAMS
			},
			// 补货列表
			handRestock(url) {
				uni.navigateTo({
					url
				})
			},
			toLogin() {
				uni.navigateTo({
					url: "/commonSub/login/login"
				})
			},
			handleScan() {
				uni.showLoading({
					title: TIPS_OPTIONS.scan
				})
				this.directScan = false
				meaningless().then(res => {
					uni.scanCode({
						scanType: ['qrCode'],
						success: (res) => {
							this.loadScanCodeData(res.result);
						},
						complete: () => {
							uni.hideLoading()
						}
					});
				})
			},
			viewCtInfo(platformNum) {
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
			async loadScanCodeData(code) {
				this.scanCode = code;
				let position = -1
				let platformNum = ''
				if (code.indexOf('?code=') > 0) {
					position = code.indexOf('=') + 1
					platformNum = code.slice(position).replace(/\s*/g, '')
				} else if (code.indexOf(';') > 0) {
					position = code.indexOf(';')
					platformNum = code.slice(0, position).replace(/\s*/g, '')
					const res = await qrcodeByImei(platformNum)
					platformNum = res.data
				} else if (code.indexOf(' ')) {
					position = code.indexOf(' ')
					platformNum = code.slice(position).replace(/\s*/g, '')
					const res = await qrcodeByImei(platformNum)
					platformNum = res.data
				} else {
					platformNum = this.qrcode
				}
				scanCode(platformNum).then(res => {
					let ContainerCells = res.data
					if (ContainerCells.cells.length > 0) {
						uni.navigateTo({
							url: `/pageSub/container-info/container-info?containerInfo=inStorage&isScan=y&qrCode=${platformNum}`
						});
					} else {
						uni.navigateTo({
							url: "/pageSub/scanError/scanError?status=3"
						});
					}
				}).catch(err => {
					if (err && err.code == '403') {
						this.viewCtInfo(platformNum)
					} else if (err && err.code == '402' && code.indexOf('?code=') > 0) {
						// 货柜未绑定
						uni.navigateTo({
							url: `/pageSub/containerBindInput/containerBindInput?code=${platformNum}`
						});
						//货柜不在线
					} else if (err && err.code == '202504') {
						this.viewCtInfo(platformNum)
						// uni.navigateTo({
						// 	url: `/pageSub/scanError/scanError?status=4`
						// });
					} else if (err && err.code == '501') {
						if (err.msg === '货柜不存在') {
							uni.navigateTo({
								url: `/pageSub/scanError/scanError?status=5`
							});
						}
					}
				})
			},
		}
	}
</script>

<style lang="scss">
	.page1 {
		width: 100vw;
		background-color: #ffffff !important;
		// height: 100vh;
		font-family: PingFangSC;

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
			width: 100vw;
			justify-content: center;
			display: flex;
			align-items: center;
			margin-top: 10vh;

			image {
				width: 80%;
				height: auto;
				display: block;
			}
		}

		.text-1 {
			color: #333333;
			font-size: 30rpx;
			font-weight: 400;
			justify-content: center;
			padding-top: 80rpx;
			align-items: center;
			width: 100vw;
			display: flex;
		}

		.button-box {
			padding-top: 120rpx;


			.other-btn {
				display: flex;
				align-items: center;
				justify-content: space-between;
			}

			.btn-gray-circle {
				width: calc(50% - 40rpx);
				border: 2rpx solid #FF6A00;
				color: #FF6A00;
				background-color: transparent;
			}

		}
	}
</style>