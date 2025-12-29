<template>
	<view class="cash-out">
		<view class="cash-top">
			<image class="icon" src="../../static/employee/cash.png" mode="widthFix"></image>
			<view class="row row1">
				<image src="../../static/employee/wechat.svg" mode="widthFix" />
				<text>提现至微信</text>
			</view>
			<view class="row row2 mini">
				今日可提现 <text>{{ 10 - payoutTimes }}</text> 次
			</view>
			<view class="row row3">
				<text>￥</text>
				<view class="num-box">
					<u-number-box v-model="cashNumber" :integer="false" :min="0" :max="200"
						:decimalLength="2" />
				</view>
			</view>
			<view class="row row4">
				<view class="mini">可提现金额 ¥ {{ allBalance }}</view>
				<view class="btn-orange all">
					<view @click="allTx">全部提现</view>
				</view>
			</view>
		</view>
		<view class="cash-tip">
			<view class="title">
				提现说明
			</view>
			<view class="txt">
				单笔提现额度上限：200.00元
			</view>
			<view class="txt">
				单日提现额度上限：2000.00元
			</view>
		</view>
		<view class="bottom-btn">
			<view class="btn-orange" @click="handleSubmit">
				<view>提现</view>
			</view>
		</view>
		<u-modal :show="show" :content="content" :show-title="false" :showCancelButton="true" @confirm="handleConfirm"
			@cancel="show = false"></u-modal>
	</view>
</template>

<script>
	import {
		addPayout,
		selectBalance,
	} from '@/api/balance'
	import {
		getCurrentBelong
	} from '@/api/commonApi.js'
	
	import {
		http
	} from '@/common/service/service.js'
	import {
		mapGetters
	} from 'vuex'
	import dayjs from 'dayjs';
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				cashNumber: 0,
				allBalance: 0,
				payoutTimes: 0,
				openId: '',
				show: false,
				content: '请确认是否提现',
			}
		},
		onShow() {
			this.getAllCash();
			const _userInfo = uni.getStorageSync('login_user_info')
			this.openId = _userInfo.openid
		},
		onLoad() {},
		computed: {
			...mapGetters('user', ["userInfo"]),
			formattedDate() {
				const date = this.dateTime
				return dayjs(date).format('YYYY年MM月')
			},
		},
		methods: {
			allTx() {
				this.cashNumber = this.allBalance
			},
			getAllCash() {
				getCurrentBelong().then(res => {
					const { remainAmount } = res.data.balance
					this.payoutTimes = res.data.payoutTimes
					if (typeof(remainAmount) == 'number') {
						this.allBalance = remainAmount
					} else {
						this.allBalance = 0
					}
				})
			},
			handleSubmit(e) {
				if (10 - this.payoutTimes == 0) {
					return this.$tip.error('今日提现次数不足');
				}
				if (!this.cashNumber) {
					return this.$tip.error('请输入提现金额');
				} else {
					if (this.cashNumber > this.allBalance) {
						return this.$tip.error('可提现金额不足');
					}
				}
				if (this.allBalance * 1 >= 0.1) {
					if (this.cashNumber >= 0.1) {
						this.show = true
					} else {
						this.show = false
						this.$tip.error('最低提现金额为0.1元');
					}
					this.content = `请确认是否提现 ${this.cashNumber} 元？`;
				} else {
					this.$tip.error('最低提现金额为 0.1 元');
				}
			},
			handleConfirm() {
				this.show = false;
				if (!this.openId) {
					return this.$tip.error('签名异常，提现失败');
				}
				const params = {
					payeeSign: this.openId,
					transferAmount: this.cashNumber
				}
				const _this = this
				uni.showLoading({
					title: '提现中'
				})
				addPayout(params).then(res => {
					if (res.code == 200) {
						this.cashNumber = null;
						const {
							mchId,
							appId
						} = res.data
						const pg = res.data.package
						uni.requestMerchantTransfer({
							mchId,
							appId,
							package: pg,
							success: (res) => {
								_this.getAllCash();
								setTimeout(() => {
									uni.navigateTo({
										url: 'commonSub/cash/cash-success'
									})
								}, 500)
							},
							fail: (err) => {
								let errMsg = err.errMsg;
								if (errMsg == "requestMerchantTransfer:cancel") {
									errMsg = "取消转账";
								} else {
									errMsg = "转账失败";
								}
								uni.showToast({
									title: errMsg,
									icon: 'none'
								});
								_this.getAllCash();
							}
						});
			
					} else {
						this.$tip.error(res.msg);
					}
				});
			},
		},
	}
</script>

<style lang="scss">
	
	::v-deep .u-number-box {
		.u-number-box__minus, .u-number-box__plus {
			display: none !important;
		}
		.u-number-box__input {
			width: 70vw !important;
			height: 34px !important;
			background-color: transparent !important;
			font-size: 56rpx !important;
			text-align: left !important;
			padding-left: 10rpx !important;
		}
	}
	page {
		background-color: #f8f8f8 !important;
		padding: 30rpx;
		color: #333;
		.cash-out {
			letter-spacing: 2rpx;
			.mini {
				font-size: 26rpx;
			}
			.cash-tip {
				margin-top: 40rpx;
				.title {
					color: #333;
				}
				.txt {
					color: #999;
					font-size: 26rpx;
					margin-top: 20rpx;
				}
			}
			.cash-top {
				border-radius: 12rpx;
				background: linear-gradient(194deg, #ffe5d2 0%, #FFFFFF 50%);
				padding: 40rpx 20rpx;
				min-height: 200rpx;
				position: relative;
				.icon {
					width: 160rpx;
					position: absolute;
					top: 0;
					right: 0;
				}
				.row {
					display: flex;
					align-items: center;
					margin-top: 30rpx;
					padding: 0 20rpx;
				}
				.row1 {
					margin-top: 0;
					image {
						width: 50rpx;
						margin-right: 10rpx;
					}
				}
				.row2 {
					text {
						color: #FF6A00;
						padding: 0 10rpx;
					}
				}
				.row3 {
					align-items: flex-end;
					border-bottom: 1px solid #EEEEEE;
					padding-bottom: 30rpx;
				}
				.row4 {
					justify-content: space-between;
					align-items: center;
				}
			}
		}
		
		.btn-orange {
			width: 100%;
			height: 96rpx;
			background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
			border-radius: 96rpx;
			font-size: 32rpx;
			color: #FFFFFF;
			line-height: 96rpx;
		}
		.all {
			width: 180rpx;
			height: 52rpx;
			line-height: 52rpx;
			text-align: center;
			font-size: 28rpx;
			margin-bottom: 0;
		}
		.bottom-btn {
			display: flex;
			justify-content: center;
			padding: 0 40rpx;
			position: fixed;
			bottom: 0;
			left: 0;
			width: calc(100vw - 80rpx);
			text-align: center;
			background-color: #fff;
			padding-top: 30rpx;
			padding-bottom: 40rpx;
			z-index: 1;
		
		}
	}
</style>
