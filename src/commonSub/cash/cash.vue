<template>
	<view class="container">
		<!-- 小程序审核遮罩 -->
		<view v-if="isCheck" class="wxCheckMask">
			<image src="../../static/img/noCashData.png" mode="widthFix" style="width: 50vw;"></image>
		</view>
		<view v-else class="box">
			<view class="cash-top">
				<image class="coin" src="../../static/employee/coin.png" mode="widthFix"></image>
				<view class="top">
					<view class="left">
						<view class="line1"><image src="../../static/img/coin.svg" mode="widthFix"></image> 钱包余额(元)</view>
						<view class="line2">{{myCurrent.remainAmount || '0.00'}}</view>
					</view>
					<navigator v-if="master || loginRole == 'staff'" url="../cashList/cashList" class="right"><text style="font-size: 28rpx;">提 现</text></navigator>
				</view>
				<view class="bottom">
					<view class="left">
						<view class="line1" style="display: flex; z-index: 100;" @click="handleFrozen">冻结金额(元)
						</view>
						<view class="line2">{{myCurrent.frozenAmount || '0.00'}}</view>
			
					</view>
					<view class="center" style="z-index: 100;">
						<view class="line1">已提现金额(元)</view>
						<view class="line2">{{myCurrent.cashAmount || '0.00'}}</view>
					</view>
					<view class="right">
						<view class="line1">累计收益(元)</view>
						<view class="line2">{{myCurrent.earnAmount || '0.00'}}</view>
					</view>
				</view>
			
				<view class="my-purse-container">
					<view class="tabs">
						<u-tabs :list="tabsArr" :current="current" @change="tabsChange" lineHeight="4rpx" lineWidth="144rpx"
							lineColor="#FFA234"
							:itemStyle="{ width: '190rpx', height: '80rpx', fontSize: '28rpx' }"
							:inactiveStyle="{color: '#999'}" :activeStyle="{color: '#FFA234'}"></u-tabs>
						<view class="counter-header">
							<view class="header-container-item">
								<view @click="datetimeShow = true" class="header-icon">
									<view style="padding-right: 10rpx;">{{ formattedDate }}</view>
									<u-icon name="arrow-down"></u-icon>
								</view>
							</view>
							<view class="total">共{{ total }}条</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view v-if="!isCheck" class="list">
			<mescroll-body height="auto" class="detail-card" @init="mescrollInit" @down="downCallback"
				@up="upCallback" :down="downOption" :up="upOption" v-if="balanceDetailList.length > 0">
				<CashItem :list="balanceDetailList" :current="current" />
			</mescroll-body>
			<view class="noData" v-else>
				<image src="../../static/img/noCashData.png" />
				<view class="noDatatext">暂无数据</view>
			</view>
		</view>
		<u-datetime-picker ref="datetimePicker" v-model="dateTime" :show="datetimeShow" mode="year-month"
			:visibleItemCount="6" :itemHeight="80" @cancel="datetimeShow = false" @confirm="onConfirmDate" />
	</view>
</template>

<script>
	import dayjs from 'dayjs';
	import {
		getStaffInfo
	} from '@/api/balance'
	import {
		getCurrentBelong
	} from '@/api/commonApi.js'

	import {
		http
	} from '@/common/service/service.js'
	
	import MescrollMixin from "@/components/mescroll-uni/mescroll-mixins.js";

	import CashItem from './cash-item.vue'
	import {
		payoutList,
		currentTradeList,
	} from '@/api/balance'
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		mixins: [MescrollMixin], // 使用mixin
		components: {
			CashItem
		},
		computed: {
			formattedDate() {
				const date = this.dateTime
				return dayjs(date).format('YYYY年MM月')
			},
		},
		data() {
			return {
				master: false,
				isCheck: true,
				userInfo: {},
				myCurrent: {},
				balanceDetailList: [],
				current: 0,
				tabsArr: [{
					name: '钱包流水'
				},{
					name: '提现记录'
				}],
				pageNum: 1,
				pageSize: 20,
				total: 0,
				dateTime: new Date(),
				datetimeShow: false,
				createTimeS: '',
				createTimeE: '',
				loginRole: '',
			}
		},
		onShow() {
			this.getAllCash();
			const user = uni.getStorageSync('login_user_info')
			this.loginRole = uni.getStorageSync('loginRole')
			this.master = user.master
			const date = this.dateTime
			this.createTimeS = dayjs(date).startOf('month').format('YYYY-MM-DD')
			this.createTimeE = dayjs(date).endOf('month').format('YYYY-MM-DD')
			const page = {
				size: 20,
				num: 1,
			}
			this.upCallback(page)
		},
		onLoad() {
			http.get('/gateway/audit/operate').then(res => {
				this.isCheck = res.data
			})
		},
		methods: {

			handleFrozen() {
				uni.showModal({
					title: '冻结金额：含提现中金额和顾客消费未到款的金额;提现中金额：等待平台审核通过的提现金额;未到款金额：用户消费后款项需要N+1天后划款到钱包余额',
					showCancel: false
				})
			},
			tabsChange(e) {
				this.current = e.index
				const page = {
					size: 20,
					num: 1,
				}
				this.upCallback(page)
			},
			onConfirmDate(val) {
				this.datetimeShow = false;
				this.createTimeS = dayjs(val.value).startOf('month').format('YYYY-MM-DD')
				this.createTimeE = dayjs(val.value).endOf('month').format('YYYY-MM-DD')
				const page = {
					size: 20,
					num: 1,
				}
				this.upCallback(page)
			},

			//获取全部余额
			getAllCash() {

				getCurrentBelong().then(res => {
					this.myCurrent = res.data.balance
					const {
						cashAmount,
						earnAmount,
						frozenAmount,
						remainAmount
					} = this.myCurrent
					this.myCurrent.cashAmount = cashAmount
					this.myCurrent.earnAmount = earnAmount
					this.myCurrent.frozenAmount = frozenAmount
					this.myCurrent.remainAmount = remainAmount
				})
				getStaffInfo().then(res => {
					this.userInfo = res.data
				});
			},
			upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = page.size; // 页长, 默认每页10条
				const query = {
					pageNum: pageNum,
					pageSize: pageSize,
					createTimeS: this.createTimeS,
					createTimeE: this.createTimeE,
				}
				if (this.current == 0) {
					currentTradeList(query).then(res => {
						this.total = res.total
						//设置列表数据
						if (page.num == 1) this.balanceDetailList = []; //如果是第一页需手动置空列表
						this.balanceDetailList = this.balanceDetailList.concat(res.data); //追加新数据
						//方法一(推荐): 后台接口有返回列表的总数据量 totalSize
						if (this.mescroll) {
							this.mescroll.endBySize(res.data.length, res.total);
						}
					})
					return
				}
				payoutList(query).then(res => {
					this.total = res.total
					//设置列表数据
					if (page.num == 1) this.balanceDetailList = []; //如果是第一页需手动置空列表
					this.balanceDetailList = this.balanceDetailList.concat(res.data); //追加新数据
					//方法一(推荐): 后台接口有返回列表的总数据量 totalSize
					if (this.mescroll) {
						this.mescroll.endBySize(res.data.length, res.total);
					}
				})
			},
		}
	}
</script>

<style lang="scss">
	page {
		background-color: #f8f6f7 !important;
	}

	.wxCheckMask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: #f5f5f5;
		display: flex;
		justify-content: center;
		align-items: center;
		overflow: hidden;
		z-index: 1000;
	}

	.container {
		letter-spacing: 2rpx;

		::v-deep .u-popup {
			.u-popup__content {
				border-radius: 10rpx 10rpx 10rpx 10rpx;
				top: 28px;

				.u-safe-bottom {
					margin-bottom: -40px;
				}
			}
		}

		.box {
			position: fixed;
			top: 0;
			left: 0;
			height: 330rpx;
			padding: 40rpx 0;
			background-color: #fafafa;
			z-index: 2;
			width: 100vw;
		}
		.cash-top {
			width: calc(100vw - 120rpx);
			margin: 0 auto;
			padding: 8rpx 30rpx;
			background: #FF6A00;
			border-radius: 24rpx;
			position: relative;
			
			.coin {
				position: absolute;
				top: 25rpx;
				right: 80rpx;
				width: 250rpx;
				z-index: 1;
			}
			

			.top {
				height: 136rpx;
				align-items: center;
				display: flex;
				justify-content: space-between;
				border-bottom: 2rpx solid #ffbd8f;
				padding: 0 20rpx;
				padding-bottom: 40rpx;
				position: relative;
				z-index: 2;

				.left {
					color: #333333;
					font-family: PingFangSC;
					margin-top: 70rpx;

					.line1 {
						font-size: 32rpx;
						color: #FFDDC6;
						image {
							width: 36rpx;
							vertical-align: middle;
							margin-right: 10rpx;
						}
					}

					.line2 {
						margin-top: 10rpx;
						font-size: 40rpx;
						color: #fff;
					}
				}

				.right {
					margin-top: 100rpx;
					width: 160rpx;
					height: 56rpx;
					border-radius: 48rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					color: #FF6A00;
					font-size: 24rpx;
					background: #FFF2B8;
				}
			}

			.bottom {
				margin-top: 36rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 0 20rpx;
				position: relative;
				z-index: 2;

				.line1 {
					color: #FFF2B8;
					font-size: 26rpx;
					font-weight: 400;

					image {
						width: 38rpx;
						height: 38rpx;
						display: block
					}
				}

				.line2 {
					font-size: 40rpx;
					font-weight: 500;
					color: #fff;
					margin-top: 16rpx;
				}
			}
		}
	}
	.list {
		// height: calc(100vh - 500rpx);
		// overflow-y: auto;
		padding: 0 40rpx;
		padding-top: 540rpx;
		.noData {
			width: 100%;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: space-between;
		
			image {
				width: 372rpx;
				height: 372rpx;
				display: block;
			}
		
			.noDatatext {
				font-family: PingFangSC;
				color: #d0d0d0;
			}
		}
	}
	.my-purse-container {
		width: calc(100vw - 60rpx);
		
		margin-left: -30rpx;
		margin-top: 26rpx;
		
		.tabs {
			position: fixed;
			top: 400rpx;
			left: 0;
			width: 100vw;
			background-color: #f8f6f7;
			z-index: 2;
		
			.counter-header {
				height: 72rpx;
				font-size: 14px;
				padding: 0 50rpx;
				color: #bababa;
				display: flex;
				justify-content: space-between;
				align-items: center;
		
				.header-container-item {
					display: flex;
		
					.header-icon {
						display: flex;
						margin-right: 40rpx;
		
						span {
							margin-right: 4rpx;
						}
					}
				}
			}
		}

	}
</style>