<template>
	<view class="page-content">
		<view class="counter-header">
			<view class="header-container-item">
				<view class="header-icon" @click="datetimeShow = true">
					<span style="max-width: none;">{{ formattedDate }}</span>
					<image src="../../static/img/chevron-left.svg"></image>
				</view>
				<view v-if="loginRole == 'agent'" class="header-icon" @click="onClickShow('siteId')">
					<span>{{ formattedSite }}</span>
					<image src="../../static/img/chevron-left.svg"></image>
				</view>
				<view class="header-icon" @click="onClickShow('locId')">
					<span>{{ formattedLoc }}</span>
					<image src="../../static/img/chevron-left.svg"></image>
				</view>
				<view class="header-icon" @click="onClickShow('orderStatus')">
					<span style="max-width: 80rpx;">{{ formattedStatus }}</span>
					<image src="../../static/img/chevron-left.svg"></image>
				</view>
			</view>

			<view class="total">共{{ total }}条</view>
		</view>

		<view class="item-list">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="dataList.length > 0">
					<OrderItem v-for="item in dataList" :key="item.orderId" :item="item" :statusData="statusData"
						@itemHand="onClickItem(item)"></OrderItem>
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
					<image
						:src="DiglogIcon.empty"
						mode="widthFix" style="width: 60vw"></image>
				</view>
			</mescroll-body>
		</view>

		<u-datetime-picker ref="datetimePicker" v-model="dateTime" :show="datetimeShow" mode="year-month"
			:visibleItemCount="6" :itemHeight="80" @cancel="datetimeShow = false" @confirm="onConfirmDate" />

		<u-action-sheet :show="show"
			:title="currentType == 'siteId' ? '全部网点' : currentType == 'locId' ? '全部点位' : '全部状态'" @close="show = false">
			<slot>
				<scroll-view scroll-y style="min-height: 160rpx; max-height: 60vh">
					<view class="my-sheet-item"
						:class="{ 'my-sheet-item-active': (currentType == 'siteId' ? currentPage.siteId : (currentType == 'locId' ? currentPage.locationId : currentPage.orderStatus)) == item.id }"
						v-for="(item, index) in pickerData" :key="index" @click="onConfirm(item)">
						{{ item.label }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
		<MyTabBar v-if="loginRole != 'staff'" :tIndex="3" :dot="m_dot" />
	</view>
</template>

<script>
	import {
		getOrderScopePageApi,
		getOrderStatusListApi
	} from '@/api/order.js';
	import {
		getSiteListApi
	} from '@/api/site.js';
	import {
		getLocationList
	} from '@/api/commonApi.js';
	import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';
	import OrderItem from '../components/record-item/order-item.vue';
	import MyTabBar from "@/components/my-tabbar.vue"

	import configService from '@/common/service/config.service.js';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	import newsMixin from '@/common/mixin/Mixin-staff-news.js'

	export default {
		mixins: [MescrollMixin, newsMixin],
		components: {
			OrderItem,
			MyTabBar
		},
		data() {
			return {
				loginRole: '',
				isFirst: true,
				total: 0,
				dateTime: '',
				currentPage: {
					siteId: '',
					locationId: '',
					orderStatus: '',
					createTimeS: '',
					createTimeE: ''
				},
				dataList: [],
				siteList: [],
				locList: [],
				statusData: [],
				refresherTriggered: false,
				isLoadingMore: false,
				datetimeShow: false,
				show: false,
				currentType: 'siteId',
				isCopy: false,
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onShow() {
			// this.dataList = [];
			this.loginRole = uni.getStorageSync('loginRole')
			this.Mixin_staff_news()
			// this.mescroll.triggerDownScroll();
		},
		onLoad(options) {
			const now = new Date();
			const year = now.getFullYear();
			const month = now.getMonth();
			const firstDay = new Date(year, month, 1, 0, 0, 0);
			this.dateTime = firstDay.getTime();

			this.getSiteList();
			this.getLocList();
			this.getStatusList();
		},
		computed: {
			formattedDate() {
				const date = new Date(this.dateTime);
				const year = date.getFullYear();
				const month = (date.getMonth() + 1).toString().padStart(2, '0');
				return `${year}年${month}月`;
			},
			formattedSite() {
				const id = this.currentPage.siteId;
				const result = this.siteList.find((item) => item.id === id);
				return result && id !== '' ? result.label : '网点';
			},
			formattedLoc() {
				const id = this.currentPage.locationId;
				const result = this.locList.find((item) => item.id === id);
				return result && id !== '' ? result.label : '点位';
			},
			formattedStatus() {
				const id = this.currentPage.orderStatus;
				const result = this.statusData.find((item) => item.id === id);
				return result && id !== '' ? result.label : '状态';
			},
			pickerData() {
				if (this.currentType === 'siteId') {
					return this.siteList;
				} else if (this.currentType === 'locId') {
					return this.locList;
				} else {
					return this.statusData;
				}
			}
		},
		methods: {
			async getSiteList() {
				try {
					const params = {
						pageNum: 1,
						pageSize: 9999
					};
					const res = await getSiteListApi(params);
					if (res.code == 200) {
						const data = res.data.map((item) => ({
							id: item.id,
							label: item.siteName
						}));
						this.siteList = [{
								id: '',
								label: '全部'
							},
							...data
						];
					}
				} catch (e) {}
			},
			async getLocList() {
				try {
					const params = {
						export: true,
						siteId: this.currentPage.siteId,
					};
					const res = await getLocationList(params);
					if (res.code == 200) {
						const data = res.data.map((item) => ({
							id: item.locationId,
							label: item.locationName
						}));
						this.locList = [{
								id: '',
								label: '全部'
							},
							...data
						];
					}
				} catch (e) {}
			},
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
				console.log(val);
				if (!val) return;
				this.currentType = val;
				this.show = true;
			},
			onChangeDateTime() {
				const date = new Date(this.dateTime);
				const year = date.getFullYear();
				const month = (date.getMonth() + 1).toString().padStart(2, '0');

				const firstDay = `${year}-${month}-01`;

				const lastDate = new Date(year, Number(month), 0);
				const lastDay = `${year}-${month}-${lastDate.getDate().toString().padStart(2, '0')}`;

				this.currentPage.createTimeS = firstDay;
				this.currentPage.createTimeE = lastDay;
			},
			onConfirmDate(val) {
				console.log('onConfirmDate', val);
				this.dataList = [];
				this.$nextTick(() => {
					this.mescroll.triggerDownScroll();
				})
				this.datetimeShow = false;
			},
			onConfirm(val) {
				console.log('val', val);
				const tyep = this.currentType;
				const id = val.id;

				if (tyep === 'siteId') {
					this.currentPage.siteId = id;
					this.currentPage.locationId = ''
					this.getLocList()
				} else if (tyep === 'locId') {
					this.currentPage.locationId = id;
				} else {
					this.currentPage.orderStatus = id;
				}
				this.dataList = [];
				this.mescroll.triggerDownScroll();
				this.show = false;
			},
			onClickItem(row) {
				console.log(row, this.statusData)
				if (this.isCopy) {
					this.isCopy = false;
					return;
				}
				uni.navigateTo({
					url: `./detail?orderId=${row.orderId}&qrCode${row.qrCode}`,
				});
			},
			onChangeStatus(type) {
				const result = this.statusData.find((item) => item.id === type + '');
				return result ? result.label : '';
			},
			async upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = 20; // 页长, 默认每页10条
				this.onChangeDateTime();

				const params = {
					pageNum: pageNum,
					pageSize: pageSize,
					...this.currentPage
				};
				let _result = [];
				_result = await getOrderScopePageApi(params);
				// 接口返回的当前页数据列表 (数组)
				let curPageData = _result.data || [];
				curPageData.forEach(item => {
					const names = item.productDetails.map(p => p.productName).join(', ');
					let _imgArr = []
					item.productDetails.forEach(cell => {
						if (Array.isArray(cell.albumPics)) {
							_imgArr = cell.albumPics
						} else {
							_imgArr = cell.albumPics.split(',') || []
						}
					})
					item.albumPics = _imgArr.map(img => {
						return configService.apiUrl + '/prod-api' + img
					})
					item.products = names
				})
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
		height: calc(100vh - 80rpx);
		background-color: #fafafa;
		font-size: 28rpx;
		color: #222;
		padding: 20rpx;
		padding-top: 70rpx;
		font-family: PingFangSC;

		.item-list {
			background-color: #fafafa;
		}

		.counter-header {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			z-index: 10;
			font-size: 14px;
			background-color: #fafafa;
			padding: 20rpx;
			color: #7b7b7b;
			display: flex;
			justify-content: space-between;

			.header-container-item {
				display: flex;
				flex-wrap: wrap;

				.header-icon {
					display: flex;
					white-space: nowrap;
					margin-right: 10rpx;

					span {
						display: inline-block;
						margin-right: 2rpx;
						max-width: 80rpx;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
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