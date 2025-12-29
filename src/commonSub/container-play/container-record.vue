<template>
	<view class="page-content">
		<view class="item-list">
			<view class="table-row" v-for="(item, rowIndex) in rList" :key="rowIndex"
				@click="toRecord(item.type)">
				<view class="top">
					<view class="left">
						<image :src="`../../static/desk/record${rowIndex + 1}.svg`" mode="widthFix"></image>
						<view class="txt">
							<view class="name">
								{{ item.name }}
							</view>
							<view class="phone">
								近30天
							</view>
						</view>
					</view>
					<view class="right">
						<u-icon slot="right" name="arrow-right" color="#333" size="20"></u-icon>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		productTepList,
	} from '@/api/commonApi.js'

	export default {
		data() {
			return {
				containerId: '',
				rList: [
					{ name: '售卖记录', type: 'sm' },
					{ name: '补货记录', type: 'bh' },
					{ name: '取货记录', type: 'qh' },
				],
				totalSize: 0,
			};
		},
		onShow() {
		},
		onLoad(options) {
			if (options.containerId) {
				this.containerId = options.containerId
			}
		},
		methods: {
			toRecord(type) {
				const containerId = this.containerId
				uni.navigateTo({
					url: `commonSub/container-play/record-list?containerId=${containerId}&recordTy=${type}`
				})
			},
		}
	}
</script>

<style lang="scss" scoped>
	.page-content {
		height: calc(100vh - 40rpx);
		background-color: #fafafa;
		padding: 20rpx 0;
		font-size: 28rpx;
		color: #222;
		font-family: PingFangSC;


		::v-deep .u-album__row__wrapper__text {
			opacity: 0;
		}

		::v-deep .u-icon__icon {
			font-size: 32rpx !important;
		}


		.table-row {
			margin-bottom: 30rpx;
			background-color: #fff;
			border-radius: 12rpx;
			padding: 30rpx;

			.top {
				display: flex;
				align-items: center;
				justify-content: space-between;

				.left {
					display: flex;
					align-items: center;
					image {
						width: 70rpx;
						margin-right: 20rpx;
					}
					.name {
						color: #333;
						margin-bottom: 8rpx;
					}

					.phone {
						font-size: 24rpx;
						color: #999;
					}
				}
				.right {
				}
			}
		}

	}

	.item-list {
		padding: 0 20rpx;
		padding-bottom: 140rpx;
		background-color: #fafafa;
	}
</style>