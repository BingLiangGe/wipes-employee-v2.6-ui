<template>
	<view class="">
		<view v-if="current == 1" class="detail-card-item" v-for="item in list" :key="item.id">
			<view class="item-card">
				<view class="item-left">
					<view class="item-left-left">
						<image src="../../static/img/zhifubao.png" v-if="item.channel == 2" mode="widthFix">
						</image>
						<image src="../../static/img/weixin.png" mode="widthFix" v-else></image>
					</view>
					<view class="item-left-right">
						<view class="left-top">
							<view class="left-top-fir">提现金额：￥{{item.amount||''}}</view>
						</view>
						<view class="left-bottom">申请时间：{{item.applyTime||''}}</view>
						<!-- <view class="left-bottom">{{item.auditTime||''}} </view> -->
					</view>
				</view>
				<view :class="['item-right',{'statusRed':item.applyStatus<3}]" v-if="item.applyStatus<3">
					<view>{{item.applyStatus | filterCashStatus}}</view>
				</view>
				<view :class="['item-right',{'statusBlue':item.applyStatus==4}]" v-else>
					<view>{{item.applyStatus | filterCashStatus}}</view>
				</view>
			</view>
		</view>
		<view v-if="current == 0" class="detail-card-item" v-for="item in list" :key="item.id">
			<view class="item-card">
				<view class="item-left">
					<view class="item-left-left">
						<view :class="['circle', {'sy': item.payType == 1}, {'tx': item.tradeType == 13}]">
							<text>{{ item.tradeModeDesc }}</text>
						</view>
					</view>
					<view class="item-left-right">
						<view class="left-top">
							<view>{{ item.payTypeDesc }}</view>
							
						</view>
						<view class="left-bottom">{{ item.apiTime || '-'}}</view>
						<!-- <view class="left-bottom">{{item.auditTime||''}} </view> -->
					</view>
				</view>
				<view :class="['item-right']">
					<view :class="['left-top-fir', {'sy': item.payType == 1}, {'tx': item.tradeType == 13}]">
						{{item.tradeAmount || 0}}</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		props: ['current', 'list'],
		data() {
			return {};
		},
		filters: {
			filterCashStatus(value) {
				let statusStr = ''
				switch (Number(value)) {
					case 1:
						statusStr = '待审核'
						break;
					case 2:
						statusStr = '待转账'
						break;
					case 3:
						statusStr = '已驳回'
						break;
					case 4:
						statusStr = '提现成功'
						break;
					case 5:
						statusStr = '提现失败'
						break;
					case 6:
						statusStr = '已关闭'
						break;
				}
				return statusStr;
			}
		},
		methods: {
			onClickItem() {
				this.$emit('itemHand')
			},
			collapseHand() {
				this.collapse = !this.collapse
				if (this.voList.length == 0 && this.collapse) {
					getMaintainInfo(this.item.maintainCode).then((res) => {
						this.voList = res.data
					})
				}

			}
		}
	}
</script>

<style lang="scss" scoped>
	.detail-card-item {
		margin-top: 20rpx;

		.time-box {
			font-family: PingFangSC;
			font-size: 26rpx;
			font-weight: 400;
			line-height: 28rpx;
			letter-spacing: -0.1px;
			color: #666666;
			margin: 20rpx 0rpx 24rpx -24rpx;
		}

		.item-card {
			display: flex;
			align-items: center;
			flex-direction: row;
			justify-content: space-between;
			background-color: #ffffff;
			border-radius: 12rpx;
			height: 100rpx;
			padding: 20rpx 40rpx;

			.left-bottom {
				font-size: 24rpx;
				font-weight: 400;
				color: #bababa;
				// margin-top: 4rpx;
			}

			.item-left {
				display: flex;
				align-items: center;

				.item-left-left {
					margin-right: 20rpx;

					.circle {
						width: 100rpx;
						height: 100rpx;
						border-radius: 50%;
						display: flex;
						justify-content: center;
						align-items: center;
						text-align: center;
						color: #999;
						background-color: #f5f5f5;
						font-size: 24rpx;

						text {
							padding: 0 20rpx;
						}
					}

					.sy {
						// color: #FF6A00;
						background-color: #FFF4EB;
					}

					.tx {
						// color: #0075FF;
						background-color: #E3F0FF;
					}

					image {
						width: 50rpx;
						display: block;
					}
				}

				.item-left-right {
					display: flex;
					flex-direction: column;
					font-size: 28rpx;

					.left-top {
						height: 36rpx;
						line-height: 36rpx;
						display: flex;

						.left-top-fir {
							color: #333333;
							max-width: 220px;
							overflow: hidden;
							white-space: nowrap;
							text-overflow: ellipsis;
						}

						.sy {
							color: #FF6A00;
						}

						.tx {
							color: #0075FF;
						}
					}
				}
			}

			.item-right {
				display: flex;
				align-items: flex-end;
				font-size: 26rpx;
				font-family: PingFangSC;
				font-weight: 400;
				color: #333;
				.sy {
					color: #FF6A00;
				}
				
				.tx {
					color: #0075FF;
				}
			}
		}
	}
</style>