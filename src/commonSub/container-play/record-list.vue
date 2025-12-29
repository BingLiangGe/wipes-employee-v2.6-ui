<template>
	<view class="page-content">
		<view class="uNav">
			<u-navbar ref="uNav" :title="title" bgColor="#ffffff" :autoBack="true" :placeholder="true"
				:titleStyle="{ color: '#333333','font-size' :'32rpx'}" leftIconSize="20px"></u-navbar>
		</view>
		<view class="counter-header" :style="{'top':  topHeight + 'px'}">
			<view class="header-container-item">
				<view v-if="recordTy == 'sm'" class="header-icon" @click="onClickShow('orderStatus')">
					<span>{{ formattedStatus }}</span>
					<image src="../../static/img/chevron-left.svg"></image>
				</view>
			</view>

			<view class="total">近30天 <text style="padding: 0 10rpx;"></text> 共{{ total }}条</view>
		</view>

		<view class="item-list">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="dataList.length > 0">
					<OrderItem v-if="recordTy == 'sm'" v-for="item in dataList" :key="item.orderId" :item="item"
						:statusData="statusData" @itemHand="onClickItem(item)" />
					<BhItem v-if="recordTy == 'bh'" v-for="(item, index) in dataList" :key="item.maintainId" :item="item" :num="total - index" />
					<QhItem v-if="recordTy == 'qh'" v-for="(item, index) in dataList" :key="item.orderId" :item="item" :num="total - index" />
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
					<image
						:src="DiglogIcon.empty"
						mode="widthFix" style="width: 60vw"></image>
				</view>
			</mescroll-body>
		</view>

		<u-action-sheet :show="show" :title="'全部状态'" @close="show = false">
			<slot>
				<scroll-view scroll-y style="min-height: 160rpx; max-height: 60vh">
					<view class="my-sheet-item" :class="{ 'my-sheet-item-active': currentPage.orderStatus == item.id }"
						v-for="(item, index) in pickerData" :key="index" @click="onConfirm(item)">
						{{ item.label }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
	</view>
</template>

<script>
	import {
		getOrderScopePageApi,
		getOrderStatusListApi
	} from '@/api/order.js';
	
	import {
		maintainList,
		takeDeliveryList
	} from '@/api/commonApi.js';

	import dayjs from 'dayjs';

	import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';
	import OrderItem from '../components/record-item/order-item.vue';
	import BhItem from '../components/record-item/bh-item.vue';
	import QhItem from '../components/record-item/qh-item.vue';
	import configService from '@/common/service/config.service.js';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	
	export default {
		mixins: [MescrollMixin],
		components: {
			OrderItem,
			BhItem,
			QhItem,
		},
		data() {
			return {
				title: '货柜记录',
				loginRole: '',
				isFirst: true,
				total: 0,
				dateTime: '',
				currentPage: {
					orderStatus: '',
					createTimeS: '',
					createTimeE: '',
					containerId: '',
				},
				dataList: [],
				statusData: [],
				refresherTriggered: false,
				isLoadingMore: false,
				show: false,
				currentType: '',
				isCopy: false,
				topHeight: 0,
				recordTy: '',
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onShow() {
			// this.dataList = [];
			this.loginRole = uni.getStorageSync('loginRole')
			// this.mescroll.triggerDownScroll();
		},
		onLoad(options) {
			console.log('onLoad');
			if (options) {
				this.currentPage.containerId = options.containerId
				this.recordTy = options.recordTy
			}
			// 进30天 日期
			this.currentPage.createTimeS = dayjs().subtract(30, 'day').format('YYYY-MM-DD')
			this.currentPage.createTimeE = dayjs().format('YYYY-MM-DD')



			this.$nextTick(() => {
				const query = uni.createSelectorQuery().in(this);
				query.select('.uNav').boundingClientRect(data => {
					if (data) {
						// data.height 就是元素的高度
						this.topHeight = data.height
					}
				}).exec();
			});
		},
		computed: {
			formattedStatus() {
				const id = this.currentPage.orderStatus;
				const result = this.statusData.find((item) => item.id === id);
				return result && id !== '' ? result.label : '全部状态';
			},
			pickerData() {
				return this.statusData;
			}
		},
		methods: {
			async getStatusList() {
				try {
					const res = await getOrderStatusListApi();
					if (res.code == 200) {
						const data = res.data.map((item) => ({
							id: item.dictValue,
							label: item.dictLabel
						}));
						this.statusData = [{
								id: '',
								label: '全部'
							},
							...data
						];
					}
					return '';
				} catch (e) {
					return '';
				}
			},
			//查看
			onClickShow(val) {
				if (!val) return;
				this.currentType = val;
				this.show = true;
			},

			onConfirmDate(val) {
				this.dataList = [];
				this.mescroll.triggerDownScroll();
				this.datetimeShow = false;
			},
			onConfirm(val) {
				const tyep = this.currentType;
				const id = val.id;

				this.currentPage.orderStatus = id;
				this.dataList = [];
				this.mescroll.triggerDownScroll();
				this.show = false;
			},

			onClickItem(row) {
				if (this.isCopy) {
					this.isCopy = false;
					return;
				}
				uni.navigateTo({
					url: `commonSub/order/detail?orderId=${row.orderId}&qrCode${row.qrCode}`,
					success: (res) => {
						res.eventChannel.emit('passOrderDetail', {
							status: this.statusData
						});
					}
				});
			},

			async upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = 20; // 页长, 默认每页10条

				const params = {
					pageNum: pageNum,
					pageSize: pageSize,
					orderFields: ['startTime'],
					orderDesc: true,
					...this.currentPage
				};
				let _result = [];
				let curPageData = [];
				switch (this.recordTy) {
					case 'sm':
						this.title = '售卖记录'
						this.getStatusList();
						_result = await getOrderScopePageApi(params);
						// 接口返回的当前页数据列表 (数组)
						curPageData = _result.data || [];
						// 商品结构显示
						curPageData.forEach(item => {
							if (item.productDetails) {
								const names = item.productDetails.map(p => p.productName).join(', ');
								item.products = names
								let _imgArr = []
								item.productDetails.forEach(cell => {
									if(Array.isArray(cell.albumPics)) {
										_imgArr = cell.albumPics
									} else {
										_imgArr = cell.albumPics.split(',') || []
									}
								})
								item.albumPics = _imgArr.map(img => {
									return configService.apiUrl + '/prod-api' + img
								})
							}
						})
						break;
					case 'bh':
						this.title = '补货记录'
						_result = await maintainList(params);
						// 接口返回的当前页数据列表 (数组)
						curPageData = _result.data || [];
						break;
					case 'qh':
						this.title = '取货记录'
						_result = await takeDeliveryList(params);
						// 接口返回的当前页数据列表 (数组)
						curPageData = _result.data || [];
						break;
				}
				
				// 接口返回的当前页数据长度
				let curPageLen = curPageData.length;

				// 接口返回的总数据量
				this.total = _result.total;

				//设置列表数据
				if (page.num == 1) this.dataList = []; //如果是第一页需手动置空列表
				this.dataList = this.dataList.concat(curPageData); //追加新数据
				// 请求成功,隐藏加载状态
				//方法一(推荐): 后台接口有返回列表的总数据量 total
				this.mescroll.endBySize(pageSize, this.total);
			}
		}
	};
</script>

<style lang="scss" scoped>
	.gray {
		color: #999999;
	}

	.orange {
		font-size: 16px;
		color: #ff6a00;
	}

	.page-content {
		height: 100vh;
		background-color: #fafafa;
		font-size: 28rpx;
		color: #222;
		font-family: PingFangSC;

		.item-list {
			background-color: #fafafa;
			padding: 0 20rpx;
			padding-top: 80rpx;
		}

		.counter-header {
			font-size: 14px;
			background-color: #fafafa;
			padding: 20rpx;
			width: calc(100vw - 40rpx);
			color: #7b7b7b;
			display: flex;
			justify-content: space-between;
			position: fixed;
			z-index: 2;

			.header-container-item {
				display: flex;

				.header-icon {
					display: flex;
					margin-right: 24rpx;

					span {
						margin-right: 4rpx;
					}
				}
			}
		}


	}

	image {
		width: 36rpx;
		height: 36rpx;
	}

	::deep .u-button--normal {
		padding: none !important;
	}
</style>