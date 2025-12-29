<template>
	<view class="page">
		<u-navbar title="工作台" bgColor="#ffffff" :leftIconSize="0" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'36rpx'}"></u-navbar>
		<u-swiper :list="swiplist" :height="400"></u-swiper>
		<view class="desk-title">
			<view class="h2">
				工作台
			</view>
			<view class="h7">
				欢迎使用货柜辅助系统
			</view>
			<view class="h7">
				开启智能化零售时代
			</view>
			<view class="line"></view>
		</view>
		<view class="desk-two">
			<view class="one" @click="viewContainer">
				<view class="txt">
					<view class="name">我的货柜</view>
					<view class="name mini">查看/列表</view>
				</view>
				<image src="../static/desk/top-l.svg" mode="widthFix"></image>
			</view>
			<view class="one r" @click="handleScan">
				<view class="txt">
					<view class="name">货柜补货</view>
					<view class="name mini">扫码/补货</view>
				</view>
				<image src="../static/desk/top-r.svg" mode="widthFix"></image>
			</view>
		</view>
		<view class="data-box">
			<view class="l-label l1">
				<text>账号</text>
				<text>管理</text>
			</view>
			<view class="desk-item  r1" v-for="(item, index) in deskList1" :key="index" @click="toHand(item.src, item.type)">
				<view class="img">
					<image :src="`../static/desk/desk-${item.icon}.svg`" mode="widthFix"></image>
				</view>
				<view class="txt">
					{{ item.label }}
				</view>
			</view>
		</view>
		<view class="data-box">
			<view class="l-label l2">
				<text>点位</text>
				<text>商品</text>
			</view>
			<view class="desk-item  r2" v-for="(item, index) in deskList2" :key="index" @click="toHand(item.src, item.type)">
				<view class="img">
					<image :src="`../static/desk/desk-${item.icon}.svg`" mode="widthFix"></image>
				</view>
				<view class="txt">
					{{ item.label }}
				</view>
			</view>
		</view>
		<view class="data-box">
			<view class="l-label l3">
				<text>订单</text>
				<text>消息</text>
			</view>
			<view class="desk-item r3" v-for="(item, index) in deskList3" :key="index" @click="toHand(item.src, item.type)">
				<view class="img">
					<image :src="`../static/desk/desk-${item.icon}.svg`" mode="widthFix"></image>
				</view>
				<view class="txt">
					{{ item.label }}
				</view>
			</view>
		</view>
		<view class="data-box">
			<view class="l-label l4">
				<text>资金</text>
				<text>钱包</text>
			</view>
			<view class="desk-item r4" v-for="(item, index) in deskList4" :key="index" @click="toHand(item.src, item.type)">
				<view class="img">
					<image :src="`../static/desk/desk-${item.icon}.svg`" mode="widthFix"></image>
				</view>
				<view class="txt">
					{{ item.label }}
				</view>
			</view>
		</view>
		<MyTabBar :tIndex="1" :dot="m_dot" />
	</view>
</template>

<script>
	import {
		mapGetters
	} from 'vuex'
	import MyTabBar from "@/components/my-tabbar.vue"
	import {
		scanViewContainer,
	} from '@/api/scan';
	import { SHARE_APP_PARAMS } from "@/common/util/constants"
	import newsMixin from '@/common/mixin/Mixin-staff-news.js'
	
	export default {
		components: {
			MyTabBar
		},
		onShow() {
			if (!this.token) {
			} else {
				const user = uni.getStorageSync('login_user_info')
				this.master = user.master
				if (!this.master) {
					this.deskList1 = this.deskList1.filter(item => item.icon != 'sub')
				}
				this.Mixin_staff_news()
			}
			
		},
		mounted() {
			this.loginRole = uni.getStorageSync('loginRole')
			
			if (this.loginRole == 'site') {
				this.deskList1.shift()
			}
		},
		mixins: [newsMixin],
		data() {
			return {
				loginRole: 'staff',
				master: false,
				swiplist: [
					'https://hge.lcllq.com/profile/upload/2025/12/04/desk_bg_20251204143631A007.png'
					// 'https://hge.lcllq.com/profile/upload/2025/09/04/desk_bg_20250904163110A002.jpg',
					// 'https://hge.lcllq.com/profile/upload/2025/06/27/banner_20250627173929A001.png'
				],
				deskList1: [
					{ label: '网点管理', icon: 'wd', src: 'commonSub/site-manage/site-list' },
					{ label: '员工管理', icon: 'yg', src: 'commonSub/staff/staff' },
					{ label: '子账户管理', icon: 'sub', src: 'commonSub/sub-acconut/sub-list' },
					// { label: '人工客服', icon: 'server-fill', src: '' },
				],
				deskList2: [
					{ label: '点位管理', icon: 'dw', src: 'commonSub/location-manage/location-list' },
					{ label: '商品模板', icon: 'spmb', src: 'commonSub/productTemp-manage/productTemp-list' },
					{ label: '查看商品', icon: 'cksp', src: 'commonSub/product/viewProduct' },
					{ label: '批量换商品', icon: 'plhsp', src: 'commonSub/update-product/update-product' },
				],
				deskList3: [
					{ label: '订单管理', icon: 'dd', src: 'commonSub/order/index' },
					{ label: '消息通知', icon: 'xx', src: 'commonSub/msg/index' },
					{ label: '图表统计', icon: 'chart', src: 'pageSub/statitic/sell-transaction' },
				],
				deskList4: [
					{ label: '资金管理', icon: 'zj', src: 'commonSub/cash/cash' },
					{ label: '钱包流水', icon: 'qbls', src: 'commonSub/wallet/wallet', type: 'wallet' },
					{ label: '钱包查询', icon: 'qbcx', src: 'commonSub/wallet-inquire/wallet-inquire' },
					{ label: '提现记录', icon: 'txjl', src: 'commonSub/wallet/wallet', type: 'withdrawal' },
				],
				
			}
		},
		computed: {
			...mapGetters(['token'])
		},
		methods: {
			//转发分享的回调
			onShareAppMessage(e) {
				return SHARE_APP_PARAMS
			},
			toHand(src, type) {
				if(!src) return
				if (src == 'pages/index/index') {
					uni.switchTab({
						url: src
					})
					return 
				}
				if (type == 'withdrawal' || type == 'wallet') {
					uni.navigateTo({
						url: `${src}?type=${type}`
					})
					return
				}
				uni.navigateTo({
					url: src
				})
			},
			viewContainer() {
				uni.navigateTo({
					url: 'pageSub/my-container/my-container'
				})
			},
			handleScan() {
				uni.navigateTo({
					url: 'commonSub/replenish-goods/replenish-goods'
				})
			},
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		background: #fff;
		letter-spacing: 2rpx;
		.desk-title {
			color: #fff;
			position: absolute;
			top: 260rpx;
			left: 50rpx;
			.h2 {
				font-size: 50rpx;
				margin-bottom: 10rpx;
				letter-spacing: 4rpx;
			}
			.h7 {
				font-size: 20rpx;
				letter-spacing: 2rpx;
				color: #f5f5f5;
			}
		}
		.desk-two {
			display: flex;
			justify-content: space-between;
			margin: -70rpx 0 40rpx 0;
			padding: 0 40rpx;
			position: relative;
			z-index: 2;
			.one {
				width: calc(50% - 55rpx);
				padding: 10rpx 10rpx 10rpx 30rpx;
				background: linear-gradient(180deg, #F8FFFE 70%, #2F99E6 100%);

				
				border-radius: 14rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				height: 130rpx;
				image {
					width: 120rpx;
				}
				.txt {
					.name {
						color: #0582C1;
					}
					.mini {
						font-size: 24rpx;
						color: #34AAFF;
					}
				}
			}
			.one.r {
				// background: linear-gradient(180deg, #FCFDFF 0%, #DFEEFF 100%);
				background: linear-gradient(180deg, #FCFDFF 70%, #FFA86A 100%);

				.txt {
					.name {
						color: #FF6A00;
					}
					.mini {
						color: #D58A54;
					}
				}
			}
		}
		
		.data-box {
			margin: 0 20rpx;
			margin-bottom: 20rpx;
			padding: 0 0 20rpx 0;
			display: grid;
			grid-template-columns: 1fr 1fr 1fr 1fr 1fr;
			row-gap: 30px;
			place-items: center;
			border-bottom: 2rpx solid #F3F3F3;
			&:last-of-type {
				border-bottom: none;
			}
			.l-label {
				display: flex;
				flex-direction: column;
				justify-content: center;
				align-items: center;
				width: 80rpx;
				height: 88rpx;
				padding: 0 20rpx;
				text-align: center;
				border-right: 2rpx solid #34AAFF;
				margin-right: 20rpx;
				letter-spacing: 2rpx;
				font-size: 32rpx;
			}
			.l-label.l1 {
				color: #B26B6B;
			}
			.l-label.l2 {
				color: #B28F6B;
			}
			.l-label.l3 {
				color: #8FB26B;
			}
			.l-label.l4 {
				color: #6B92B2;
			}
			.desk-item {
				display: flex;
				flex-direction: column;
				justify-content: center;
				align-items: center;
				.img {
					width: 100rpx;
					height: 100rpx;
					display: flex;
					justify-content: center;
					align-items: center;
					border-radius: 50%;
					background-color: #FAFAFA;
				}
				image {
					width: 40rpx;
				}
				.txt {
					font-size: 24rpx;
					margin-top: 8rpx;
					color: #666;
				}
			}
			.desk-item.r1 {
				.img { background-color: #FFF2F2;}
			}
			.desk-item.r2 {
				.img { background-color: #FFF5EB;}
			}
			.desk-item.r3 {
				.img { background-color: #F5FFEB;}
			}
			.desk-item.r4 {
				.img { background-color: #F2F9FF;}
			}
		}
	}
</style>