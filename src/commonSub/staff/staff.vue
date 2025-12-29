<template>
	<view class="page-content">
		<view class="counter-header">
			<view class="search-search" v-if="!isBinding">
				<u-search v-model="currentPage.staffTel" :clearabled="true" :showAction="false" height="70"
					shape="square" class="search" bgColor="#fff" searchIconColor="#666" @search="searchHand"
					@clear="clearSearch" placeholder="请输入员工手机号"></u-search>

				<view class="line"></view>
				<image src="../../static/img/magnifying-glass.svg" mode="widthFix" @click="searchHand"></image>
			</view>

			<view class="header">
				<view class="header-icon" @click="statusShow = true" v-if="!isBinding && loginRole == 'agent'">
					<span>{{ formattedStatus }}</span>
					<image src="../../static/img/chevron-left.svg"></image>
				</view>
				<view v-else></view>

				<view class="total">共{{ total }}条</view>
			</view>
		</view>

		<view class="item-list" :class="{ 'item-list-top': isBinding }">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="dataList.length > 0">
					<u-swipe-action ref="swipeAction">
						<u-swipe-action-item class="custom-bg" :disabled="!isBinding || operation === 'edit'"
							:options="options1" v-for="(item, index) in dataList" :key="item.id"
							@click="hanldeDelete(index)">
							<view class="content-card" @click="onClick(item, '员工详情', 'look')">
								<view class="card-header">
									<view class="card-header-left" style="display: flex;">
										<view class="name">{{ item.staffName }}</view>
										<view v-if="!isBinding" style="font-weight: normal; margin-left: 20rpx;">
											{{ item.staffId }}
										</view>
								    </view>
									<view class="card-main-item-right gray" style="font-size: 24rpx;">
										{{ item.sex == 0 ? '男' : '女' }}/{{ item.age }} 岁
									</view>
									<!-- <view class="card-header-left site" v-if="!isBinding">
										<image src="../../static/desk/desk-wd.svg"></image>
										{{ item.siteName }}
									</view>
									<view class="card-main-item-right" v-else>
										{{ item.staffId }}
									</view> -->
								</view>

								<view class="card-main" style="color: #333;">
									<view class="card-main-item">
										<view class="card-main-item-left manageRegion">分润值：{{ item.scaleRatio }}%</view>
										<view class="card-main-item-left manageRegion" v-if="!isBinding" style="margin-left: 40rpx;">累计收益：{{ item.earnAmount }}元</view>
									</view>
									<view class="card-main-item" style="margin-bottom: 24rpx;">
										<view class="card-main-item-left manageRegion">
											负责区域：{{ item.manageRegion || '' }}</view>
									</view>
									<view class="card-main-item" style="justify-content: space-between;border-top: 2rpx solid #f6f6f6;padding-top: 20rpx;">
										<view class="card-header-left site" v-if="!isBinding">
											<image src="../../static/desk/desk-wd.svg" style="width: 28rpx; margin-right: 10rpx;"></image>
											{{ item.siteName }}
										</view>
										<view class="card-main-item-right manageRegion"
											@click.stop="handleLookLocation(item)">
											管理点位：{{ item.locationNums }}
											<image src="../../static/img/eye.svg"></image>
										</view>
									</view>
								</view>

								<u-icon name="checkmark-circle-fill" size="42"
									:color="selectList.some((i) => i.staffId === item.id) ? '#ff6a00' : '#e0e0e0'"
									@click="hanldeSelectItem(item)" v-if="isBinding && operation !== 'none'" />
							</view>
						</u-swipe-action-item>
					</u-swipe-action>
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
					<image :src="DiglogIcon.empty"
						mode="widthFix" style="width: 60vw"></image>
				</view>
			</mescroll-body>
		</view>

		<view class="bottom-btn">
			<view class="button" @click="onClick({ sex: 0, scaleRatio: 0 }, '新增员工', 'create')" v-if="!isBinding">
				<text>新增员工</text>
			</view>

			<block v-else>
				<view class="del-btn" @click="onOperation('all')" v-if="operation !== 'none'">
					<view class="dig"></view>
					<u-checkbox-group v-model="checked">
						<u-checkbox activeColor="#ff7000" label="全选" size="16px" iconSize="16px"></u-checkbox>
					</u-checkbox-group>
				</view>
				<view class="add-btn" :class="{ 'add-btn-all': operation == 'none' }" @click="onOperation('edit')">
					<text>{{ operation === 'none' ? '添加员工' : '确定' }}</text>
				</view>
			</block>
		</view>

		<u-toast ref="uToast"></u-toast>

		<u-action-sheet :show="statusShow" title="全部网点" @close="statusShow = false">
			<slot>
				<scroll-view scroll-y style="min-height: 40rpx; max-height: 60vh">
					<view class="my-sheet-item" :class="{ 'my-sheet-item-active': currentPage.managerId == item.id }"
						v-for="(item, index) in statusData" :key="index" @click="onConfirm(item)">
						{{ item.siteName }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>

		<u-modal :show="ifshowDel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="handleDeleteSubmit(currentStaffIndex)" @cancel="ifshowDel = false">
			<view class="pop-content">
				<image :src="DiglogIcon.del_warn" mode="widthFix">
				</image>
				<view class="content-txt">是否移除员工?</view>
			</view>
		</u-modal>
	</view>
</template>

<script>
	import {
		getListApi,
		getDeployStaffIdsApi,
		deployStaffApi,
		removeStaffApi
	} from '@/api/staff.js';
	import {
		getSiteListApi
	} from '@/api/site.js';
	import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		mixins: [MescrollMixin],
		data() {
			return {
				total: 0,
				currentLocationId: '',
				currentSiteId: '',
				currentPage: {
					managerId: '',
					locationId: '',
					staffName: ''
				},
				isFirst: true,
				dataList: [],
				refresherTriggered: false,
				isLoadingMore: false,
				statusShow: false,
				statusData: [],
				initSelect: [],
				selectList: [],
				isBinding: false,
				bindType: 'edit',
				ifshowDel: false,
				checked: [],
				currentStaffIndex: '',
				operation: '',
				options1: [{
					text: '移除',
					style: {
						backgroundColor: '#FF6A00'
					},
					icon: 'trash'
				}],
				loginRole: '',
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
		},
		onLoad(options) {
			this.changePage(options);
		},
		onUnload() {
			const eventChannel = this.getOpenerEventChannel();
			eventChannel.emit('staffSelected', {
				id: this.currentLocationId,
				siteId: this.currentSiteId
			});
		},
		watch: {
			selectList: {
				handler(newVal, oldVal) {
					if (newVal.length > 0 && newVal.length == this.dataList.length) {
						this.checked = ['']
					} else {
						this.checked = []
					}
				},
				deep: true // 启用深度监听
			}
		},
		computed: {
			formattedStatus() {
				const id = this.currentPage.managerId;
				const result = this.statusData.find((item) => item.id == id);
				return result && id !== '' ? result.siteName : '全部网点';
			}
		},
		methods: {
			async getDeployStaffIds(id) {
				try {
					const res = await getDeployStaffIdsApi(id);
					if (res.code == 200) {
						this.initSelect = res.data;

						// this.dataList.forEach(item);
						console.log(res.data);
					}
				} catch (e) {}
			},
			async getSiteList() {
				try {
					const params = {
						pageNum: 1,
						pageSize: 9999
					};
					const res = await getSiteListApi(params);
					if (res.code == 200) {
						this.statusData = [{
								id: '',
								siteName: '全部'
							},
							...res.data
						];
					}
				} catch (e) {}
			},
			changePage({
				id,
				siteId,
				type
			}) {
				if (id) {
					this.isBinding = true;
					const title = type ? '编辑员工' : '点位员工';
					uni.setNavigationBarTitle({
						title
					});
					this.operation = type || 'none';
					this.currentLocationId = id;
					this.currentSiteId = siteId;

					if (!type) {
						// this.currentPage = {
						// 	locationId: id
						// };
					} else {
						this.currentPage = {
							siteId: siteId
						};
					}
					this.getDeployStaffIds(id);
				}
				if (siteId) {
					this.currentPage.managerId = siteId;
				}
				if (!id) this.getSiteList(siteId);
			},
			searchHand(value) {
				this.mescroll.triggerDownScroll();
			},
			clearSearch() {
				this.currentPage.staffName = '';
				this.mescroll.triggerDownScroll();
			},
			handleLookLocation(item) {
				uni.navigateTo({
					url: '/commonSub/location-manage/location-list?id=' + item.id
				});
			},
			// 跳转
			onClick(item, title, type) {
				if (this.isBinding) return;
				uni.navigateTo({
					url: `./create?title=${title}&type=${type}&sid=${this.currentPage.managerId}`,
					success: (res) => {
						res.eventChannel.emit('passItem', item); // 将 item 传过去
					}
				});
			},
			onConfirm(val) {
				if (val.id == this.currentPage.managerId) return;
				this.currentPage.managerId = val.id;
				this.statusShow = false;
				this.dataList = [];
				this.mescroll.triggerDownScroll();
			},
			onOperation(type) {
				if (type === 'all') {
					if (this.checked.length) {
						this.checked = []
					} else {
						this.checked = ['']
					}
					if (this.checked.length) {
						this.hanldeSelectAll();
					} else {
						this.dataList.forEach((item) => {
							item.isSelect = false;
							this.hanldeSelectItem(item, true);
						});
					}
				} else {
					if (this.operation === 'none') {
						this.handleGoOperation('edit');
					} else {
						this.onsubmit();
					}
				}
			},
			handleGoOperation(type) {
				this.operation = 'edit'
				this.$refs.swipeAction && this.$refs.swipeAction.closeOther();
				this.mescroll.triggerDownScroll();
				// uni.navigateTo({
				// 	url: `commonSub/staff/staff?id=${this.currentLocationId}&siteId=${this.currentSiteId}&type=${type}`,
				// 	success: (res) => {
				// 		res.eventChannel.on('staffSelected', ({
				// 			id,
				// 			siteId
				// 		}) => {
				// 			this.currentSiteId = siteId;
				// 			this.currentPage = {
				// 				locationId: id
				// 			};
				// 		});
				// 	}
				// });
			},
			async handleDeleteSubmit(index) {
				// 先关闭所有 swipe-action-item，防止删除后状态残留
				const originalData = [...this.dataList];
				const originalTotal = this.total;
				this.$refs.swipeAction.closeOther();
				try {
					const arr = this.dataList.filter((item, i) => i != index);
					const currentId = arr.map((item) => item.id);
					
					const params = {
						locationId: this.currentLocationId,
						staffIds: [...currentId],
					};
					
					const res = await deployStaffApi(params);
					this.total -= 1;
					this.dataList.splice(index, 1);
					this.ifshowDel = false;
					this.checked = []
					const res1 = await getDeployStaffIdsApi(this.currentLocationId);
					this.initSelect = res1.data;
					uni.$u.toast(res.msg);
					
				} catch (e) {}
			},
			hanldeDelete(index) {
				this.currentStaffIndex = index;
				this.ifshowDel = true;
			},
			hanldeSelectItem(item, type = true) {
				// item.isSelect = !item.isSelect;
				const index = this.selectList.findIndex((i) => i.staffId === item.id);

				if (index > -1) {
					type && this.selectList.splice(index, 1);
				} else {
					const params = {
						staffId: item.id,
						staffName: item.staffName
					};
					this.selectList.push(params);
				}
			},
			hanldeSelectAll() {
				this.dataList.forEach((item) => {
					item.isSelect = true;
					this.hanldeSelectItem(item, false);
				});
			},
			async onsubmit(type = false) {
				try {
					let currentId = [];
					let staffIds = [];

					if (type) {
						currentId = this.dataList.map((item) => item.id);
					} else {
						currentId = this.selectList.map((item) => item.staffId);
						staffIds = this.initSelect.map((item) => item.staffId);
						
					}

					const params = {
						locationId: this.currentLocationId,
						staffIds: [...currentId, ...staffIds],
					};

					const res = await deployStaffApi(params);
					if (this.operation = 'edit') {
						const res1 = await getDeployStaffIdsApi(this.currentLocationId);
						this.initSelect = res1.data;
					}
					this.checked = []
					uni.$u.toast(res.msg);
					if (res.code == 200) {
						this.operation = 'none'
						this.mescroll.triggerDownScroll();
						// !type && uni.navigateBack();
					}
				} catch (e) {}
			},

			async upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = this.isBinding ? 999 : 20; // 页长, 默认每页10条

				const params = {
					pageNum: pageNum,
					pageSize: pageSize,
					...this.currentPage
				};
				let _result = [];
				_result = await getListApi(params);
				// 接口返回的当前页数据列表 (数组)
				let data = _result.data || [];
				if (this.isBinding) {
					const staffIds = this.initSelect.map((item) => item.staffId);
				
					data = data.filter((item) => {
						
						if (this.operation == 'none') {
							return staffIds.includes(item.id);
						} else {
							this.selectList = []
							return !staffIds.includes(item.id);
						}
					});
					const pages = getCurrentPages();
					const prevPage = pages[pages.length - 2];
					if (prevPage.route == 'commonSub/location-manage/location-list') {
						prevPage.$vm.pList.forEach((item, index) => {
							if (item.locationId == this.currentLocationId) {
								item.staffNums = staffIds.length
							}
						});
					}
				}
				
				
				let curPageData = data;
				// 接口返回的当前页数据长度
				let curPageLen = curPageData.length;

				curPageData.forEach((item) => {
					item.isSelect = false;
				});

				// 接口返回的总数据量
				this.total = this.isBinding ? curPageLen : _result.total;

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
	::v-deep .u-swipe-action-item__content {
		background-color: #fafafa !important;
	}

	.page-content {
		height: calc(100vh - 40rpx);
		background-color: #fafafa;
		font-size: 28rpx;
		color: #222;
		padding: 20rpx;
		font-family: PingFangSC;

		image {
			width: 36rpx;
			height: 36rpx;
			vertical-align: middle;
		}

		.search-search {
			::v-deep .uicon-search {
				display: none !important;
			}
		}

		.counter-header {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			z-index: 999999;
			font-size: 14px;
			background-color: #fafafa;
			padding: 20rpx;
			padding-bottom: 0;
			color: #7b7b7b;

			.search-search {
				display: flex;
				align-items: center;
				padding-right: 24rpx;
				background-color: #fff;
				border: 1px solid #e1e1e1;
				border-radius: 12rpx;
				margin-bottom: 18rpx;

				.line {
					height: 44rpx;
					border-left: 1px solid #e9e9e9;
					margin-right: 24rpx;
				}
			}

			.header {
				height: 72rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;

				padding: 0 8rpx;
			}

			.header-container-item {
				display: flex;

				.header-icon {
					display: flex;
					margin-right: 32rpx;
					align-items: center;

					view {
						margin-right: 8rpx;
					}
				}
			}

			::v-deep .u-icon__icon {
				font-size: 32rpx !important;
			}
		}

		.content-card {
			font-size: 14px;
			padding: 24rpx 24rpx 0;
			border-radius: 12rpx;
			background: #fff;
			overflow: hidden;
			margin-bottom: 24rpx;
			position: relative;
			
			.card-header {
				display: flex;
				justify-content: space-between;
				align-items: center;
				border-radius: 12rpx;
				margin-bottom: 24rpx;
				padding-bottom: 16rpx;
				border-bottom: 2rpx solid #f6f6f6;

				.card-header-left {
					font-size: 30rpx;
					font-weight: 600;
					display: flex;
					
				}
				.name {
					max-width: 40vw;
					overflow: hidden;
					white-space: nowrap;
					text-overflow: ellipsis;
				}

				.site {
					font-weight: normal;
				}

				image {
					// margin-left: 4rpx;
					margin-right: 12rpx;
				}
			}

			.gray {
				color: #999999;
			}

			.blue {
				color: #0075ff;
			}

			.card-main {
				.card-main-item {
					display: flex;
					align-items: center;
					margin-bottom: 10rpx;

					.card-main-item-left {
						display: flex;
						align-items: center;

						image {
							// margin-left: 4rpx;
							margin-right: 12rpx;
						}
					}

					.manageRegion {
						display: flex;
						align-items: center;
						font-size: 14px;

						image {
							margin-left: 4rpx;
						}

						span {
							color: #42a5f5;
							margin-left: 24rpx;
						}
					}
				}
			}

			::v-deep .u-icon {
				position: absolute;
				right: 4rpx;
				top: 4rpx;
				padding-left: 16px;
			}
		}

		.bottom-btn {
			width: 100vw;
			padding: 20rpx 0;
			display: flex;
			justify-content: center;
			// background-color: #fafafa;
			position: fixed;
			bottom: 0rpx;
			left: 0rpx;
			z-index: 10;
			margin-bottom: 30rpx;

			.button {
				width: calc(100vw - 50rpx);
			}

			.del-btn {
				width: 30vw;
				color: #aaaaaa;
				background: #fafafa;
				border: 1px solid #eeeeee;
				display: flex;
				justify-content: center;
				align-items: center;
				position: relative;
				.dig {
					position: absolute;
					inset: 0;
					z-index: 3;
				}
				::v-deep .u-checkbox {
					> text {
						font-size: 14px !important;
					}
				}
			}

			.add-btn {
				width: calc(70vw - 74rpx);
				margin-left: 24rpx;
			}

			.add-btn-all {
				width: calc(100vw - 50rpx);
			}

			.button,
			.add-btn {
				color: #ffffff;
				background: linear-gradient(270deg, #ff6a00 0%, #ff9900 100%);
			}

			.button,
			.add-btn,
			.del-btn {
				height: 96rpx;
				text-align: center;
				line-height: 96rpx;
				font-size: 28rpx;
				font-weight: 500;
				font-family: PingFangSC;
				border-radius: 48rpx 48rpx 48rpx 48rpx;
			}
		}


		.item-list {
			padding-top: 170rpx;
			padding-bottom: 120rpx;
			background-color: #fafafa;
		}

		.item-list-top {
			padding-top: 92rpx;
		}
	}

	::v-deep .u-swipe-action-item__right__button__wrapper {
		flex-direction: column !important;

		.u-icon__icon {
			width: 48rpx !important;
			height: 48rpx !important;
			margin-bottom: 6rpx;
			font-size: 48rpx !important;
			position: none !important;
		}
	}
</style>