<template>
	<view class="page-content">
		<view class="search" style="margin-bottom: 20rpx">
			<view class="search-search">
				<u-search v-model="searchTxt" :clearabled="true" :showAction="false" shape="square"
					searchIconSize="0" bgColor="#fff" searchIconColor="#666" @search="searchHand" @clear="clearSearch"
					placeholder="请输入货柜名称"></u-search>
				<view class="line"></view>
				<u-icon name="search" size="50" @click="searchHand(searchTxt)"></u-icon>
			</view>
			<view class="search-mian">
				<view class="main-left">
					<view v-if="loginRole == 'agent'" @click="handleSelect('site')" class="all-point">
						<view class="main-left-text">{{ siteName ? siteName : '全部网点' }}</view>
						<u-icon name="arrow-down" style="margin: 8rpx 0 0 4rpx"></u-icon>
					</view>
					<view @click="handleSelect('location')" class="all-point">
						<view class="main-left-text">{{ locationName ? locationName : '全部点位' }}</view>
						<u-icon name="arrow-down" style="margin: 8rpx 0 0 4rpx"></u-icon>
					</view>
					<view @click="handleSelect('status')" class="all-point">
						<view class="main-left-text">{{ formattedStatus }}</view>
						<u-icon name="arrow-down" style="margin: 8rpx 0 0 4rpx"></u-icon>
					</view>
				</view>
				<view class="total">共{{ totalSize }}条</view>
			</view>
		</view>
		<view class="item-list">
			<mescroll-body height="auto" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="pList.length > 0">
					<view class="view-item" v-for="(item, index) in pList" :key="index" @click="handleView(item)">
						
						<view class="line-2">
							<view class="left">
								<view class="line-2-1 row1" style="font-weight: bold">
									<view class="name" :style="{ 'max-width': !item.runtimeStatus ? '31vw': ' 56vw' }">
										{{ item.containerName }}
									</view>
									<view class="runtimeErr" v-if="!item.runtimeStatus">
										<view class="err">
											<!-- <image src="../../static/img/waring-icon.png" mode="widthFix"></image> -->
											{{ item.runtimeError }}
										</view>
									</view>
								</view>
								<view style="display: flex;align-items: center;font-size: 28rpx;margin-bottom: 20rpx;margin-top: 10rpx;">
									<view class="line-2-1">商品总数：{{ item.productQuantity }}/{{ item.ceilingQuantity }}</view>
									<view class="line-2-2 flex" style="margin-left: 20rpx;">
										<image v-if="item.battleLevelStatus"
											src="../../static/employee/electricity-1.svg">
										</image>
										<image v-else src="../../static/employee/electricity-2.svg"></image>
										<span style="color: #4d4d4d;"><text style="margin-right: 4rpx;">电量</text>
											{{ item.battleLevel }}%</span>
											
									</view>
								</view>
								
								
								<view class="line-2-2 flex">
									<template v-if="item.onlineStatus">
										<image src="../../static/employee/ele-def-icon.png"></image>
										<span style="color: #333333"><text style="color: #20B560;margin-right: 10rpx;">在线</text>
											{{ item.onlineTime | timeFilter }}</span>
									</template>
									<template v-else>
										<image src="../../static/employee/ele-act-icon.png"></image>
										<span style="color: #ff6a00">离线 {{ item.offlineTime | timeFilter }}</span>
									</template>

									<!-- 	<view class="flex bat" style="margin-left: 18rpx">
											<Batter :batteryPercent="item.battleLevel" />
										</view> -->
									
								</view>

								<view class="line-2-2 flex">
									<!-- <image v-if="item.cellStatus == 1" src="../../static/employee/goods-1.svg"></image>
									<image v-else src="../../static/employee/goods-2.svg"></image>

									<span :class="item.cellStatus == 1 ? 'in-stock' : 'out-of-stock'">
										{{ item.cellStatus == 1 ? '满货' : (item.cellStatus == 2 ? '缺货' : '无货') }}
										{{ item.updateTime | timeFilter }}
									</span> -->
									
									<image src="../../static/employee/goods-1.svg"></image>
									
									<span :class="'in-stock'">
										{{ item.cellStatus == 1 ? '满货' : (item.cellStatus == 2 ? '缺货' : '无货') }}
										{{ item.updateTime | timeFilter }}
									</span>
								</view>
							</view>
							<view class="right">
								<view class="rssi">
									<Rssi :rssi="item.onlineStatus ? item.rssi : 0" />
								</view>
								<image :src="DiglogIcon.container" class="right" style="border-radius: 6rpx"></image>
								<view :class="['repairStatus', { 'repair' : item.repairStatus }]">
									{{ item.repairStatus ? '维修中' : '运营中' }}
								</view>
							</view>
						</view>
						<view class="line-1">
							<view class="right">
								<image src="../../static/desk/desk-wd.svg" style="width: 28rpx;margin-right: 10rpx;" mode="widthFix"></image>
								<view class="line-2-1 text-over" style="color: #4D4D4D;" v-if="loginRole == 'agent'">网点：{{ item.siteName }}
								</view>
								<!-- <text style="margin-top: -6rpx">查看</text> -->
								<!-- <u-icon name="arrow-right" color="#4D4D4D" size="28"></u-icon> -->
							</view>
							<view class="left">
								<image src="../../static/employee/def-point-icon.png"></image>
								<view class="text" style="color: #4D4D4D;">点位：{{ item.locationName }}</view>
							</view>
							
						</view>
					</view>
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
					<image :src="DiglogIcon.empty" mode="widthFix" style="width: 60vw"></image>
				</view>
			</mescroll-body>
		</view>

		<u-action-sheet :show="showStatus" :title="title" @close="showStatus = false">
			<slot>
				<scroll-view scroll-y style="min-height: 40rpx; max-height: 60vh">
					<view class="my-sheet-item"
						:class="{ 'my-sheet-item-active': (currentType == 'site' ? siteId : currentType == 'location' ? locationId : stautsId) == item.id }"
						v-for="(item, index) in sheetList" :key="index" @click="onConfirm(item)">
						{{ item.label }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
	</view>
</template>

<script>
	import {
		http
	} from '@/common/service/service.js';
	import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';
	import configService from '@/common/service/config.service.js';
	import Rssi from '@/components/Rssi/rssi.vue';
	import Batter from '@/components/Batter/batter.vue';
	import {
		viewMyContainer
	} from '@/api/index.js';
	import {
		listContainer,
		siteList,
		getLocationList
	} from '@/api/commonApi.js';

	import {
		getTimeDifference
	} from '@/common/util/vue-py.js';
	import {
		DIALOG_TOP_ICON
	} from "@/common/util/constants"

	export default {
		mixins: [MescrollMixin],
		components: {
			Rssi,
			Batter
		},
		data() {
			return {
				currentType: 'site',
				showStatus: false,

				stautsId: '',
				statusName: '',
				siteName: '',
				siteId: '',
				locationName: '',
				locationId: '',
				pList: [],
				totalSize: 0,
				showSite: false,
				siteArrList: [],
				pointList: [],
				showPoint: false,
				searchTxt: '',
				statusList: [{
						id: 0,
						label: '全部' //
					},
					{
						id: 1,
						label: '异常' // runtimeStatus 0
					},
					{
						id: 2,
						label: '低电' // runtimeStatus 0
					},
					{
						id: 3,
						label: '在线' // onlineStatus 1
					},
					{
						id: 4,
						label: '离线' // onlineStatus 0
					},
					{
						id: 5,
						label: '无货' // cellStatus 0
					},
					{
						id: 6,
						label: '缺货' // cellStatus 2
					},
					{
						id: 7,
						label: '维修中' // cellStatus 2
					},
					{
						id: 8,
						label: '运营中' // cellStatus 2
					},
				],
				onlineStatus: '',
				battleStatus: '',
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onShow() {},
		onLoad(options) {
			const {
				f,
				siteId,
				locationId
			} = options;

			if (f == 'online') {
				this.onlineStatus = 1;
				this.statusName = '在线';
				this.stautsId = 3;
			} else if (f == 'offline') {
				this.statusName = '离线';
				this.stautsId = 4;
			} else if (f == 'qh') {
				this.statusName = '缺货';
				this.stautsId = 6;
			} else if (f == 'wh') {
				this.statusName = '无货';
				this.stautsId = 5;
			} else if (f == 'yc') {
				this.statusName = '异常';
				this.stautsId = 1;
			} else if (f == 'lowVolt') {
				this.statusName = '低电';
				this.stautsId = 2;
				this.battleStatus = 0;
			} else if (f == 'normalVolt') {
				this.battleStatus = 1;
			}

			if (siteId) {
				this.siteId = siteId
			}
			if (locationId) {
				this.locationId = locationId
			}

			this.getSiteList();
			this.getLocationList();
		},
		computed: {
			loginRole() {
				return uni.getStorageSync('loginRole')
			},
			title() {
				if (this.currentType === 'site') return '请选择网点';
				if (this.currentType === 'status') return '请选择状态';
				return '请选择点位';
			},
			sheetList() {
				if (this.currentType === 'site') return this.siteArrList;
				if (this.currentType === 'status') return this.statusList;
				if (this.currentType === 'location') return this.pointList;
				return [];
			},
			formattedStatus() {
				const result = this.statusList.find((item) => item.id === this.stautsId);
				return result && this.stautsId !== '' ? result.label : '状态';
			}
		},
		filters: {
			timeFilter(time) {
				return getTimeDifference(time) || '-'
			},
		},
		methods: {
			async getSiteList() {
				try {
					const params = {
						export: true
					};
					const res = await siteList(params);
					if (res.code == 200) {
						const data = res.data.map(item => {
							if (this.siteId == item.id) {
								this.siteName = item.siteName
							}
							return {
								id: item.id,
								label: item.siteName
							}
						});
						this.siteArrList = [{
								id: '',
								label: '全部'
							},
							...data
						];
					}
				} catch (e) {}
			},
			async getLocationList() {
				try {
					const params = {
						export: true,
						siteId: this.siteId
					};
					const res = await getLocationList(params);
					if (res.code == 200) {
						const data = res.data.map((item) => {
							if (this.locationId == item.locationId) {
								this.locationName = item.locationName
							}
							return {
								id: item.locationId,
								label: item.locationName
							}
						});
						this.pointList = [{
								id: '',
								label: '全部'
							},
							...data
						];
					}
				} catch (e) {}
			},
			handleSelect(type) {
				this.currentType = type;
				this.showStatus = true;
			},
			//查看
			handleView(item) {
				uni.navigateTo({
					url: `/pageSub/container-info/container-info?containerId=${item.qrCode}&isScan=n`
				});
			},
			//选择状态
			statusSelect(e) {
				this.battleStatus = undefined;
				this.onlineStatus = undefined;
				this.stautsId = e.id;
				if (e.id == 2) {
					this.battleStatus = 0;
				}
			},
			onConfirm(item) {
				switch (this.currentType) {
					case 'site':
						this.siteId = item.id;
						this.locationId = '';
						this.locationName = '';
						this.getLocationList()
						this.siteName = item.label === '全部' ? '全部网点' : item.label;
						break;
					case 'status':
						this.statusSelect(item);
						break;
					case 'location':
						this.locationId = item.id;
						this.locationName = item.label === '全部' ? '全部点位' : item.label;
						break;
				}
				this.showStatus = false;
				this.mescroll?.triggerDownScroll();
			},
			//展示点位选项
			handleshowPoint() {
				this.showPoint = true;
			},
			//选择某个点位，确定的回调
			handlePointConfirm() {
				this.showPoint = false;
			},
			searchHand(value) {
				this.searchTxt = value;
				this.mescroll.triggerDownScroll();
			},
			clearSearch() {
				this.searchTxt = '';
				this.mescroll.triggerDownScroll();
			},
			toHand(id) {
				uni.navigateTo({
					url: `/pageSub/container-info/container-info?containerId=${id}&isScan=n`
				});
			},
			async upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = page.size; // 页长, 默认每页10条
				const params = {
					pageNum: pageNum,
					pageSize: pageSize,
					siteId: this.siteId,
					containerName: this.searchTxt,
					onlineStatus: this.onlineStatus,
					locationId: this.locationId,
					orderDesc: false,
					orderFields: ['productQuantity'],
				};
				params.runtimeStatus = undefined;
				params.onlineStatus = undefined;
				params.cellStatus = undefined;
				switch (this.stautsId) {
					//异常
					case 1:
						params.runtimeStatus = 0;
						break;
						//在线
					case 3:
						params.onlineStatus = 1;
						break;
						//离线
					case 4:
						params.onlineStatus = 0;
						break;
						//无货
					case 5:
						params.cellStatus = 0;
						break;
						//缺货
					case 6:
						params.cellStatus = 2;
						break;
					case 7:
						params.repairStatus = 1;
						break;
					case 8:
						params.repairStatus = 0;
						break;
					default:
						params.onlineStatus = this.onlineStatus;
						params.battleStatus = this.battleStatus;
				}
				let _result = [];
				// if (uni.getStorageSync('loginRole') == 'staff') {
				// 	_result = await viewMyContainer(params);
				// } else {
				// 	_result = await listContainer(params);
				// }
				_result = await listContainer(params);
				// 接口返回的当前页数据列表 (数组)
				let curPageData = _result.data || [];
				// 接口返回的当前页数据长度
				let curPageLen = curPageData.length;
				// 接口返回的总数据量
				this.totalSize = _result.total;

				//设置列表数据
				if (page.num == 1) this.pList = []; //如果是第一页需手动置空列表
				this.pList = this.pList.concat(curPageData); //追加新数据
				// 请求成功,隐藏加载状态
				//方法一(推荐): 后台接口有返回列表的总数据量 totalSize
				this.mescroll.endBySize(pageSize, this.totalSize);
			}
		}
	};
</script>

<style lang="scss" scoped>
	.page-content {
		height: calc(100vh - 40rpx);
		background-color: #fafafa;
		padding: 20rpx 0;
		font-size: 28rpx;
		color: #222;
		font-family: PingFangSC;
		letter-spacing: 2rpx;

		::v-deep .u-album__row__wrapper__text {
			opacity: 0;
		}

		.text-over {
			max-width: 60vw;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}

		.search {
			position: fixed;
			top: 0;
			left: 20rpx;
			width: calc(100vw - 40rpx);
			z-index: 9;
			padding: 20rpx 0;
			padding-bottom: 0;
			background-color: #fafafa;

			.search-search {
				display: flex;
				align-items: center;
				padding: 10rpx 20rpx 10rpx 0;
				background-color: #fff;

				.line {
					height: 44rpx;
					border-left: 1px solid #e9e9e9;
					margin-right: 24rpx;
				}
			}

			.search-mian {
				color: #666666;
				padding: 20rpx 0;
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding-left: 10rpx;

				.main-left {
					display: flex;
				}

				.all-point {
					border-radius: 12rpx;
					display: flex;
					align-items: center;
					justify-content: flex-end;
					margin-right: 20rpx;

					// padding: 0 20rpx;

					.main-left-text {
						max-width: 120rpx;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}
				}
			}
		}
	}

	.item-list {
		padding: 0 20rpx;
		padding-top: 150rpx;
		background-color: #fafafa;

		.view-item {
			padding: 20rpx 28rpx;
			background-color: #fff;
			margin-bottom: 24rpx;
			border-radius: 12rpx;

			.line-1 {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding-top: 20rpx;
				border-top: 1px solid #f6f6f6;

				.left {
					display: flex;
					align-items: center;
					font-size: 26rpx;
					font-weight: 400;
					color: #4D4D4D;

					image {
						width: 34rpx;
						height: 34rpx;
						display: block;
						margin-right: 6rpx;
					}
				}

				.right {
					display: flex;
					justify-content: space-between;
					align-items: center;
					font-size: 26rpx;
					font-weight: 500;
					color: #0075ff;
				}
			}

			.out-of {
				color: #FF6A00;
			}

			.in-stock {
				color: #999;
			}

			.out-of-stock {
				color: #f33c38;
			}

			.line-2 {
				display: flex;
				justify-content: space-between;
				// padding-top: 20rpx;

				.left {
					padding: 0 0 14rpx 0;
					.line-2-1 {
						color: #4D4D4D;
					}

					.row1 {
						display: flex;
						align-items: center;

						.name {
							font-size: 32rpx;
						}

						.runtimeErr {
							flex: 1;
							height: 36rpx;
							position: relative;
							margin-left: 20rpx;

							.err {
								position: absolute;
								z-index: 2;
								top: 0;
								left: 0;
								display: inline-flex;
								align-items: center;
								padding: 4rpx 20rpx;
								background-color: #FFDEC6;
								color: #FF6A00;
								font-size: 24rpx;
								font-weight: normal;
								border-radius: 40px;
								white-space: nowrap;
							}

							image {
								width: 24rpx;
								margin-right: 10rpx;
							}
						}
					}


					.line-2-2 {
						color: #666666;
						font-size: 26rpx;
						font-weight: 400;
						display: flex;
						align-items: center;
						padding: 4rpx 0;

						image {
							width: 34rpx;
							height: 34rpx;
							display: block;
							margin-right: 8rpx;
						}


					}
				}

				.right {
					width: 172rpx;
					height: 172rpx;
					display: block;
					position: relative;

					// margin-top: 20rpx;
					.rssi {
						position: absolute;
						right: -11px;
						top: -15rpx;
						z-index: 2;
						background-color: #f8f8f8;
						border: 2rpx solid #eaeaea;
						border-radius: 50%;
						box-shadow: 0px 1px 5px 0px rgba(0, 0, 0, 0.2);
						padding: 10rpx 8rpx;
						transform: scale(.8);
					}

					.repairStatus {
						position: absolute;
						left: 50%;
						transform: translateX(-50%);
						bottom: -8rpx;
						z-index: 2;
						background-color: #029E7F;
						padding: 4rpx 10rpx;
						font-size: 24rpx;
						color: #fff;
						white-space: nowrap;
						border-radius: 20rpx;
					}

					.repair {
						background-color: #F56C6C;
					}
				}
			}
		}

		.flex {
			display: flex;
			align-items: center;
		}
	}

	.binding-item-list {
		padding: 0 20rpx;
	}
</style>