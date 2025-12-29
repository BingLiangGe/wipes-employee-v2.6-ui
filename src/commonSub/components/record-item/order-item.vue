<template>
	<view class="content-card" @click="onClickItem">
		<view class="card-header" @click.stop="onCopy(item.orderCode)">
			<view class="l">
				订单号: {{ item.orderCode }}
				<image src="../../../static/img/document-duplicate.svg" mode="widthFix" />
			</view>

			<view class="gray" :class="{
					gray: item.orderStatus != 2,
					scs: item.orderStatus == 2,
				}">
				{{ onChangeStatus(item.orderStatus) }}
			</view>
		</view>

		<view class="card-main">
			
			<view class="card-main-item center">
				<view class="l imgBox">
					<u-image :src="item.albumPics[0]" width="60px" height="60px" />
					<view class="p-info">
						<view class="card-main-item-left products">{{ item.products }}</view>
						<view class="card-main-item-left gray" style="margin-top: 10rpx;">{{ item.createTime || '--' }}</view>
					</view>
				</view>
				
				<view class="r">
					<view class="gray"> x {{ item.productNums }}</view>
					<view class="orange">￥{{ item.actualAmount }}</view>
				</view>
				
			</view>
			<view class="card-main-item">
				<view class="card-main-item-left">
					<image src="../../../static/desk/desk-wd.svg" mode="widthFix"></image>
					<!-- {{ loginRole == 'agent' ? item.siteName : item.locationName }} -->
					<view class="t">{{ item.siteName }}</view>
				</view>
			
				<view class="card-main-item-left container">
					<image src="../../../static/desk/desk-dw.svg" mode="widthFix"></image>
					<view class="t">{{ item.locationName }}</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		props: ['item', 'statusData'],
		data() {
			return {
			};
		},
		onLoad() {
		},
		methods: {
			onClickItem() {
				this.$emit('itemHand')
			},
			onChangeStatus(type) {
				const result = this.statusData.find((item) => item.id === type + '');
				return result ? result.label : '';
			},
			onCopy(value) {
				this.isCopy = true;
				if (!value) {
					uni.showToast({
						title: '无效的订单号',
						icon: 'none'
					});
					return;
				}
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
	.gray {
		color: #999;
	}
	
	.orange {
		font-size: 16px;
		color: #ff6a00;
	}
	.content-card {
		padding: 24rpx;
		border-radius: 12rpx;
		background: #ffffff;
		overflow: hidden;
		margin-bottom: 24rpx;
		border: 1rpx solid #f8f8f8;

		.card-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding-bottom: 20rpx;
			border-radius: 12rpx;
			border-bottom: 1rpx solid #f3f3f3;

			.scs {
				color: #ff6a00;
			}

			image {
				width: 30rpx;
				margin-right: 4rpx;
				margin-top: -12rpx;
				vertical-align: middle;
			}
		}

		.card-main {
			.card-main-item.center {
				border-bottom: 1rpx solid #f3f3f3;
				padding-bottom: 20rpx;
			}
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
					.t {
						max-width: 38vw;
						overflow: hidden;
						white-space: nowrap;
						text-overflow: ellipsis;
					}
				}

				.products {
					max-width: 70vw;
					overflow: hidden;
					white-space: nowrap;
					text-overflow: ellipsis;
				}

			}
			.imgBox {
				display: flex;
				justify-content: flex-start;
				.p-info {
					margin-left: 20rpx;
					line-height: 40rpx;
				}
			}
			.r {
				display: flex;
				.orange {
					margin-left: 20rpx;
				}
			}
		}
	}
</style>