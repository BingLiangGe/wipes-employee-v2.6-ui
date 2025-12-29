<template>
	<view class="page">
		<u-navbar title="数据分析" bgColor="transparent" :leftIconSize="0"  :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'36rpx','font-family':'PingFangSC',}"></u-navbar>
		<view v-if="!isCheck && token" class="title-box">
			<view class="left-box">
				<view class="img-box" style="margin-right: 10rpx;">
					<image src="../../static/employee/bh.svg"></image>
				</view>
				<view>{{ '收益数据' }}</view>
			</view>
			<view class="right-box" @click="handleIncome">
				<view>详情</view>
				<view class="img-box">
					<image src="../../static/employee/cash-right.png"></image>
				</view>
			</view>
		</view>
		<view v-if="!isCheck && token" class="data-box top-data-box">
			<!-- <view class="row row1">
				<view class="item item1 site">
					<view class="t">
						今日收益(元)
					</view>
					<view class="b">
						{{ main.todayEarn || '0.00' }}
					</view>
				</view>
			</view> -->
			<view class="row row2 site">
				<view class="item item1">
					<view class="t">
						今日收益(元)
					</view>
					<view class="b">
						{{ main.todayEarn || '0.00' }}
					</view>
				</view>
				<view style="width: 2rpx;height: 100rpx;background: #fff;"></view>
				<view class="item item2">
					<view class="t" style="color: #7b746f;">
						本月收益(元)
					</view>
					<view class="b">
						{{ main.monthEarn || '0.00' }}
					</view>
				</view>
			</view>
		</view>
		<view class="title-box">
			<view class="left-box">
				<view class="img-box" style="margin-right: 10rpx;">
					<image src="../../static/employee/bh.svg"></image>
				</view>
				<view>补货数据</view>
			</view>
			<view class="right-box" @click="handleTradeClick">
				<view>详情</view>
				<view class="img-box">
					<image src="../../static/employee/cash-right.png"></image>
				</view>
			</view>
		</view>

		<view class="card-top">
			<view class="line" style="padding-top: 0;">
				<view class="left" @click="viewPoint(staffTransaction.locationNums)">
					<view class="top num">{{ staffTransaction.locationNums || 0 }}</view>
					<view>待补点位</view>
				</view>
				<view class="left" @click="viewRestock(1, staffTransaction.productNums)">
					<view class="top num">{{ staffTransaction.productNums || 0 }}</view>
					<view>可补商品</view>
				</view>
				<view class="left" @click="viewRestock(10, staffTransaction.containerNums, 'cab')">
					<view class="top num">{{ staffTransaction.containerNums || 0 }}</view>
					<view>可补货柜</view>
				</view>
			</view>
			<view class="line" style="padding-top: 20rpx;border: 0;">
				<view class="left" @click="viewRestock(1, staffTransaction.withoutContainerNums, 'cab')">
					<view class="top num" style="color: #F33C38;">{{ staffTransaction.withoutContainerNums || 0 }}
					</view>
					<view style='display: flex;'>
						<image src='../../static/img/waring-icon.png'
							style='width: 26rpx;height: 26rpx;display: block;margin: 4rpx 4rpx 0 0;' /><text style="color: #999;">无货货柜</text>
					</view>
				</view>
				<view class="right" @click="viewRestock(2, staffTransaction.lackContainerNums, 'cab','lack')">
					<view class="top num"  style="color: #F33C38;">{{ staffTransaction.lackContainerNums || 0 }}</view>
					<view style='display: flex;'>
						<image src='../../static/img/waring-icon.png'
							style='width: 26rpx;height: 26rpx;display: block;margin: 4rpx 4rpx 0 0;' /><text style="color: #999;">缺货货柜</text>
					</view>
				</view>
				<view class="right">
					
				</view>
			</view>
			
		</view>
		
		<view class="flex bh-flex">
			<view class="row">
				<view class="top num" style="color: #333333;">{{ staffTransaction.todayFillCargoNums || 0 }} <text>次</text></view>
				<view>今日补货</view>
			</view>
			<view class="row">
				<view class="top num" style="color: #333333;">{{ staffTransaction.todayProductNums || 0 }} <text>件</text></view>
				<view>今日补货商品</view>
			</view>
			<view class="row">
				<view class="top num" style="color: #333333;">{{ staffTransaction.totalFillCargoNums || 0 }} <text>次</text></view>
				<view>总补货次数</view>
			</view>
			<view class="row">
				<view class="top num" style="color: #333333;">{{ staffTransaction.totalProductNums || 0 }} <text>件</text></view>
				<view>总补货商品数</view>
			</view>
		</view>

		<view class="title-box">
			<view class="left-box">
				<view class="img-box" style="margin-right: 10rpx;">
					<image src="../../static/employee/container.png"></image>
				</view>
				<view>货柜数量</view>
			</view>
		</view>

		<view class="card-second">
			<view class="left">
				<view class="item" @click="viewRestock(3, staffContainer.totalCount)">
					<image class="img" src="../../static/img/zong.svg" mode="widthFix"></image>
					<text>货柜数量</text>
					<view class="top">{{ staffContainer.totalCount || 0 }}个</view>
				</view>
			</view>
			<view class="right">
				<view class="line">
					<view class="item" @click="viewRestock(3, staffContainer.onlineCount, 'online')">
						<view class="top">{{ staffContainer.onlineCount || 0 }}</view>
						<view class="bottom">
							<image class="img" src="../../static/img/wifi-icon.png"></image>
							<text style="color: #0075FF">在线</text>
						</view>
					</view>
					<view class="item" @click="viewRestock(3, staffContainer.normalVoltCount, 'normalVolt')">
						<view class="top">{{ staffContainer.normalVoltCount || 0 }}</view>
						<view class="bottom">
							<image class="img" src="../../static/img/check-icon.png"></image>
							<text style="color: #0075FF">足电</text>
						</view>
					</view>
					<view class="item" @click="viewRestock(3, staffContainer.offlineCount, 'offline')">
						<view class="top">{{ staffContainer.offlineCount || 0 }}</view>
						<view class="bottom">
							<image class="img" src="../../static/img/wifi-war-icon.png"></image>
							<text style="color: #999;">离线</text>
						</view>
					</view>
					<view class="item" @click="viewRestock(3, staffContainer.lowVoltCount, 'lowVolt')">
						<view class="top">{{ staffContainer.lowVoltCount || 0 }}</view>
						<view class="bottom">
							<image class="img" src="../../static/img/ele-war-icon.png"></image>
							<text style="color: #FF6A00;">低电</text>
						</view>
					</view>
				</view>
			</view>
		</view>
		<u-modal :show="showLogin" my_class="my-modal" ref="uModal" confirmColor="#FF6A00" confirmText="去登录"
			showCancelButton mode="center" @confirm="handleLogin" @cancel="handleCancel">
			<view class="pop-content">
				<image class="top-icon" :src="DiglogIcon.del_warn" mode="widthFix"></image>
				<view class="content-txt">您还没有登录</view>
			</view>
		</u-modal>
	</view>
</template>

<script>
	import {
		getStaffContainer,
		getEarnDashboard
	} from '@/api/statitic';
	import {
		indexRestockData
	} from '@/api/scan.js';
	import {
		http
	} from '@/common/service/service.js'
	import {
		mapGetters
	} from 'vuex'
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	
	import newsMixin from '@/common/mixin/Mixin-staff-news.js'

	export default {
		data() {
			return {
				staffNums: {},
				staffTransaction: {},
				staffContainer: {},
				hbWeek: '',
				hbMonth: '',
				showLogin: false,
				main: {},
				isCheck: true,
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		mixins: [newsMixin],
		computed: {
			...mapGetters(['token'])
		},
		onLoad() {
			uni.getLocation({
				type: 'gcj02',
				success(res) {
					console.log(res)
				}
			})
		},
		created() {
			uni.showTabBar()
			// 是否显示钱包
			http.get('/gateway/audit/operate').then(res => {
				this.isCheck = res.data
			})
			if (this.token) {
				this.loadData();
			}
		},
		onShow() {
			
		},
		methods: {
			//转发分享的回调
			onShareAppMessage(e) {
				console.log(e, '转发了');
			},
			toLogin() {
				uni.hideTabBar()
				this.showLogin = true
			},
			viewPoint(num) {
				if (!this.token) {
					uni.hideTabBar()
					this.showLogin = true
					return
				}
				if (!num) {
					uni.showToast({
						title: '暂无信息',
						icon: 'none'
					})
					return
				}
				uni.navigateTo({
					url: `/pageSub/replenishmentPoint/replenishmentPoint`
				})
			},
			viewRestock(t, num, f) {
				if (!this.token) {
					uni.hideTabBar()
					this.showLogin = true
					return
				}
				if (!num) {
					uni.showToast({
						title: '暂无信息',
						icon: 'none'
					})
					return
				}
				if (t == 3) {
					uni.navigateTo({
						url: `/pageSub/my-container/my-container?f=${f}`
					})
					return
				}
				uni.navigateTo({
					url: `/pageSub/restock-list/restock-list?tag=${t}&f=${f}`
				})
			},
			loadData() {
				indexRestockData().then(res => {
					this.staffTransaction = res.data;
				});
				getStaffContainer().then(res => {
					this.staffContainer = res.data;
				});
				getEarnDashboard().then(res => {
					this.main = res.data;
				});
				this.Mixin_staff_news()
			},
			handleLogin() {
				this.handleCancel()
				uni.navigateTo({
					url: '/commonSub/login/login',
				})
			},
			handleCancel() {
				this.showLogin = false
				uni.showTabBar()
			},
			handleIncome() {
				if (!this.token) {
					uni.hideTabBar()
					this.showLogin = true
					return
				}
				uni.navigateTo({
					url: 'commonSub/cash/cash'
				});
			},
			handleTradeClick() {
				if (!this.token) {
					uni.hideTabBar()
					this.showLogin = true
					return
				}
				uni.navigateTo({
					url: '/pageSub/statitic/transaction'
				});
			},
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		padding: 0 30rpx 40rpx 30rpx;
		letter-spacing: 2rpx;
		background: linear-gradient(to bottom, #e8e8e8 0%, #fafafa 40%);
	}

	.num {
		// font-weight: bold;
		color: #222;
	}
	
	.data-box {
		padding: 40rpx 0;
		background: linear-gradient(to bottom, #FFEADB 0%, #FFF 100%);
		.row {
			.item {
				width: 50%;
				text-align: center;
				.t {
					margin-bottom: 10rpx;
				}
				.b {
					font-size: 40rpx;
				}
			}
			.item1 {
				.t {
					font-size: 32rpx;
					color: #000;
					margin-top: 4rpx;
				}
				.b {
				}
			}
		}
	}

	

	.card-top {
		width: calc(100vw - 100rpx);
		padding: 40rpx 20rpx 10rpx 20rpx;
		margin-bottom: 20rpx;
		border-radius: 12rpx;
		background: #fff;
		
		
		.line {
			display: flex;
			align-items: center;
			justify-content: space-between;
			border-bottom: solid #f8f8f8 1px;
			padding: 30rpx 0rpx;

			.left {
				font-family: PingFangSC;
				font-size: 24rpx;
				font-weight: 400;
				color: #999999;
				display: flex;
				flex-direction: column;
				align-items: center;
				width: 50%;

				.top {
					font-size: 36rpx;
					padding-bottom: 20rpx;
				}
			}

			.right {
				font-family: PingFangSC;
				font-size: 24rpx;
				font-weight: 400;
				color: #999999;
				display: flex;
				flex-direction: column;
				align-items: center;
				width: 50%;

				.top {
					font-size: 36rpx;
					padding-bottom: 20rpx;
				}

				.bottom {
					display: flex;
					position: relative;

					.icon {
						position: absolute;
						top: 0;
						right: -46rpx;
					}

					.img-box {
						width: 40rpx;
						height: 30rpx;
						margin-top: 2rpx;

						image {
							width: 30rpx;
							height: 30rpx;
							display: block;
						}
					}
				}

			}
		}

	}
	
	.bh-flex {
		justify-content: space-between;
		background: #fff;
		padding: 40rpx;
		.row {
			text-align: center;
			font-size: 24rpx;
			color: #999;
			.top {
				color: #333;
				font-size: 36rpx;
				margin-bottom: 10rpx;
				text {
					margin-left: 4rpx;
					color: #999;
					font-size: 24rpx;
				}
			}
		}
	}

	.card-second {
		background: linear-gradient(to bottom, #dfeeff 0%, #FFFFFF 100%);
		padding: 36rpx;
		padding-bottom: 10rpx;
		border-radius: 12rpx;

		.left {
			// width: 290rpx;
			border-bottom: 2rpx solid #CDE4FF;
			padding-bottom: 30rpx;
			.item {
				display: flex;
				align-items: center;
				color: #333;
				font-size: 28rpx;
				.top {
					margin-left: 10rpx;
				}
			}
			image {
				width: 32rpx;
				margin-right: 10rpx;
			}
		}

		.right {
			
			.line {
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 30rpx 0;
			}
			.item {
				font-family: PingFangSC;
				font-size: 24rpx;
				font-weight: 400;
				color: #333;
				display: flex;
				flex-direction: column;
				align-items: center;
				width: 230rpx;
			
				.top {
					font-family: PingFangSC;
					font-size: 36rpx;
					margin-bottom: 20rpx;
				}
			
				.bottom {
					display: flex;
			
					.img {
						width: 26rpx;
						height: 26rpx;
						display: block;
						margin: 6rpx 10rpx 0 0;
					}
				}
			}
		}

		
	}

	.card-serd {
		background: #FFFFFF;
		padding: 36rpx 0rpx;
		width: calc(100vw - 60rpx);
		border-radius: 12rpx;
		display: flex;
		flex-direction: column;

		.line {
			display: flex;
			justify-content: space-around;
		}

		.serd-item {
			font-family: PingFangSC;
			font-size: 24rpx;
			font-weight: 400;
			color: #999999;
			display: flex;
			flex-direction: column;
			align-items: center;
			width: 230rpx;

			.top {
				font-family: PingFangSC;
				font-size: 36rpx;
				margin-bottom: 20rpx;
			}
		}
	}
</style>