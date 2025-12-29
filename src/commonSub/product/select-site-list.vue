<template>
	<view class="page-content">
		<u-navbar title="选择网点" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333', 'font-size': '32rpx' }"></u-navbar>
		<!-- <view class="search" style="margin-bottom: 20rpx;">
			<u-search v-model="searchTxt" :clearabled="true" :showAction="false" height="70" shape="square"
				searchIconSize="40" bgColor="#fff" searchIconColor="#666" @search="searchHand"
				@clear="clearSearch"></u-search>
			<view @click="handleShowStatus" class="all-point">
				<view>{{ filterTxt }}</view>id
				<u-icon name="arrow-down" style="margin: 8rpx 0 0 4rpx;"></u-icon>
			</view>
		</view> -->
		<view class="item-list">
			<template v-if="pList.length > 0">
				<view class="table-row" v-for="(item, rowIndex) in pList" :key="rowIndex"
					@click="toggleSlt(rowIndex, item)">
					<view class="top">
						<view class="head">
							<text>{{ item.siteContacts }}</text>
						</view>
						<view class="right">
							<view class="siteName">
								{{ item.siteName }}
							</view>
							<view class="phone">手机号：{{ item.siteTel }}</view>
						</view>
						<label class="checked">
							<u-icon v-if="item.slt" name="checkmark-circle-fill" color="#FF6A00" size="48"></u-icon>
							<u-icon v-else name="checkmark-circle" color="#ccc" size="48"></u-icon>
						</label>
					</view>
					<view class="bot">
						<!-- <view class="cell staff">
							<image src="../../static/desk/desk-yg.svg" mode="widthFix"></image>
							员工数：{{ item.staffNums }}
						</view>
						<view class="cell container">
							<image src="../../static/desk/desk-hgmb.svg" mode="widthFix"></image>
							货柜数：{{ item.containerNums }}
						</view> -->
						<view class="cell fr">
							<image src="../../static/desk/desk-zj.svg" mode="widthFix"></image>
							分润设置：{{ item.scaleType | filterSType }}
						</view>
						<view class="cell dj">
							<image src="../../static/desk/desk-dj.svg" mode="widthFix"></image>
							定价权限：{{ item.customPrice == 1 ? '开启' : '关闭' }}
						</view>
					</view>
				</view>
			</template>
			<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
				<image
					:src="DiglogIcon.empty"
					mode="widthFix" style="width: 60vw"></image>
			</view>
		</view>
		<view class="bottom-btn">
			<view class="btn-cancel" @click="emptySlt">
				<view>清 空</view>
			</view>
			<view :class="['btn-orange']" @click="overSlt">
				<view>
					确 认
					<text style="font-size: 12px">（ 已选 {{ checkNums }} 个 ）</text>
				</view>
			</view>
		</view>
		<u-action-sheet :show="showStatus" title="定价权限" @close="showStatus = false">
			<slot>
				<scroll-view scroll-y style="min-height: 160rpx; max-height: 60vh">
					<view class="my-sheet-item" :class="{ 'my-sheet-item-active': stautsId == item.id }"
						v-for="(item, index) in statusList" :key="index" @click="statusSelect(item)">
						{{ item.name }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
	</view>
</template>

<script>
	import {
		siteList
	} from '@/api/commonApi.js';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		data() {
			return {
				pList: [],
				totalSize: 0,
				searchTxt: '',
				showStatus: false,
				statusList: [],
				times: '',
				filterTxt: '定价权限',
				checkNums: 0,
				columns: [{
						key: 'siteName',
						label: '网点',
						align: 'max'
					},
					{
						key: 'siteContacts',
						label: '管理人'
					},
					// { key: 'siteTel', label: '手机号' },
					{
						key: 'staffNums',
						label: '员工数',
						align: 'center'
					},
					{
						key: 'containerNums',
						label: '货柜数',
						align: 'center'
					},
					{
						key: 'customPrice',
						label: '定价',
						align: 'center'
					}
				],
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onShow() {},
		onLoad(options) {
			console.log('options');
			this.statusList = [{
					id: '',
					name: '全部'
				},
				{
					id: '1',
					name: '开启'
				},
				{
					id: '0',
					name: '关闭'
				}
			];
			// this.pList = [];
			this.getData();
		},
		computed: {},

		filters: {
			filterSType(type) {
				if (type == 3) {
					return '按年限';
				} else if (type == 1) {
					return '按比例';
				} else {
					return '不分成';
				}
			}
		},
		methods: {
			getData() {
				const params = {
					export: true,
					// customPrice: 0
				}
				siteList(params).then(res => {
					this.pList = res.data

					this.pList.forEach(item => {
						item.slt = false
					})
					const managerIds = uni.getStorageSync('selectSiteIds')
					this.pList.forEach(item => {
						if (managerIds.includes(item.id)) {
							item.slt = true
						}
					})
					this.$forceUpdate();
					this.checkNumsHand()
				})
			},
			toggleSlt(i, row) {
				this.pList[i].slt = !row.slt;
				this.$forceUpdate();
				this.checkNumsHand();
			},
			emptySlt() {
				this.pList.forEach((item) => {
					item.slt = false;
				});
				this.$forceUpdate();
				this.checkNumsHand();
			},
			overSlt() {
				if (this.checkNums < 1) {
					uni.showToast({
						title: '未选择网点',
						icon: 'none',
						duration: 1500
					});
					return;
				}


				const arr = []
				this.pList.forEach(item => {
					if (item.slt) {
						arr.push(item.id)
					}
				})
				uni.setStorageSync('selectSiteIds', arr)
				uni.navigateBack()
			},
			checkNumsHand() {
				const arr = this.pList.filter(item => item.slt)
				this.checkNums = arr.length
			},
			//展示状态选项
			handleShowStatus() {
				this.showStatus = true
			},
			//选择状态
			statusSelect(e) {
				this.stautsId = e.id
				this.filterTxt = e.name
				if (this.stautsId == '') {
					this.filterTxt = '定价权限'
				}
				this.showStatus = false
				this.mescroll.triggerDownScroll()
			},
			searchHand(value) {
				this.searchTxt = value
				this.mescroll.triggerDownScroll()
			},
			clearSearch() {
				this.searchTxt = ''
				this.mescroll.triggerDownScroll()
			},
		}
	}
</script>

<style lang="scss" scoped>
	.page-content {
		height: calc(100vh - 40rpx);
		background-color: #fafafa;
		padding: 20rpx 0;
		font-size: 28rpx;
		color: #222;
		font-family: PingFangSC;

		.bottom-btn {
			display: flex;
			justify-content: space-between;
			padding: 0 40rpx;
			position: fixed;
			bottom: 0;
			left: 0;
			width: calc(100vw - 80rpx);
			text-align: center;
			background-color: #fff;
			padding-top: 30rpx;
			padding-bottom: 40rpx;
			z-index: 1;

			.btn-orange {
				width: calc(55%);
				height: 96rpx;
				background: linear-gradient(270deg, #ff6a00 0%, #ff9900 100%);
				border-radius: 96rpx;
				font-size: 32rpx;
				color: #ffffff;
				line-height: 96rpx;
			}

			.btn-cancel {
				width: calc(40% - 20rpx);
				height: 96rpx;
				background-color: #fff;
				border: 2rpx solid #ff6a00;
				border-radius: 96rpx;
				justify-content: center;
				font-size: 32rpx;
				color: #ff6a00;
				line-height: 96rpx;
			}
		}

		::v-deep .u-album__row__wrapper__text {
			opacity: 0;
		}

		// ::v-deep .u-icon__icon {
		// 	font-size: 32rpx !important;
		// }

		.table-row {
			margin-bottom: 20rpx;
			background-color: #fff;
			border-radius: 12rpx;
			padding: 20rpx 30rpx;

			.top {
				display: flex;
				align-items: center;
				border-bottom: 2rpx solid #f6f6f6;
				padding-bottom: 20rpx;
				margin-bottom: 20rpx;
				position: relative;

				.checked {
					position: absolute;
					top: 14px;
					right: 20px;
				}

				.head {
					width: 100rpx;
					height: 100rpx;
					border-radius: 50%;
					overflow: hidden;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 24rpx;
					background-color: #fff4eb;
					margin-right: 20rpx;

					text {
						padding: 10px 0;
						text-align: center;
					}
				}

				.right {
					.siteName {
						color: #333;
						margin-bottom: 8rpx;
					}

					.phone {
						font-size: 24rpx;
						color: #999;
					}
				}
			}

			.bot {
				display: grid;
				grid-template-columns: 1fr 1fr;
				row-gap: 20rpx;

				.cell {
					text-align: left;
					color: #333;
					display: flex;
					align-items: center;

					image {
						width: 30rpx;
						margin-right: 10rpx;
					}
				}
			}
		}

		.search {
			position: fixed;
			top: 0;
			left: 20rpx;
			width: calc(100vw - 40rpx);
			z-index: 9;
			padding: 20rpx 0;
			background-color: #fafafa;
			display: flex;
			align-items: center;
			margin-right: 10rpx;

			.all-point {
				height: 72rpx;
				border-radius: 12rpx;
				display: flex;
				align-items: center;
				color: #666666;
				justify-content: flex-end;
				margin-right: 10rpx;
				background-color: #fff;
				padding: 0 20rpx;
			}
		}
	}

	.item-list {
		padding: 0 20rpx;
		padding-bottom: 140rpx;
		background-color: #fafafa;
	}
</style>