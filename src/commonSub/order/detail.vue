<template>
	<view class="ws-order-detail">
		<view class="skeleton" v-if="loading">
			<u-skeleton rows="1" :title="false" rowsHeight="400" loading></u-skeleton>
			<view style="height: 20rpx"></view>
			<u-skeleton rows="3" :title="false" rowsHeight="200" loading></u-skeleton>
		</view>
		<view class="detail" v-else>
			<view class="cont1 cont">
				<view class="cont-title">
					<view class="cont-title-iocn">
						<image src="../../static/img/clipboard-document-list.svg" mode="widthFix"></image>
						订单状态
					</view>
					<view>{{ formattedOrderStatus(detail.orderStatus) }}</view>
				</view>
				<view class="product-list">
					<view class="p-item" v-for="(item, index) in goods" :key="index">
						<view class="top">
							<view class="img">
								<image :src="item.albumPics[0]" mode="widthFix"></image>
							</view>
							<view class="right">
								<view class="row1 row">
									<view class="name">{{ item.productName }}</view>
									<view class="price">
										<text>￥</text>
										{{ item.payableAmount }}
										<view class="old">￥{{ item.price }}</view>
										<view class="num">x {{ item.productNums }}</view>
										<view class="stu" v-if="item.refundStatusNums">
											{{ item.refundStatusNums | filterRefund }}
										</view>
									</view>
								</view>
								<view class="row3 row">
									<label>类型</label>
									{{ item.productTypeName }}
								</view>
								<view class="attr">
									<label>品牌</label>
									{{ item.brandName }}
								</view>
								<view class="attr">
									<label>单位</label>
									{{ item.productUnitName }}
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="cont2 cont">
				<view class="cont-title">
					<view class="cont-title-iocn">
						<image src='../../static/desk/desk-zj.svg' mode="widthFix"></image>
						价格明细
					</view>
				</view>
				<view class="row-list mini">
					<view class="row row1">
						<label>商品总价</label>
						<text>￥{{ detail.totalAmount }}</text>
					</view>
					<view class="row row2">
						<label>优惠</label>
						<text class="org">-￥{{ detail.subtractAmount }}</text>
					</view>
					<view class="row row3">
						<label>优惠券</label>
						<view class="">
							<text class="org right" v-if="detail.couponAmount != 0">{{ detail.couponAmount }}元优惠券</text>
							<text class="org">- ¥{{ detail.couponAmount }}</text>
						</view>
					</view>
				</view>
				<view class="all-price mini">
					<view class="derate">
						共减
						<text class="org">- ¥{{ detail.subtractAmount + detail.couponAmount }}</text>
					</view>
					<view class="price">
						实付款：
						<text class="org">￥{{ detail.actualAmount }}</text>
					</view>
				</view>
			</view>
			<view class="cont3 cont">
				<view class="cont-title">
					<view class="cont-title-iocn">
						<image src="../../static/img/document-text.svg" mode="widthFix"></image>
						订单信息
					</view>
				</view>
				<view class="row-list mini">
					<view class="row row1">
						<label>订单编号</label>
						<view class="overflow" @click="handleCopy(detail.orderCode)">
							{{ detail.orderCode }}
							<image src="../../static/img/document-duplicate.svg" mode="widthFix"></image>
						</view>
					</view>
					<view class="row row2">
						<label>创建时间</label>
						<text>{{ detail.createTime }}</text>
					</view>
					<!-- <view class="row row1">
						<label>交易编号</label>
						<view class="overflow" @click="handleCopy(detail.payCode)" v-if="detail.payCode">
							{{ detail.payCode }}
							<image src="../../static/img/document-duplicate.svg" mode="widthFix"></image>
						</view>
					</view> -->
					<view class="row row3">
						<label>手机号</label>
						<text>{{ detail.memberPhone }}</text>
					</view>
				</view>
			</view>
			<view class="cont3 cont">
				<view class="cont-title">
					<view class="cont-title-iocn">
						<image src="../../static/desk/desk-wd.svg" mode="widthFix"></image>
						网点信息
					</view>
				</view>
				<view class="row-list mini">
					<view class="row row1">
						<label>网点名称</label>
						<view class="overflow">
							{{ detail.siteName }}
						</view>
					</view>
					<view class="row row2">
						<label>货柜名称</label>
						<text>{{ detail.containerName }}</text>
					</view>
				</view>
			</view>
		</view>
		
	</view>
	</view>
</template>

<script>
	import {
		getOrderByIdApi
	} from '@/api/order.js';
	import dayjs from 'dayjs';

	import configService from '@/common/service/config.service.js';

	export default {
		data() {
			return {
				loading: true,
				orderId: '',
				detail: '',
				goods: [],
				allRefund: false,
				allRefundNum: 0,
				showCancelModal: false,
				refundTime: 24,
				statusData: [],
			};
		},
		onLoad(options) {
			const { orderId } = options
			this.statusData = [{"id":"","label":"全部"},{"id":"0","label":"待支付"},{"id":"1","label":"支付中"},{"id":"2","label":"支付成功"},{"id":"-1","label":"已关闭"}];
			this.orderId = orderId
			this.getDetail();
		},
		filters: {
			filterRefund(arr) {
				let txt = '';
				const APPLYING = arr.find((item) => item.first == 0);
				const REJECTED = arr.find((item) => item.first == -1);
				const REFUNDING = arr.find((item) => item.first == 1);
				const REFUNDED = arr.find((item) => item.first == 2);
				const FAILED = arr.find((item) => item.first == -2);
				if (APPLYING && APPLYING.second > 0) {
					txt = '售后中' + `(${APPLYING.second})`;
				}
				if (REJECTED && REJECTED.second > 0) {
					txt = '不通过' + `(${REJECTED.second})`;
				}
				if (REFUNDING && REFUNDING.second > 0) {
					txt = '退款中' + `(${REFUNDING.second})`;
				}
				if (FAILED && FAILED.second > 0) {
					txt = '退款失败' + `(${FAILED.second})`;
				}
				if (REFUNDED && REFUNDED.second > 0) {
					txt = '已退款' + `(${REFUNDED.second})`;
				}
				return txt;
			}
		},
		methods: {
			formattedOrderStatus(type) {
				const result = this.statusData.find((item) => item.id === type + '');
				return result ? result.label : '';
			},
			timeDiff(timestamp) {
				const now = dayjs(); // 获取当前时间
				const pastDate = dayjs(timestamp).valueOf();
				// 检查时间戳表示的时间是否在当前时间的
				return now.diff(pastDate, 'hour') >= this.refundTime;
			},
			timeDiff_cd(timestamp, cdTime) {
				const now = dayjs(); // 获取当前时间
				const pastDate = dayjs(dayjs(timestamp).valueOf() + cdTime * 60 * 1000);

				// 检查时间戳表示的时间是否在当前时间的1天之前
				return pastDate.diff(now, 'millisecond');
			},
			handlePay() {
				uni.showLoading({
					title: '加载中',
					mask: true
				});
				let _that = this;
				let timer = null;
				timer = setTimeout(() => {
					wechatTrade({
						orderNumber: this.orderId
					}).then((wxPayRes) => {
						uni.hideLoading();
						if (wxPayRes.data.code === 200) {
							uni.requestPayment({
								provider: 'wxpay',
								appid: 'wxed1a97fef55297a3',
								timeStamp: wxPayRes.data.data.timestamp,
								nonceStr: wxPayRes.data.data.nonceStr,
								package: 'prepay_id=' + wxPayRes.data.data.prepay_id,
								signType: 'RSA',
								paySign: wxPayRes.data.data.sign,
								success: function success(res) {
									uni.showToast({
										title: '支付成功',
										icon: 'none',
										duration: 3000
									});
									setTimeout(function() {
										uni.navigateTo({
											url: `/pages/order/pay-success?price=${_that.detail.actualAmount}&orderId=${_that.orderId}`
										});
									});
								},
								fail: function fail(err) {
									uni.showToast({
										title: '支付取消，即将跳转',
										icon: 'none',
										duration: 3000
									});
									setTimeout(function() {
										wx.navigateTo({
											url: '/pages/order/order?type=0'
										});
									}, 200);
								}
							});
						} else {
							_that.$tip.confirm(wxPayRes.data.msg, false);
						}
					});
				}, 1000);
			},
			//取消订单
			handleAbolish() {
				let that = this;
				cancelOrder(this.orderId).then((res) => {
					if (res.data.code == 200) {
						uni.showToast({
							title: '取消成功',
							icon: 'success',
							duration: 3000
						});
						that.getDetail();
					} else {
						uni.showToast({
							title: res.data.msg,
							icon: 'none',
							duration: 3000
						});
					}
					that.showCancelModal = false;
					uni.navigateTo({
						url: '/pages/order/order?type=1'
					});
				});
			},
			getDetail() {
				getOrderByIdApi(this.orderId).then((res) => {
					console.log(res);
					this.detail = res.data;
					this.detail.createTime = dayjs(res.data.createTime).format('YYYY-MM-DD HH:mm:ss');
					this.goods = this.detail.detailList;
					let allNum = 0;
					let allRefundNum = 0;
					this.goods.forEach((item) => {
						const _albumPics = item.albumPics.split(',') || [];
						allNum += item.productNums;
						item.albumPics = _albumPics.map((img) => {
							return configService.apiUrl + img;
						});
					});
					if (this.detail.refundStatusNums) {
						this.detail.refundStatusNums.forEach((item) => {
							// (0申请中)(-1不通过)(1退款中)(2已退款)(-2退款失败)(-3已取消)
							if (item.first == 0 || item.first == 1 || item.first == 2) {
								allRefundNum += item.second;
							}
						});
					}

					this.allRefundNum = allRefundNum;
					// 判断所有商品是否进入售后
					if (allNum == allRefundNum) {
						this.allRefund = true;
					}

					this.loading = false;
				});
			},
			toAfterSell(tag, id) {
				if (tag == 'view') {
					if (this.allRefundNum == 0) {
						uni.showToast({
							title: '暂无售后订单',
							icon: 'none',
							duration: 2000
						});
						return;
					}
					uni.navigateTo({
						url: `/pages/subPages/after-sales_ws?&orderId=${id}`
					});
				} else if ('apply') {
					if (this.allRefund) {
						uni.showToast({
							title: '所有商品都已进入售后状态',
							icon: 'none',
							duration: 2000
						});
						return;
					}
					uni.navigateTo({
						url: `/pages/subPages/drawback_ws?&orderId=${id}`
					});
				}
			},
			handleCopy(txt) {
				let _that = this;
				// 在方法中调用复制到剪贴板的操作
				uni.setClipboardData({
					data: txt,
					success: function() {
						// 可以添加用户友好的提示，例如使用uni.showToast提示复制成功
						uni.showToast({
							title: '复制成功',
							icon: 'none',
							duration: 1000
						});
					}
				});
			}
		}
	};
</script>

<style lang="scss" scoped>
	.ws-order-detail {
		height: 100%;
		background-color: #f8f8f8;
		overflow-y: auto;

		.detail {
			padding: 20rpx;

			.cont {
				background-color: #fff;
				border-radius: 10rpx;
				padding: 30rpx;
				margin-bottom: 20rpx;

				.mini {
					font-size: 26rpx;
				}

				.cont-title {
					display: flex;
					align-items: center;
					justify-content: space-between;
					padding-bottom: 20rpx;
					border-bottom: 2rpx solid #eee;
					color: #333;
					margin-bottom: 30rpx;

					image {
						width: 28rpx;
						margin-right: 8rpx;
					}
				}
			}

			.cont4 {
				.text-list {
					.item {
						font-size: 26rpx;
						color: #9C9D9F;
						margin-bottom: 20rpx;
						text-align: justify;
					}
				}
			}

			.cont3 {
				.row-list {
					border-bottom: none !important;

					.row:last-of-type {
						padding-bottom: 0;
					}

					.row {
						.overflow {
							display: block;
							width: 70vw;
							overflow: hidden;
							white-space: nowrap;
							text-overflow: ellipsis;
							text-align: right;
						}

						image {
							width: 32rpx;
							margin-left: 8rpx;
							margin-top: -8rpx;
							vertical-align: middle;
						}
					}
				}
			}

			.cont2,
			.cont3 {
				.org {
					color: #FF6A00;
				}

				.row-list {
					border-bottom: 2rpx solid #eee;

					.row {
						display: flex;
						justify-content: space-between;
						padding-bottom: 30rpx;

						label {
							color: #999;
						}
					}
				}

				.all-price {
					display: flex;
					justify-content: flex-end;
					align-items: center;
					padding-top: 20rpx;

					.derate {
						text {
							padding-left: 20rpx;
						}
					}

					.price {
						margin-left: 20rpx;
						color: #333;
					}

					color: #999;
				}
			}

			.cont1 {
				margin-top: 20rpx;

				.product-list {
					margin-top: 10rpx;

					.p-item {
						background-color: #fff;
						border-radius: 10rpx;
						margin-bottom: 40rpx;
						position: relative;
						border-bottom: 2rpx solid #eee;
						padding-bottom: 30rpx;

						.top {
							display: flex;
						}

						.img {
							image {
								width: 160rpx;
								border-radius: 10rpx;
							}

							margin-right: 40rpx;
						}

						.right {
							position: relative;

							.row1 {
								width: calc(70vw - 70rpx);
								display: flex;
								justify-content: space-between;

								.name {
									width: calc(100% - 120rpx);
									font-weight: bold;
									color: #333;
									margin-bottom: 20rpx;
									white-space: nowrap;
									overflow: hidden;
									text-overflow: ellipsis;
								}

								.price {
									color: #333;
									font-size: 32rpx;
									text-align: right;

									text {
										font-size: 24rpx;
									}

									.old {
										color: #999;
										font-size: 24rpx;
										text-decoration: line-through;
										margin-left: 10rpx;
										margin-top: 10rpx;
									}
								}

								.num {
									color: #333;
									font-size: 24rpx;
									margin: 8rpx 0 8rpx 0;
								}

								.stu {
									position: absolute;
									right: 0;
									bottom: 10rpx;
									color: #FF6A00;
									font-size: 24rpx;
								}
							}

							.row3 {
								font-size: 24rpx;
								width: 30vw;
								margin: -74rpx 0 10rpx 0;
								label {
									margin-right: 10rpx;
								}
							}
							.attr {
								overflow: hidden;
								white-space: nowrap;
								color: #999;
								text-overflow: ellipsis;
								font-size: 24rpx;
							
								label {
									color: #666;
									margin-right: 10rpx;
								}
							
								margin-bottom: 10rpx;
							}
						}
					}

					.b-btn {
						display: flex;
						justify-content: flex-end;

						.btn {
							height: 64rpx;
							line-height: 64rpx;
							border-radius: 32rpx;
							padding: 0 40rpx;
							border: 1px solid #927B6B;
							color: #999;
							font-size: 28rpx;
							letter-spacing: 2rpx;
						}

						.btn1 {
							color: #9F6942;
							background-color: #FCF3ED;
							margin-right: 20rpx;
						}
					}
				}

			}
		}
	}
</style>