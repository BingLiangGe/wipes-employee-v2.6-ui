<template>
	<view class="my-page-container">
		<view class="header-box" style="background-color: #ffffff;">
			<view :style="{
				'padding-top': titleTop + 'px', 'height': titleHeight + 10 + 'px', 'line-height': titleHeight + 'px', 'display': 'flex',
				'align-items': 'center'
			}">
			</view>
			<view class="top-left" @click="handleBack"
				:style="{ 'padding-top': fontTop + 'px', 'line-height': titleHeight + 'px' }">
				<image src="../../static/employee/back.png"></image>
			</view>
			<view class="title-container"
				:style="{ 'padding-top': fontTop + 'px', 'height': titleHeight + 'px', 'line-height': titleHeight + 'px' }">
				消息详情
			</view>
		</view>
		<view class="top-img-box">
			<image
				src="https://hge-test.lcllq.com/profile/upload/2025/05/23/Group 1724_20250523163023A013.png">
			</image>
		</view>
		<view :class="['top-bg-box', { 'pay': noticeData.noticeType == 1 }]">
			<view class="left">
				<view class="line">{{ noticeData.noticeTitle || '-' }}</view>
				<view  v-if="noticeData.containerId" style="margin-top: 12rpx;color: #f1f1f1;display: flex;" @click="onCopy(noticeData.chipImei)">
					IMEI：{{ noticeData.chipImei || '-' }}
					<image src="../../static/img/copy-fff.svg" mode="widthFix" style="width: 28rpx;padding-left: 10rpx;" />
				</view>
				<view class='right'>
					<view class="img-box">
						<image src="../../static/employee/globe-alt1.png"></image>
					</view>
					<view>网点：{{ noticeData.siteName || '-' }}</view>
				</view>
				<view class='right'>
					<view class="img-box" style="margin-top: 2rpx;">
						<image src='../../static/employee/whi-point-icon.png'></image>
					</view>
					<text>点位：{{ noticeData.locationName || '-' }}</text>
				</view>
			</view>
		</view>

		<view :class="['card-box', { 'pay': noticeData.noticeType == 1 }]">
			<view class="top">
				<view :class="['left', { 'pay': noticeData.noticeType == 1 }]">
					<view>货柜</view>
				</view>
				<view class="right">
					<view style="font-weight: 600;font-size: 32rpx;"> {{ noticeData.containerName || noticeData.noticeType || '-' }} </view>
					<view style="margin-top: 10rpx;color: #999;">{{ noticeData.createTIme || '-' }}</view>
				</view>
			</view>
			<view class="bottom">
				{{ noticeData.noticeContent || '-' }}
			</view>
		</view>
		<view  v-if="noticeData.containerId" class="title-box-detail"><text></text> 详情概览</view>
		<view  v-if="noticeData.containerId" class='product-item' v-for="(item, index) in containerBoxCells" :key="index">
			<view class='line'>
				<view class='left'>商品图片</view>
				<view class='right'>
					<image :src="item.viewImg[0]"></image>
				</view>
			</view>
			<view class='line'>
				<view class='left'>商品名称</view>
				<view class='right'>
					{{ item.productName || '-' }}
				</view>
			</view>
			<view class='line'>
				<view class='left'>售价</view>
				<view class='right'>
					<text style="text-decoration:line-through; margin-left:6rpx;color: #999;">￥{{ item.price || '-'
						}}</text>
					<text>￥ {{ item.discountPrice }}</text>
				</view>
			</view>
			<view class='line'>
				<view class='left'>商品数量</view>
				<view class='right'>
					{{ item.productQuantity || 0 }}/{{ item.ceilingQuantity || 0 }}
				</view>
			</view>
			<view class='line' style="border-bottom: none;">
				<view class='left'>可补商品数量</view>
				<view class='right'>
					{{ (item.ceilingQuantity * 1 - item.productQuantity * 1) || 0 }}
				</view>
			</view>
		</view>
	</view>
	</view>
</template>

<script>
	import {
		mapGetters
	} from 'vuex'

	import configService from '@/common/service/config.service.js';
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				titleHeight: 0,
				titleTop: 0,
				fontTop: 0,
				ifSold: false,
				noticeData: {},
				containerBoxCells: [],
			}
		},
		computed: {
			...mapGetters('user', ["userInfo"])
		},
		onShow() {},
		onLoad(options) {
			let titleInfo = uni.getMenuButtonBoundingClientRect();
			this.titleTop = titleInfo.top;
			this.titleHeight = titleInfo.height;
			this.fontTop = this.titleTop - this.titleHeight / 2 + 5
			if (options) {
				this.$http.get(
					`/gateway/notice/getInfo/${options.noticeId}`
				).then(res => {
					this.noticeData = res.data
					this.containerBoxCells = res.data?.cellList || []
					this.containerBoxCells.forEach(item => {
						var albumPics = []
						if (item.albumPics) {
							albumPics = item.albumPics.split(",")
						}
						const vImgs = []
						albumPics.forEach(el => {
							vImgs.push(configService.apiUrl + '/prod-api' + el)
						})
						item.viewImg = vImgs
					})
				})
			}
		},
		methods: {
			handleBack() {
				uni.navigateBack({
					delta: 1
				})
			},
			onCopy(value) {
				uni.setClipboardData({
					data: value,
					success: () => {
						uni.showToast({
							title: '复制成功',
							icon: 'none'
						});
					}
				});
			},
		}
	}
</script>

<style lang="scss" scoped>
	.my-page-container {
		height: 100vh;
		background-color: #fff;
	}

	image {
		width: 100%;
		height: 100%;
		display: block;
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
			color: #333333;
			font-family: PingFangSC;
			font-size: 36rpx;
			margin-left: 24rpx;
			font-size: 600;
		}

		.top-left {
			position: absolute;
			left: 0rpx;
			padding-left: 30rpx;
			padding-right: 30rpx;

			image {
				width: 18rpx;
				height: 30rpx;
			}
		}
	}

	.top-img-box {
		width: 100vw;
		height: 300rpx;
	}

	.top-bg-box.pay {
		background-color: rgba(255, 126, 34, 0.68);
	}

	.top-bg-box {
		margin-top: -300rpx;
		width: calc(100vw - 80rpx);
		font-size: 26rpx;
		position: absolute;
		color: #ffffff;
		margin-left: 0rpx;
		display: flex;
		justify-content: space-between;
		padding: 40rpx;

		.left {
			margin-top: 8rpx;

			.line {
				font-size: 36rpx;
				font-weight: 500;
			}
		}
		
		.right {
			display: flex;
			align-items: center;
			margin-top: 14rpx;
		
			.img-box {
				width: 32rpx;
				height: 32rpx;
				margin: 4rpx 10rpx 0rpx 0rpx;
		
				image {
					width: 32rpx;
					height: 32rpx;
					display: block;
				}
			}
		}

	}

	.card-box.pay {
		background-color: #FFF8F3;
	}

	.card-box {
		width: calc(100vw - 40rpx);
		border-radius: 12rpx;
		margin-left: 20rpx;
		margin-top: -40rpx;
		position: absolute;
		overflow: hidden;

		.top {
			padding: 30rpx;
			border-bottom: solid 1px #ffffff;
			display: flex;
			align-items: center;
			background: linear-gradient(to bottom, #C7E1FF 0%, #fff 100%);

			.left.pay {
				background-color: #FFEDE1;
				color: #FF6A00;
			}

			.left {
				height: 116rpx;
				width: 116rpx;
				border-radius: 58rpx;
				background-color: #EDF5FF;
				color: #0075FF;
				font-size: 40rpx;
				border: solid 1px #ffffff;
				display: flex;
				align-items: center;
				justify-content: center;
			}

			.right {
				margin-left: 20rpx;
				font-family: PingFangSC;
				font-size: 26rpx;
				font-weight: 400;
				color: #666666;
			}
		}

		.bottom {
			font-size: 26rpx;
			color: #666666;
			padding-top: 20rpx;
			overflow: auto;
			display: -webkit-box;
			padding-left: 20rpx;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 3;
			text-overflow: ellipsis;
			padding: 30rpx;
			
			background: #f6faff;
		}
	}

	.title-box-detail {
		font-size: 34rpx;
		color: #333333;
		position: absolute;
		top: 780rpx;
		left: 40rpx;
		text {
			display: inline-block;
			height: 34rpx;
			width: 4rpx;
			background-color: #0075FF;
			margin-right: 20rpx;
			vertical-align: middle;
		}
	}

	.product-image-box-text {
		height: 114rpx;
		width: 106rpx;
		margin-top: 60rpx;
		margin-left: 20rpx;

		image {
			width: 100%;
			height: 100%;
			display: block;
		}
	}

	.product-price-box-text {
		color: #ffffff;
		font-family: PingFangSC;
		font-size: 22rpx;
		font-weight: 400;
		width: 80rpx;
		height: 26rpx;
		position: absolute;
		top: 200rpx;
		left: 30rpx;
	}

	.sold-box-text {
		width: 274rpx;
		height: 240rpx;
		margin-left: -60rpx;
		margin-top: -176rpx;
		z-index: 0;

		image {
			width: 100%;
			height: 100%;
			display: block;
		}
	}

	.product-item {
		margin: 40rpx;
		margin-top: 210px;
		border: 1px solid #F8F8F8;
		
		.line {
			height: 72rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 20rpx;
			border-bottom: 1px solid #F8F8F8;

			.left {
				font-size: 26rpx;
				font-weight: 400;
				color: #999999;
			}

			.right {
				font-size: 26rpx;
				font-weight: 400;
				color: #333;
				width: 63vw;
				display: flex;
				flex-direction: row-reverse;

				image {
					width: 102rpx;
					height: 102rpx;
					border-radius: 6rpx;
				}
			}
		}
	}
</style>