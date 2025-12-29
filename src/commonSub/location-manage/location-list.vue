<template>
	<view class="page-content">
		<view class="counter-header">
			<view class="search-search" v-if="!isBinding">
				<u-search v-model="locationName" :clearabled="true" :showAction="false" height="70" shape="square"
					class="search" bgColor="#fff" searchIconColor="#666" @search="searchHand" @clear="clearSearch"
					placeholder="请输入关键词"></u-search>
				<view class="line"></view>
				<image src="../../static/img/magnifying-glass.svg" mode="widthFix" @click="searchHand(locationName)">
				</image>
			</view>
			<view class="header">
				<view class="header-container-item" v-if="!isBinding">
					<view v-if="loginRole == 'agent'" @click="handleShowStatus('site')" class="header-icon">
						<view>{{ formattedStatus }}</view>
						<u-icon name="arrow-down"></u-icon>
					</view>
					<view @click="handleShowStatus('type')" class="header-icon">
						<view>{{ formatted }}</view>
						<u-icon name="arrow-down"></u-icon>
					</view>
				</view>
				<view v-else></view>

				<view class="total">共 {{ totalSize }} 条</view>
			</view>
		</view>
		<view class="item-list" :class="{ 'binding-item-list': isBinding }">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="pList.length > 0">
					<u-swipe-action ref="swipeAction">
						<u-swipe-action-item :disabled="!isBinding" :options="options1"
							v-for="(item, rowIndex) in pList" :key="rowIndex" @click="handleDelete(item.locationId)">
							<view class="table-row" :class="{ 'row-pb': isBinding }"
								@click="handleAdd('0', item.locationId)">
								<view class="top" :class="{ 'top-border': isBinding }">
									<view class="name">
										{{ item.locationName }}
									</view>
									<view class="address">
										<view class="addr">
											<image src="../../static/img/map-pin.svg" mode="widthFix"></image>
											{{ item.address }}
										</view>
										<view v-if="isBinding">货柜数：{{ item.containerNums }}</view>
									</view>
								</view>
								<template v-if="!isBinding">
									<view class="bot item">
										<view class="cell staff">
											<image src="../../static/desk/desk-wd.svg" mode="widthFix"></image>
											<view class="ellipsis">网点：{{ item.siteName }}</view>
										</view>
										<view class="cell container">
											<image src="../../static/desk/desk-zj.svg" mode="widthFix"></image>

											<view class="ellipsis">员工分润：{{ item.staffSumScale || 0 }}%</view>
										</view>
									</view>
									<view class="bot item">
										<view class="cell ellipsis-bg" @click.stop="handleLookContainer(item)">
											<image src="../../static/employee/container-icon.svg" mode="widthFix">
											</image>
											<view class="ellipsis">货柜数：{{ item.containerNums }}</view>
										</view>
										<view class="cell ellipsis-bg" @click.stop="handleLookStaff(item)">
											<image src="../../static/desk/desk-cyg.svg" mode="widthFix"></image>
											<view class="ellipsis">员工数：{{ item.staffNums }}</view>
										</view>
									</view>
								</template>

								<view class="header-top">{{ item.locationTypeName }}</view>
							</view>
						</u-swipe-action-item>
					</u-swipe-action>
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
					<image
						:src="DiglogIcon.empty"
						mode="widthFix" style="width: 60vw"></image>
				</view>
			</mescroll-body>
		</view>
		<view class="bottom-btn" v-if="!isBinding">
			<view class="btn btn-orange" @click="handleAdd('1')">
				<view>新增点位</view>
			</view>
		</view>
		<u-action-sheet :show="showStatus" :title="currentType === 'type' ? '点位类型' : '选择网点'" @close="showStatus = false">
			<slot>
				<scroll-view scroll-y style="min-height: 40rpx; max-height: 60vh">
					<view class="my-sheet-item"
						:class="{ 'my-sheet-item-active': (currentType === 'type' ? stautsId : siteId) == item.id }"
						v-for="(item, index) in formattedSheetData" :key="index" @click="statusSelect(item)">
						{{ item.siteName }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>

		<u-modal :show="ifshowDel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="handleDeleteSubmit(currentLocationId)" @cancel="ifshowDel = false">
			<view class="pop-content">
				<image :src="DiglogIcon.del_warn" mode="widthFix">
				</image>
				<view class="content-txt">是否移除点位?</view>
			</view>
		</u-modal>
	</view>
</template>

<script>
	import {
		locationList,
		getLocationByStaffIdApi,
		getlocationType,
		locationRemoveStaff
	} from '@/api/commonApi.js';
	import {
		getSiteListApi
	} from '@/api/site.js';
	import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		mixins: [MescrollMixin],
		data() {
			return {
				pList: [],
				totalSize: 0,
				showStatus: false,
				currentType: '',
				statusList: [],
				managerList: [],
				stautsId: '',
				siteId: '',
				staffId: '',
				locationName: '',
				isBinding: false,
				ifshowDel: false,
				currentLocationId: '',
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
			const {
				id
			} = options;

			if (id) {
				this.staffId = id;
				this.isBinding = true;
				uni.setNavigationBarTitle({
					title: '负责点位'
				});
			}
			this.getManagerListList();
			getlocationType({
				export: true
			}).then((res) => {
				const result = res.data.map((item) => {
					return {
						id: item.locationTypeId,
						siteName: item.locationTypeName
					};
				});

				this.statusList = [{
						id: '',
						siteName: '全部'
					},
					...result
				];

				this.showSheet = true;
			});
		},
		computed: {
			formatted() {
				const id = this.stautsId;
				const result = this.statusList.find((item) => item.id === id);
				return result && id !== '' ? result.siteName : '全部类型';
			},
			formattedStatus() {
				const id = this.siteId;
				const result = this.managerList.find((item) => item.id === id);
				return result && id !== '' ? result.siteName : '全部网点';
			},
			formattedSheetData() {
				if (this.currentType === 'type') {
					return this.statusList;
				}
				return this.managerList;
			}
		},
		methods: {
			async getManagerListList() {
				try {
					const params = {
						pageNum: 1,
						pageSize: 9999
					};
					const res = await getSiteListApi(params);
					if (res.code == 200) {
						this.managerList = [{
								id: '',
								siteName: '全部'
							},
							...res.data
						];
					}
				} catch (e) {}
			},
			handleLookStaff(item) {
				uni.navigateTo({
					url: `commonSub/staff/staff?id=${item.locationId}&siteId=${item.siteId}`
				});
			},
			handleLookContainer(item) {
				uni.navigateTo({
					url: `pageSub/my-container/my-container?locationId=${item.locationId}`
				});
			},
			//查看
			handleView(item) {
				uni.navigateTo({
					url: '/pageSub/container-info/container-info?containerId=' + item.containerId
				});
			},
			handleDelete(locationId) {
				this.currentLocationId = locationId;
				this.ifshowDel = true;
			},
			handleDeleteSubmit(locationId) {
				const parmas = {
					locationId,
					staffIds: [this.staffId]
				};
				locationRemoveStaff(parmas).then((res) => {
					if (res.code == 200) {
						const index = this.pList.findIndex((item) => item.locationId == locationId);
						this.pList.splice(index, 1);
						this.totalSize = this.totalSize - 1;

						uni.showToast({
							title: '删除成功',
							icon: 'success',
							mask: true,
							duration: 1500
						});

						this.$refs.swipeAction.closeOther();
					}

					this.ifshowDel = false;
				});
			},
			handleAdd(v, id) {
				if (this.isBinding) return;

				uni.navigateTo({
					url: `/commonSub/location-manage/location-info?add=${v}&sid=${id}`
				});
			},
			//展示状态选项
			handleShowStatus(type) {
				this.currentType = type;
				this.showStatus = true;
			},
			//选择状态
			statusSelect(e) {
				if (this.currentType === 'type') {
					this.stautsId = e.id;
				} else {
					this.siteId = e.id;
				}

				this.showStatus = false;
				this.mescroll.triggerDownScroll();
			},
			searchHand(value) {
				this.locationName = value;
				this.mescroll.triggerDownScroll();
			},
			clearSearch() {
				this.locationName = '';
				this.mescroll.triggerDownScroll();
			},

			async upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = 20; // 页长, 默认每页10条
				const params = {
					pageNum,
					pageSize: pageSize,
					locationTypeId: this.stautsId,
					siteId: this.siteId,
					locationName: this.locationName,
					orderDesc: true,
					orderFields: ['createTime']
				};

				let _result = [];
				if (this.isBinding) {
					_result = await getLocationByStaffIdApi(this.staffId);
				} else {
					_result = await locationList(params);
				}

				// 接口返回的当前页数据列表 (数组)
				let curPageData = _result.data || [];
				// 接口返回的当前页数据长度
				let curPageLen = curPageData.length;
				// 处理货柜显示商品
				if (curPageLen > 0) {
					// curPageData.forEach(item => {
					// })
				}
				// 接口返回的总数据量
				this.totalSize = this.isBinding ? curPageLen : _result.total || 0;

				//设置列表数据
				if (page.num == 1) this.pList = []; //如果是第一页需手动置空列表
				this.pList = this.pList.concat(curPageData); //追加新数据
				// 请求成功,隐藏加载状态
				//方法一(推荐): 后台接口有返回列表的总数据量 totalSize
				this.mescroll.endBySize(this.isBinding ? 999999 : pageSize, this.totalSize);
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
		padding: 20rpx 0;
		font-size: 28rpx;
		color: #222;
		font-family: PingFangSC;

		.bottom-btn {
			width: 100vw;
			padding: 20rpx 0;
			display: flex;
			justify-content: center;
			background-color: #fff;
			position: fixed;
			bottom: 0rpx;
			left: 0rpx;
			z-index: 9999;
		}

		::v-deep .u-album__row__wrapper__text {
			opacity: 0;
		}

		image {
			width: 40rpx;
			vertical-align: middle;
			margin-right: 20rpx;
		}

		.table-row {
			margin-bottom: 20rpx;
			background-color: #fff;
			border-radius: 12rpx;
			padding: 20rpx 30rpx;
			padding-bottom: 0;
			position: relative;

			image {
				width: 26rpx;
				vertical-align: middle;
				margin-right: 10rpx;
			}

			.top {
				border-bottom: 2rpx solid #f6f6f6;
				padding-bottom: 20rpx;
				margin-bottom: 20rpx;

				.name {
					color: #333;
					font-size: 32rpx;
					margin-bottom: 8rpx;
					font-weight: 600;
				}

				.phone {
					font-size: 24rpx;
					color: #999;
					margin-top: 16rpx;
				}

				.address {
					display: flex;
					justify-content: space-between;
					margin-top: 16rpx;

					.addr {
						display: flex;
						align-items: center;
						color: #999999;
					}

					image {
						width: 32rpx;
					}
				}
			}

			.top-border {
				border-bottom: none;
				padding-bottom: 0;
				margin-bottom: 20rpx;
			}

			.bot {
				display: grid;
				grid-template-columns: 1fr 1fr;
				row-gap: 20rpx;
				margin-bottom: 24rpx;

				.cell {
					text-align: left;
					color: #333;
					display: flex;
					align-items: center;

					.ellipsis {
						width: 280rpx;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}

					image {
						width: 30rpx;
						height: 30rpx;
						margin-right: 10rpx;
					}

					.eye {
						margin-left: 12rpx;
					}

					span {
						color: #42a5f5;
						margin-left: 24rpx;
					}
				}

				.ellipsis-bg {
					color: #3190ff;
					margin-left: 0;
				}
			}

			.ads {
				color: #333;
				display: flex;
				align-items: center;
				margin-top: 10rpx;
			}

			.header-top {
				position: absolute;
				right: 0;
				top: 0;
				padding: 12rpx;
				padding-left: 16px;
				color: #ff9851;
				background: #ffe3d0;
				border-radius: 12rpx 24rpx 8rpx 102rpx;
			}

			::v-deep .u-icon {
				font-size: 60rpx !important;
				position: absolute;
				right: 4rpx;
				top: 4rpx;
				padding-left: 16px;
			}
		}

		.row-pb {
			padding-bottom: 0;
		}

		.counter-header {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			z-index: 99999;
			font-size: 14px;
			background-color: #fafafa;
			padding: 20rpx;
			color: #7b7b7b;

			.search-search {
				display: flex;
				align-items: center;
				// padding: 10rpx 20rpx 10rpx 0;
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
	}

	.search-search {
		::v-deep .uicon-search {
			display: none !important;
		}
	}

	.item-list {
		padding: 192rpx 20rpx 120rpx 20rpx;
		background-color: #fafafa;
	}

	.binding-item-list {
		padding: 0 20rpx;
		padding-top: 92rpx;
	}

	::v-deep .u-swipe-action-item__right__button__wrapper {
		flex-direction: column !important;

		.u-icon__icon {
			width: 48rpx !important;
			height: 48rpx !important;
			margin-bottom: 6rpx;
			font-size: 48rpx !important;
		}
	}
</style>