<template>
	<view class="page">
		<view class="pay-center">
			<image class="ok" src="../../static/img/ok.svg" mode="widthFix"></image>
			<view class="txt">
				提现成功
			</view>
			<view class="mini-txt">
				提现金额已通过微信转至您的微信零钱，请查收
			</view>
			<view class="btn">
				<view class="btn-orange" @click="back">返回</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				popCoupon: [{}],
				orderId: '',
			};
		},
		onLoad(options) {},
		methods: {
			back() {
				uni.navigateBack()
			},
		},
	}
</script>

<style lang="scss" scoped>
	.page {
		background: linear-gradient(180deg, #FFE8D7 0%, #FFFFFF 50%);
		padding-top: 16vh;
		letter-spacing: 2rpx;
		.pay-center {
			position: relative;
			z-index: 1;
			display: flex;
			flex-direction: column;
			justify-content: center;
			text-align: center;
			margin: 0 40rpx;
			background-color: rgba(255, 255, 255, 0.8);
			padding-top: 100rpx;

			.ok {
				position: absolute;
				width: 120rpx;
				left: 50%;
				margin-left: -50rpx;
				top: -50rpx;
			}

			>view {
				margin-bottom: 40rpx;
			}

			.txt {
				font-size: 46rpx;
			}
			.mini-txt {
				font-size: 26rpx;
				color: #999;
			}


			.btn {
				margin-top: 40vh;
				display: flex;
				height: 100rpx;
				justify-content: center;
				align-items: center;
				.btn-orange {
					width: 100%;
					height: 96rpx;
					background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
					border-radius: 96rpx;
					font-size: 32rpx;
					color: #FFFFFF;
					line-height: 96rpx;
				}
			}
		}
	}
</style>