<template>
	<view class="msg-item flex" :class="{ 'three': msgItem.noticeType == 8 }" @click="handleDetailClick">
		<!-- <view class="top">
			<view style="width: 36rpx;height: 36rpx;margin-right: 10rpx;margin-top: 4rpx;">
				<image style="width: 100%;height: 100%;display: block;"
					src="../../../static/employee/calendar-days.png"></image>
			</view>
			<view>{{ msgItem.createTime||'-'}}</view>
			<view v-if="msgItem.redDot" class="read-point"></view>
		</view> -->
		<view class="center">
			<view v-if="msgItem.noticeType != 8" :class="['left-bg', 'circle' + msgItem.noticeType]">
				<view class="font-box">
					{{ msgItem.noticeType | filterTypeTxt }}</view>
			</view>
			<view class="msg-content flex1">
				<view class="line1">
					<view class="left">{{ msgItem.noticeTitle||'-' }}</view>
				</view>
				<view class="line2" v-if="msgItem.noticeType == 0 || msgItem.noticeType == 1">
					IMEI：{{ msgItem.content.chipImei||'-' }}</view>
				<view class="line2">{{ msgItem.noticeContent||'-' }}</view>
				<view class="line2">{{ msgItem.createTime||'-'}}</view>
			</view>
		</view>
		<view class="bottom" v-if="msgItem.noticeType == 0 || msgItem.noticeType == 1">
			<view class="left">
				<view class="img-box" style="margin-top: 2rpx;">
					<image src='../../../static/employee/def-point-icon.png'></image>
				</view>
				<text>点位：{{ msgItem.content.locationName||'-' }}</text>
			</view>
			<view class="right">
				<view class="img-box">
					<image src="../../../static/employee/squares-plus.png"></image>
				</view>
				<view>{{msgItem.noticeType == 1 ? '售卖商品：' : '可补商品:'}}<text
						:style="{'color': (msgItem.noticeType == 1 ? '#FF6A00' : '')}">{{ msgItem.content.alterCellNums||'0' }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		MESSAGE_TYPE
	} from '@/api/index'
	export default {
		props: {
			msgItem: {
				type: Object,
				default: () => ({})
			}
		},
		data() {
			return {
				MESSAGE_TYPE: MESSAGE_TYPE
			};
		},
		filters: {
			filterTypeTxt(val) {
				switch (val){
					case 0:
						return '补货提醒'
						break;
					case 1:
						return '售卖提醒'
						break;
					case 4:
						return '设备异常'
						break;
					case 5:
						return '无货提醒'
						break;
					case 6:
						return '缺货提醒'
						break;
					case 7:
						return '低电提醒'
						break;
					default:
						break;
				}
			},
		},
		methods: {
			handleDetailClick() {
				this.$emit('itemRead')
				uni.navigateTo({
					url: "/pages/index/msg-detail?noticeId=" + this.msgItem.noticeId
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
	.msg-item.three {
		background: linear-gradient(to top, #FFF1EE 0%, #FFF9F2 100%);
	}
	.msg-item {
		padding: 20rpx 24rpx 20rpx 24rpx;
		flex-direction: column;
		width: calc(100vw - 104rpx);
		margin-left: 30rpx;
		background-color: #ffffff;
		border-radius: 12rpx;
		margin-bottom: 30rpx;

		.top {
			padding: 0rpx 0rpx 20rpx 0rpx;
			display: flex;
			align-items: center;
			border-bottom: 1px dotted #EEEEEE;

			.read-point {
				width: 14rpx;
				height: 14rpx;
				border-radius: 50%;
				background-color: #FF4C34;
				margin-left: 20rpx;
			}
		}

		.center {
			padding: 20rpx 0rpx 10rpx 0;
			display: flex;
			align-items: center;

			.left-bg {
				width: 116rpx;
				height: 116rpx;
				border-radius: 58rpx;
				display: flex;
				align-items: center;
				justify-content: center;

				.font-box {
					font-size: 24rpx;
					width: 50%;
					text-align: center;
				}
			}
			.circle0 {
				background-color: #E9F3FF;
				.font-box {
					color: #0075FF;
				}
			}
			.circle1 {
				background-color: #FFF2E9;
				.font-box {
					color: #FF6A00;
				}
			}
			.circle4, .circle7 {
				background-color: #fff2e9;
				.font-box {
					color: #FF6A00;
				}
			}
			.circle5 {
				background-color: #E4E4E4;
				.font-box {
					color: #000;
				}
			}
			.circle6 {
				background-color: #E4E4E4;
				.font-box {
					color: #000;
				}
			}
		}

		.bottom {
			padding-top: 20rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			font-family: PingFangSC;
			font-size: 26rpx;
			font-weight: 400;
			color: #333333;
			border-top: 1px dotted #EEEEEE;

			.left {
				font-size: 26rpx;
				display: flex;
				max-width: 400rpx;
				overflow: hidden;
				white-space: nowrap;
				text-overflow: ellipsis;
			}

			.right {
				display: flex;
			}

			.img-box {
				width: 32rpx;
				height: 32rpx;
				margin-top: 4rpx;
				margin-right: 6rpx;

				image {
					width: 100%;
					height: 100%;
					display: block;
				}
			}
		}

		.msg-content {
			padding-left: 24rpx;
			font-family: PingFangSC;

			.line1 {
				display: flex;
				align-items: center;
				justify-content: space-between;

				.left {
					font-size: 32rpx;
					color: #333333;
				}

				.right {
					font-size: 20rpx;
					font-weight: 400;
					color: #999999;
				}
			}

			.line2 {
				font-size: 24rpx;
				font-weight: 400;
				color: #999999;
				margin-top: 14rpx;
			}
		}

		.msg-title {
			padding-bottom: 12rpx;

			.title {
				font-size: 32rpx;
				font-weight: 600 !important;
				color: #333;
				padding-right: 20rpx;
				font-family: PingFang SC-Medium, PingFang SC;
			}

			.rest {
				font-size: 22rpx;
				padding: 6rpx 10rpx;
				border-radius: 20rpx;
				border: 1px solid #FF4C34;
				color: #FF4C34;
			}
		}

		.msg {
			padding-right: 10rpx;
			font-size: 24rpx;
			color: #999;
			font-weight: 500;
			font-family: PingFang SC-Medium, PingFang SC;
		}

		.date {
			color: #999;
			font-size: 20rpx;
		}
	}
</style>