<template>
	<!-- @click="collapseHand" -->
	<view class="content-card" @click="collapseHand">
		<view class="card-header">
			<view class="l">
				<u-icon name="clock" color="#333"></u-icon>
				<text style="padding: 0 5rpx;"></text>
				取货时间: {{ item.startTime }}
			</view>
		</view>

		<view class="card-main">
			<view class="card-main-item">
				<view class="card-main-item-left products">{{ item.userName || '-' }}</view>
				<view style="font-size: 24rpx;">第 {{ num }} 次</view>
				<!-- <view class="orange">{{ item.actualAmount }}</view> -->
			</view>
			<view class="card-main-item">
				<view class="card-main-item-left gray">{{ item.userTel || '-' }}</view>
				<view class="orange">
					数量: {{ item.takeNums || 0 }}
					<view style="width: 10rpx;"></view>
					<u-icon :name="collapse ? 'arrow-up' : 'arrow-down'" color="#999" size="28"></u-icon>
				</view>
				
			</view>
		</view>
		<view class='launched-box' v-if="collapse">
			<view class='launched' v-for="(e, i) in voList" :key="i">
				<view class='launched-item'>通道{{e.ordinal}}：{{e.productName}}
					<view class='count'>{{e.takeNums}}</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		getTakeDeliveryInfo
	} from '@/api/commonApi.js';
	
	export default {
		props: ['item', 'num'],
		data() {
			return {
				collapse: false,
				voList: [],
			};
		},
		onLoad() {
		},
		methods: {
			onClickItem() {
				this.$emit('itemHand')
			},
			collapseHand() {
				this.collapse = !this.collapse
				if (this.voList.length == 0 && this.collapse) {
					getTakeDeliveryInfo({ takeId: this.item.takeId }).then((res) => {
						this.voList = res.data
					})
				}
				
			}
		}
	}
</script>

<style lang="scss" scoped>
	.gray {
		color: #999999;
	}
	
	.orange {
		font-size: 16px;
		display: flex;
		align-items: center;
	}
	.content-card {
		padding: 24rpx;
		border-radius: 12rpx;
		background: #ffffff;
		overflow: hidden;
		margin-bottom: 24rpx;
		border: 1rpx solid #f8f8f8;
		
		.launched-box {
			width: 100%;
			height: auto;
			background-color: #fff;
			border-radius: 6rpx;
			padding: 20rpx;
			margin-left: -20rpx;
		
			.launched {
				margin: 0px;
				background: url('../../../static/img/launched-bg.png') no-repeat;
				background-size: 100% 100%;
				background-size: cover;
				display: flex;
				flex-wrap: wrap;
				padding: 20rpx;
		
				.launched-item {
					padding: 6rpx 0rpx;
					color: #333333;
					font-size: 24rpx;
					font-weight: 400;
					align-items: center;
					display: flex;
					min-width: calc(50% - 10rpx);
		
					.count {
						font-size: 36rpx;
						margin-left: 10rpx;
					}
				}
			}
		
		}

		.card-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding-bottom: 20rpx;
			border-radius: 12rpx;
			border-bottom: 1rpx solid #f8f8f8;
			.l {
				display: flex;
				align-items: center;
			}

			image {
				width: 36rpx;
				margin-right: 4rpx;
				margin-top: -12rpx;
				vertical-align: middle;
			}
		}

		.card-main {
			.card-main-item {
				font-size: 14px;
				display: flex;
				justify-content: space-between;
				margin-top: 20rpx;

				.container {}

				.card-main-item-left {
					display: flex;
					align-items: center;

					image {
						margin-right: 10rpx;
						width: 26rpx;
					}
				}

				.products {
					max-width: 70vw;
					overflow: hidden;
					white-space: nowrap;
					text-overflow: ellipsis;
				}

			}
		}
	}
</style>