<template>
	<view class="page">
		<u-navbar :title="navTit" bgColor="#ff6b00" :leftIconSize="0" :placeholder="true"
			:titleStyle="{ color: '#fff', 'font-size': '36rpx' }"></u-navbar>
		<view class="top-bg">
			<image src="../../static/img/top-bg.png" mode="widthFix"></image>
		</view>
		
		<view v-if="loginRole == 'agent'" class="data-box top-data-box" style="padding-bottom: 20rpx;">
			<view class="title-box" style="margin-bottom: 70rpx;">
				<view class="left-box" style="padding-left: 10rpx;">
					<view style="font-size: 36rpx;">{{ '收益看板' }}</view>
					<view class="img-box">
						<image src="../../static/employee/bh.svg" style="width: 30rpx;margin-top: -10rpx;" mode="widthFix"></image>
					</view>
				</view>
				<view class="right-box" @click="handleTradeClick">
					<view>详情</view>
					<view class="img-box">
						<image src="../../static/employee/cash-right.png"></image>
					</view>
				</view>
			</view>
			<view class="row row1">
				<view class="item item1">
					<view class="t" style="font-size: 30rpx;margin-top: 2rpx;color: #000;">今日收益(元)</view>
					<view class="b">
						{{ main.earnAmount || '0.00' }}
					</view>
				</view>
				<view class="item item2">
					<view class="t">今日订单</view>
					<view class="b">
						{{ main.orderTotal || 0 }}
					</view>
				</view>
			</view>
			<view class="row row2">
				<view class="item item1">
					<view class="t">本月收益(元)</view>
					<view class="b">
						{{ main.monthEarnAmount || '0.00' }}
					</view>
				</view>
				<view class="item item2">
					<view class="t">本月订单</view>
					<view class="b">
						{{ main.monthOrderTotal || 0 }}
					</view>
				</view>
			</view>
		</view>
		<view v-if="loginRole == 'site'" class="data-box top-data-box">
			<view class="title-box" style="margin-bottom: 70rpx;">
				<view class="left-box" style="padding-left: 10rpx;">
					<view style="font-size: 36rpx;">{{ '收益看板' }}</view>
					<view class="img-box">
						<image src="../../static/employee/bh.svg" style="width: 30rpx;margin-top: -10rpx;" mode="widthFix"></image>
					</view>
				</view>
				<view class="right-box" @click="handleTradeClick">
					<view>详情</view>
					<view class="img-box">
						<image src="../../static/employee/cash-right.png"></image>
					</view>
				</view>
			</view>
			<view class="row row1">
				<view class="item item1">
					<view class="t" style="font-size: 30rpx;margin-top: 2rpx;color: #000">今日收益(元)</view>
					<view class="b">
						{{ siteMain.todayEarn || '0.00' }}
					</view>
				</view>
				<view class="item item2">
					<view class="t">今日订单</view>
					<view class="b">
						{{ main.orderTotal || 0 }}
					</view>
				</view>
			</view>
			<view class="row row2">
				<view class="item item1">
					<view class="t">本月收益(元)</view>
					<view class="b">
						{{ siteMain.monthEarnAmount || '0.00' }}
					</view>
				</view>
				<view style="width: 2rpx; height: 100rpx; background: #efefef"></view>
				<view class="item item2">
					<view class="t">本月订单</view>
					<view class="b">
						{{ main.monthOrderTotal || 0 }}
					</view>
				</view>
			</view>
		</view>
		<view class="wrap-box">
			<view class="tabs" style="display: flex; justify-content: center;margin-bottom: 20rpx;padding-top: 10rpx;">
				<u-tabs :list="tabsArr" :current="current" @change="tabsChange" lineHeight="4rpx" lineWidth="144rpx"
					lineColor="#FFA234" :itemStyle="{ width: '220rpx', height: '80rpx', padding: '0 16rpx' }"
					:inactiveStyle="{ color: '#999' }" :activeStyle="{ color: '#333' }"></u-tabs>
			</view>
			<view v-if="current == 0" class="data-box">
				<view class="title-box inner" @click="onGoto(0)">
					<view class="left-box">
						<view>货柜总数 {{ main.total || 0 }}</view>
					</view>
					<view class="right-box">
						<view class="img-box">
							<image src="../../static/employee/cash-right.png"></image>
						</view>
					</view>
				</view>
				<view class="data-scale-list">
					<view class="scale-item" v-for="(item, index) in scaleList" :key="index">
						<view class="scale-row" @click="viewContainer(item.num, item.tag)">
							<view class="label">{{ item.label }}</view>
							<u-line-progress :percentage="item.cent" :activeColor="item.ac || '#FFA234'"
								:showText="false"></u-line-progress>
							<view class="scale">{{ item.scale }}</view>
							<view class="num" :style="{ color: item.ac || '#FFA234' }">{{ item.num }}</view>
						</view>
					</view>
				</view>
			</view>
			<view v-if="current == 1" class="data-box">
				<view class="title-box inner" @click="onGoto(1)">
					<view class="left-box">
						<view v-if="loginRole == 'agent'">网点总数 {{ main.siteTotal || 0 }}</view>
						<view v-else>点位员工</view>
					</view>
					<view v-if="loginRole == 'agent'" class="right-box">
						<view class="img-box">
							<image src="../../static/employee/cash-right.png"></image>
						</view>
					</view>
				</view>
				<view class="data-site">
					<!-- <l-echart ref="chartRef" @finished="init" /> -->
					<view class="point-num" @click="viewPage('commonSub/location-manage/location-list')">
						<view class="num">
							{{ main.locationTotal || 0 }}
						</view>
						<!-- <view class="label">点位数</view> -->
						<image src="../../static/img/echart_l.svg" mode="widthFix"></image>
						<view class="bot_num">
							<view class="point"></view>
							<view class="txt">点位数：</view>
							<view class="n">{{ main.locationTotal || 0 }}</view>
						</view>
					</view>
					<view class="point-num mini" @click="viewPage('commonSub/staff/staff')">
						<view class="num">
							{{ main.staffTotal || 0 }}
						</view>
						<!-- <view class="label">员工数</view> -->
						<image src="../../static/img/echart_r.svg" mode="widthFix"></image>
						<view class="bot_num">
							<view class="point r"></view>
							<view class="txt">员工数：</view>
							<view class="n r">{{ main.staffTotal || 0 }}</view>
						</view>
					</view>
				</view>
			</view>
			<view v-if="current == 2" class="data-box bh">
			<view class="title-box inner" @click="onGoto(2)">
				<view class="left-box">
					<view>补货点位数 {{ bhData.locationNums || 0 }}</view>
				</view>
				<view class="right-box">
					<view class="img-box">
						<image src="../../static/employee/cash-right.png"></image>
					</view>
				</view>
			</view>
			<view class="data-bh">
				<view class="row row1">
					<view class="item" @click="viewRestock(1, bhData.productNums)">
						{{ bhData.productNums || 0 }}
						<view class="b">
							可补商品
						</view>
					</view>
					<view class="item" @click="viewRestock(10, bhData.containerNums, 'cab')">
						{{ bhData.containerNums || 0 }}
						<view class="b">
							可补货柜
						</view>
					</view>
				</view>
				<view class="row row2">
					<view class="item" @click="viewRestock(1, bhData.withoutContainerNums, 'cab')">
						{{ bhData.withoutContainerNums || 0 }}
						<view class="b">
							<image src='../../static/img/waring-icon.png' mode="widthFix" />
							无货货柜
						</view>
					</view>
					<view class="item" @click="viewRestock(2, bhData.lackContainerNums, 'cab')">
						{{ bhData.lackContainerNums || 0 }}
						<view class="b">
							<image src='../../static/img/waring-icon.png' mode="widthFix" />
							缺货货柜
						</view>
					</view>
				</view>
				<view class="row row3">
					<view class="item">
						{{ bhData.todayFillCargoNums || 0 }}
						<view class="b">今日补货数</view>
					</view>
					<view class="item">
						{{ bhData.todayProductNums || 0 }}
						<view class="b">今日补货商品数</view>
					</view>
					<view class="item">
						{{ bhData.totalFillCargoNums || 0 }}
						<view class="b">总补货数</view>
					</view>
					<view class="item">
						{{ bhData.totalProductNums || 0 }}
						<view class="b">总补货商品数</view>
					</view>
				</view>
			</view>
		</view>
		</view>
		<MyTabBar :tIndex="0" :dot="dot" />
		<i-loading ref="iLoading" />
	</view>
</template>

<script>
	import {
		mapGetters
	} from 'vuex';
	import MyTabBar from '@/components/my-tabbar.vue';
	import {
		indexRestockData
	} from '@/api/scan.js';
	import {
		getMainData,
		unread
	} from '@/api/commonApi.js'
	import {
		getEarnDashboard
	} from '@/api/statitic';
	// import * as echarts from '@/uni_modules/lime-echart/static/echarts.min'

	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		components: {
			MyTabBar
		},
		created() {
			uni.hideTabBar()
			this.loginRole = uni.getStorageSync('loginRole')
			
			if (this.loginRole == 'agent' || this.loginRole == 'site') {

				if (this.token) {
					this.loadData()
				}
				uni.hideTabBar()
			}
		},
		onShow() {

		},
		computed: {
			...mapGetters(['token'])
		},
		onPullDownRefresh() {
			this.loadData()
		},
		mounted() {},
		data() {
			return {
				cabinetnum: 0,
				dot: 0,
				main: {},
				bhData: {},
				siteMain: {},
				loginRole: '',
				current: 0,
				tabsArr: [{
						name: '货柜看板'
					},
					{
						name: '网点看板'
					},
					{
						name: '补货看板'
					}
				],
				navTit: '看板',
				scaleList: [{
						label: '在线',
						scale: '0%',
						num: '0',
						ac: '#84BDFF',
						tag: 'online'
					},
					{
						label: '离线',
						scale: '0%',
						num: '0',
						tag: 'offline'
					},
					{
						label: '缺货',
						scale: '0%',
						num: '0',
						tag: 'qh'
					},
					{
						label: '无货',
						scale: '0%',
						num: '0',
						tag: 'wh'
					},
					{
						label: '低电',
						scale: '0%',
						num: '0',
						tag: 'lowVolt'
					},
					{
						label: '异常',
						scale: '0%',
						num: '0',
						tag: 'yc'
					}
				],
			};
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
				uni.navigateTo({
					url: `/pageSub/restock-list/restock-list?tag=${t}&f=${f}`
				})
			},
			viewContainer(num, f) {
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
					url: `/pageSub/my-container/my-container?f=${f}`
				})
			},
			loadData() {
				unread().then(res => {
					this.dot = res.data > 0
				})
				this.loginRole = uni.getStorageSync('loginRole')
				if (this.loginRole == 'agent') {
					this.navTit = '代理商看板'
				} else {
					this.navTit = '网点看板'
				}
				this.$refs.iLoading.iShow && this.$refs.iLoading.iShow()
				if (this.loginRole == 'site') {
					getEarnDashboard().then(res => {
						this.siteMain = res.data;
					});
				}
				indexRestockData().then(res => {
					this.bhData = res.data;
				});
				getMainData().then(res => {
						this.main = res.data
						const {
							onlineTotal,
							onlineCent,
							offlineCent,
							offlineTotal,
							noLackCent,
							noLackTotal,
							lackCent,
							lackTotal,
							noneCent,
							noneTotal,
							lowBattleCent,
							lowBattleTotal,
							errorCent,
							errorTotal,
							locationTotal,
							staffTotal
						} = this.main;

						this.scaleList[0].scale = onlineCent + '%';
						this.scaleList[0].num = onlineTotal;
						this.scaleList[0].cent = onlineCent;

						this.scaleList[1].scale = offlineCent + '%';
						this.scaleList[1].num = offlineTotal;
						this.scaleList[1].cent = offlineCent;


						this.scaleList[2].scale = lackCent + '%';
						this.scaleList[2].num = lackTotal;
						this.scaleList[2].cent = lackCent;

						this.scaleList[3].scale = noneCent + '%';
						this.scaleList[3].num = noneTotal;
						this.scaleList[3].cent = noneCent;

						this.scaleList[4].scale = lowBattleCent + '%';
						this.scaleList[4].num = lowBattleTotal;
						this.scaleList[4].cent = lowBattleCent;

						this.scaleList[5].scale = errorCent + '%';
						this.scaleList[5].num = errorTotal;
						this.scaleList[5].cent = errorCent;
						
						
					})
					.finally(() => {
						this.$refs.iLoading.iHide && this.$refs.iLoading.iHide();
					}).catch(err => {
						this.$refs.iLoading.iHide && this.$refs.iLoading.iHide();
					});
			},
			tabsChange(e) {
				this.current = e.index;
				this.loginRole = uni.getStorageSync('loginRole');
			},
			showPageHand() {},
			handleTradeClick() {
				if (!this.token) {
					uni.hideTabBar()
					this.showLogin = true
					return
				}
				uni.navigateTo({
					url: 'pageSub/statitic/sell-transaction'
				});
			},
			viewPage(url) {
				uni.navigateTo({
					url
				});
			},
			onGoto(type) {
				if (type == 0) {
					uni.navigateTo({
						url: 'pageSub/my-container/my-container'
					});
				} else if (type == 1) {
					if (this.loginRole == 'site') return
					uni.navigateTo({
						url: 'commonSub/site-manage/site-list'
					});
				} else {
					uni.navigateTo({
						url: 'pageSub/replenishmentPoint/replenishmentPoint'
					});
				}
			}
		}
	};
</script>

<style lang="scss" scoped>
	.page {
		padding: 0 30rpx 0rpx 30rpx;
		color: #333;
		letter-spacing: 2rpx;
		
		.top-bg {
			image {
				width: 100vw;
				position: absolute;
				top: 0;
				left: 0;
				z-index: 0;
			}
		}

		::v-deep {
			.u-tabs__wrapper__nav__item__text {
				font-size: 34rpx !important;
			}

			.u-line-progress {
				margin-top: 12rpx;
				border-radius: 4px !important;

				.u-line-progress__background {
					height: 8px !important;
					border-radius: 4px !important;
				}

				.u-line-progress__line {
					height: 8px !important;
					border-radius: 4px !important;
				}
			}
		}

		background: #fafafa;

		.data-scale-list {
			.scale-item {
				display: flex;
				align-items: center;
				height: 80rpx;

				.scale-row {
					display: grid;
					grid-template-columns: 90rpx 48vw 44px 40px;
					row-gap: 20px;
					column-gap: 10px;
					font-size: 26rpx;
					color: #999;

					.scale {
						text-align: center;
					}

					.label {
						color: #666;
					}

					.num {}
				}
			}
		}

		.data-site {
			padding: 40rpx 0 80rpx 0;
			// height: 240px;
			display: flex;
			justify-content: space-around;
			align-items: flex-end;

			.point-num {
				display: flex;
				justify-content: center;
				align-items: center;
				flex-direction: column;
				width: 34vw;
				height: 34vw;
				border-radius: 50%;
				// background-color: rgba(255, 117, 1, 0.4);
				position: relative;

				.label {
					margin-top: 10rpx;
					font-size: 26rpx;
					color: #999;
				}
				.num {
					position: absolute;
					top: 50%;
					left: 50%;
					transform: translate(-50%, -50%);
					z-index: 2;
					color: #FAFAFA;
					font-size: 50rpx;
					// font-weight: bold;
				}
				.bot_num {
					display: flex;
					width: 100%;
					position: absolute;
					top: 110%;
					justify-content: center;
					align-items: center;
					font-size: 28rpx;
					.point {
						width: 20rpx;
						height: 20rpx;
						border-radius: 50%;
						background-color: #FF6A00;
						margin-right: 10rpx;
					}
					.point.r {
						background-color: #0075FF
					}
					.n {
						color: #FF6A00;
					}
					.n.r {
						color: #0075FF;
					}
				}
				image {
					width: 100%;
				}
			}

			.point-num.mini {
				// width: 30vw;
				// height: 30vw;
				margin-left: 20rpx;
			}
		}

		.data-bh {
			.row {
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 30rpx 100rpx;

				.item {
					display: flex;
					flex-direction: column;
					align-items: center;
					justify-content: center;
					font-size: 28rpx;
					color: #333;
					font-weight: bold;

					.b {
						font-size: 24rpx;
						color: #999;
						margin-top: 10rpx;
						font-weight: normal;
					}
				}
			}

			.row1 {
				border-bottom: 2rpx solid #efefef;
			}

			.row2 {
				padding: 30rpx 84rpx;

				.item .b {
					display: flex;
					align-items: center;
					color: #FF6A00;

					image {
						width: 26rpx;
						margin-right: 10rpx;
					}
				}
			}

			.row3 {
				background-color: #FAFAFA;
				padding: 40rpx 20rpx;
				justify-content: space-between;

				.b {
					font-size: 20rpx;
				}
			}
		}
	}
</style>