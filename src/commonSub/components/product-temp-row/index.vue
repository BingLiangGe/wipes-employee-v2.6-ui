<template>
	<view class="table-row" :key="rowIndex" @click="rowClick">
		<view class="top">
			<view class="head">
				<image :src="item.albumPics" mode="scaleToFill"></image>
			</view>
			<view class="right">
				<view class="name">
					{{ item.productName }}
				</view>
				<view class="phone">
					<image src="../../../static/img/passage.png" mode="widthFix"></image>
					通道 {{ rowIndex + 1 }}
				</view>
				<view class="price">
					售价：￥{{ item.discountPrice }}
					<text v-if="item.price">￥{{ item.price }}</text>
				</view>
				<view class="phone" style="color: #FF6A00;">
					容量上限：{{ item.ceilingQuantity || '-' }}
				</view>
			</view>
		</view>
		<!-- <view class="edit-icon">
			<u-icon slot="right" name="edit-pen-fill" color="#007aff" :size="40"></u-icon>
			更改
		</view> -->
	</view>
</template>

<script>
	export default {
		props: ['item', 'rowIndex'],
		data() {
			return {};
		},
		methods: {
			rowClick() {
				this.$emit('rowClick')
			},
		}
	}
</script>

<style lang="scss" scoped>
	.table-row {
		background-color: #fff;
		border-radius: 12rpx;
		padding: 10rpx 20rpx;
		position: relative;

		.top {
			display: flex;
			align-items: center;
			border-bottom: 2rpx solid #F6F6F6;
			padding-bottom: 20rpx;

			.head {
				width: 130rpx;
				height: 130rpx;
				background-color: #f1f1f1;
				margin-right: 40rpx;

				image {
					width: 100%;
					height: 100%;
				}
			}

			.right {
				.name {
					color: #333;
					margin-bottom: 8rpx;
					display: flex;
					align-items: center;

				}

				.phone,
				.price {
					font-size: 24rpx;
					color: #999;
					display: flex;
					align-items: center;

					image {
						width: 24rpx;
						margin-right: 8rpx;
					}
				}

				.price {
					text {
						text-decoration: line-through;
						margin-left: 8rpx;
					}
				}
			}
		}

		.edit-icon {
			position: absolute;
			right: 40rpx;
			top: 30%;
			display: flex;
			color: #007aff;
			font-size: 24rpx;
		}
	}
</style>