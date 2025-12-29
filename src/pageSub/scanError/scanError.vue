<template>
	<view class="page">
		<view class="header-box" style="background-color: #ffffff;">
			<view :style="{'padding-top':titleTop + 'px', 'height':titleHeight+10 + 'px','line-height':titleHeight + 'px','display': 'flex',
				'align-items': 'center'}">
			</view>
			<view class="top-left" @click="handleBack"
				:style="{'padding-top':fontTop + 'px', 'height':titleHeight + 'px','line-height':titleHeight + 'px'}">
				<image src="../../static/employee/back.png"></image>
			</view>
			<view class="title-container"
				:style="{'padding-top':fontTop + 'px', 'height':titleHeight + 'px','line-height':titleHeight + 'px'}">
				{{title}}
			</view>
		</view>
		<view class="img-box">
			<image mode="widthFix" src="http://css.packifys.com/prod-api/profile/upload/2024/05/06/503Error1_20240506152814A002.png" v-if="scanStatus==0"></image>
			<image mode="widthFix" src="http://css.packifys.com/prod-api/profile/upload/2024/05/06/Confirmedattendance-bro1_20240506153422A005.png" v-else-if="scanStatus==2"></image>
			<image mode="widthFix" src="http://css.packifys.com/prod-api/profile/upload/2024/04/29/Group1511_20240429215419A003.png" v-else-if="scanStatus==3"></image>
			<image style='width:67vw;padding-top: 63rpx;' mode="widthFix" src="https://hge-test.lcllq.com/profile/upload/2025/05/23/Group 1723_20250523160359A004.png" v-else-if="scanStatus==1||scanStatus==5"></image>
			<view style="display: flex;flex-direction: column; align-items: center;width: 100vw;margin-top: -50px;" v-else-if="scanStatus==4">
				<image  mode="widthFix" src='https://hge-test.lcllq.com/profile/upload/2025/05/23/Group 1717_20250523160622A005.png' style="margin-bottom: 10px;width: calc(100vw - 100px);"></image>
				<image  mode="widthFix" src='https://hge-test.lcllq.com/profile/upload/2025/05/23/Group 1718_20250523160640A006.png' style="margin-bottom: 10px;width: calc(100vw - 100px);"></image>
				<image  mode="widthFix" src='https://hge-test.lcllq.com/profile/upload/2025/05/23/Group 1621_20250523160656A007.png'  style="margin-bottom: -20px;width: calc(100vw - 100px);"></image>
			</view>
		</view>
		<view class="text-1"v-if="scanStatus!=4"><text>{{scanStatus | textLineFirst_text}}</text></view>
		<view class="text-2" v-if="scanStatus==0||scanStatus==1"><text>时间：{{ current | dateF }}</text></view>
		<view class="button-box">
			<view class="btn-orange" v-if="scanStatus==2" @click="bindCabinet">
				<view>绑定货柜</view>
			</view>
			<view class="btn-orange" v-else @click="handleScanClick">
				<view>再次扫码</view>
			</view>
			<view  class='btn-kefu' v-if="scanStatus==0||scanStatus==1">
				<view>联系客服</view>
				<button open-type="contact" bindcontact="handleContact" session-from="sessionFrom"style="position: absolute;opacity: 0; width: 100%;height: 54px;"></button>
			</view>
		</view>
		<view class="button-index" @click="handleIndexClick">
			回到首页
		</view>
		<u-popup :show="ifshowBind" mode="center">
			<view class="bind-content">
				<image src="../../static/employee/Group150612.png"></image>
				<view class="bind-call">是否绑定</view>
				<view class="bind-tit"></view>
				<view class="bind-operation">
					<button class="cancle-btn" @click="handleCancel">取消</button>
					<button class="btn" @click="handleBindConfirm">
						立即绑定
					</button>
				</view>
			</view>
		</u-popup>
	</view>
</template>
<script>
	import {
		scanCode,
		scanBind
	} from '@/api/scan';
	import { TIPS_OPTIONS } from "@/common/util/constants"
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		onLoad(options) {
			let titleInfo = uni.getMenuButtonBoundingClientRect();
			this.titleTop = titleInfo.top;
			this.titleHeight = titleInfo.height;
			this.fontTop = this.titleTop-this.titleHeight/2+5
			this.scanStatus = options.status
			this.bindCode = options.code.replace('=', '_')
		},
		onShow(){
			switch (Number(this.scanStatus)) {
				case 0:
					this.title = "扫码错误";
					break; 
				case 1:
					this.title = "扫码错误";
					break;
				case 2:
					this.title = "货柜绑定";
					break;
				case 3:
					this.title = "货柜无商品数据";
					break;
				case 4:
					this.title = "货柜不在线";
					break;
				case 5:
					this.title = "货柜不存在";
					break;
			}
		},
		data() {
			return {
				ifshowBind: false,
				scanCode: '',
				bindCode: '',
				titleHeight: 0,
				titleTop: 0,
				fontTop:0,
				title: '扫码结果',
				scanStatus: '0', //0--没权限，1--二维码不正确，2--二维码没绑定货柜，3--货柜没有商品内容
				current: new Date(),
			}
		},
		methods: {
			handleBack() {
				uni.navigateBack({
					delta: 1
				})
			},
			handleCancel() {
				this.ifshowBind = false
			},
			bindCabinet() {
				this.ifshowBind = true
			},
			handleBindConfirm() {
				let qrcode = this.bindCode
				scanBind(qrcode).then(res => {
					uni.showToast({
						title: '绑定成功',
						icon: "success",
						mask: true,
						duration: 1000
					});
					this.ifshowBind = false
					this.loadScanCodeData(qrcode)
				}).catch(err => {
					uni.showToast({
						title: err.msg,
						icon: "error",
						mask: true,
						duration: 1000
					});
				})
			},

			handleScanClick() {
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
						this.scanStatus = 1
						this.title = '扫码错误'
					},
					complete() {
						uni.hideLoading()
					}
				});
			},
			loadScanCodeData(code) {
				let position = -1
					let platformNum =''
				if (code.indexOf('?code=') > 0) {
					position = code.indexOf('=')+1
					 platformNum =code.slice(position).replace(/\s*/g, '')
				}else if(code.indexOf(';') > 0){
					position = code.indexOf(';')
					platformNum = code.slice(0, position).replace(/\s*/g, '')
				}else{
					position = code.indexOf(' ')
					platformNum = code.slice(position).replace(/\s*/g, '')
				}
				scanCode(platformNum).then(res => {
					let ContainerCells = res.data
					if (ContainerCells.cells.length > 0) {
						uni.navigateTo({
							url: `/pageSub/container-info/container-info?isScan=y&qrCode=${platformNum}`
						});
					} else {
						this.scanStatus = 3
						this.title = '货柜无商品数据'
					}

				}).catch(err => {
					if (err && err.code == '403') {
						this.scanStatus = 0
						this.title = '扫码错误'
					} else if (err && err.code == '402') {
						// 货柜未绑定
						uni.navigateTo({
							url: `/pageSub/containerBindInput/containerBindInput?code=${platformNum}`
						});
						// this.scanStatus = 2
						// this.title = '货柜绑定'
						// this.bindCode = platformNum
					} else if (err && err.code == '500') {
						if (err.msg === '设备不在线') {
							uni.showToast({
								title: err.msg,
								icon: 'none',
								mask: true,
								duration: 1500
							});
							return
						}
						this.scanStatus = 1
					}
				})
			},
			handleIndexClick() {
				uni.switchTab({
					url: '/pages/statitic/index'
				})
			},
		},
		filters: {
			textLineFirst_text(value) {
				switch (Number(value)) {
					case 0:
						return '您没有权限打开此货柜';
					case 1:
						return '请使用正确的二维码数据';
					case 2:
						return '是否绑定货柜';
					case 3:
						return '当前货柜无商品内容，请联系管理员配置';
					default:
						return '-'
				}
			},
		},
	}
</script>

<style lang="scss">
	.page {
		width: 100vw;
		height: 100vh;
		font-family: PingFangSC;
		background-color: #fff !important;
	.btn-kefu {
				display: flex;
				flex-direction: row;
				align-items: center;
				width: calc(100% - 40rpx);
				height: 96rpx;
				background: #ffebdd;
				border-radius: 96rpx;
				justify-content: center;
				font-size: 32rpx;
				font-family: PingFang SC;
				font-weight: 400;
				color: #FF6A00;
				line-height: 32rpx;
				margin-top: 20px;
			}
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

			.top-left {
					position: absolute;
					left: 30rpx;
					width:80rpx;
					height: 30rpx;
				
					image {
						width: 18rpx;
						height: 30rpx;
					}
				}
		}

		.img-box {
			padding-top: 150rpx;
			width: 100vw;
			justify-content: center;
			display: flex;
			align-items: center;

			image {
				width: 500rpx;
				height: auto;
				display: block;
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

		.text-2 {
			color: #999999;
			font-size: 22rpx;
			font-weight: 400;
			justify-content: center;
			padding-top: 30rpx;
			align-items: center;
			width: 100vw;
			display: flex;
		}

		.button-box {
			width: 100vw;
			display: flex;
			align-items: center;
			justify-content: center;
			flex-direction: column;
			padding-top: 120rpx;

			.btn-orange {
				display: flex;
				flex-direction: row;
				align-items: center;
				width: calc(100% - 40rpx);
				height: 96rpx;
				background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
				border-radius: 96rpx;
				justify-content: center;
				font-size: 32rpx;
				font-family: PingFang SC;
				font-weight: 400;
				color: #FFFFFF;
				line-height: 32rpx;
			}
		}

		.button-index {
			width: 100vw;
			display: flex;
			align-items: center;
			justify-content: center;
			color: #666666;
			font-size: 32rpx;
			padding-top: 60rpx;
		}

		::v-deep .u-popup {
			.u-popup__content {
				border-radius: 10rpx 10rpx 10rpx 10rpx;
				// top: -55px;

				.u-safe-bottom {
					margin-bottom: -40px;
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
			height: 160px;

			image {
				width: 118px;
				height: 118px;
				position: absolute;
				top: -66px;
			}

			.bind-call {
				font-family: PingFangSC;
				font-weight: 600;
				font-size: 20px;
				line-height: 18px;
				margin-top: 100px;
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