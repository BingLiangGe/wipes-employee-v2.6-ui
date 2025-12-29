<template>
	<view class="page-content">
		<u-navbar title="选择货柜" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333', 'font-size': '32rpx' }" leftIconSize="20px"></u-navbar>
		<view class="search-mian">
			<view class="main-left">
				<view @click="showStatus = true" class="all-point">
					<view class="main-left-text">{{ locationName ? locationName : '全部点位' }}</view>
					<u-icon name="arrow-down" style="margin: 8rpx 0 0 4rpx"></u-icon>
				</view>
			</view>
			<view class="total">共 {{ totalSize }} 条</view>
		</view>
		<view class="item-list">
			<template v-if="pList.length > 0">
				<view class="table-row" v-for="(item, rowIndex) in pList" :key="rowIndex"
					@click="toggleSlt(rowIndex, item)">
					<view class="top">

						<view class="right">
							<view class="name">
								{{ item.containerName }}
								<view class="typeName">
									{{ item.typeName }} 通道 {{ item.nums }}
								</view>
							</view>
							<view class="phone">模版名称：{{ item.templateName }}</view>
						</view>
						<label class="checked">
							<u-icon v-if="item.slt" name="checkmark-circle-fill" color="#FF6A00" size="48"></u-icon>
							<u-icon v-else name="checkmark-circle-fill" color="#e0e0e0" size="48"></u-icon>
						</label>
						<image :src="DiglogIcon.container"
							class="cImg" mode="widthFix"></image>
					</view>
					<view class="bot">
						<view class="cell fr" v-if="loginRole == 'agent'">
							<image src="../../static/desk/desk-wd.svg" mode="widthFix"></image>
							网点：{{ item.siteName || '-' }}
						</view>
						<view class="cell dj">
							<image src="../../static/desk/desk-dw.svg" mode="widthFix"></image>
							点位：{{ item.locationName || '-' }}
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
			<view class="btn-cancel" @click="allSlt">
				<view class="dig"></view>
				<u-checkbox-group v-model="checked">
					<u-checkbox activeColor="#ff7000" label="全 选" size="16px" iconSize="16px"></u-checkbox>
				</u-checkbox-group>
			</view>
			<view :class="['btn-orange']" @click="overSlt">
				<view>
					确 认
					<text style="font-size: 12px">（ 已选 {{ checkNums }} 个 ）</text>
				</view>
			</view>
		</view>
		<u-action-sheet :show="showStatus" title="选择点位" @close="showStatus = false">
			<slot>
				<scroll-view scroll-y style="min-height: 40rpx; max-height: 60vh">
					<view class="my-sheet-item" :class="{ 'my-sheet-item-active': locationId == item.id }"
						v-for="(item, index) in pointList" :key="index" @click="onConfirm(item)">
						{{ item.label }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
	</view>
</template>

<script>
	import {
		listContainer,
		locationList
	} from '@/api/commonApi.js';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		data() {
			return {
				pList: [],
				totalSize: 0,
				checkNums: 0,
				typeCode: '',
				siteId: '',
				locationId: '',
				loginRole: '',
				locationName: '',
				pointList: [],
				showStatus: false,
				checked: [],
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
		},
		onLoad(options) {
			if (options) {
				const {
					sId,
					tId
				} = options
				this.typeCode = tId
				this.siteId = sId
			}
			this.getData();
			this.getLocationList()
		},
		watch: {
			pList: {
				handler(newVal, oldVal) {
					if (newVal.every(item => item.slt)) {
						this.checked = ['']
					} else {
						this.checked = []
					}
				},
				deep: true // 启用深度监听
			}
		},

		methods: {
			//获取点位列表
			async getLocationList() {
				try {
					const params = {
						export: true
					};
					const res = await locationList(params);
					if (res.code == 200) {
						const data = res.data.map((item) => ({
							id: item.locationId,
							label: item.locationName
						}));
						this.pointList = [{
								id: '',
								label: '全部'
							},
							...data
						];
					}
				} catch (e) {}
			},
			onConfirm(item) {
				uni.removeStorageSync('selectContainerIds')
				this.locationId = item.id;
				this.locationName = item.label === '全部' ? '全部点位' : item.label;
				this.showStatus = false;
				this.getData();
			},
			getData() {
				const params = {
					export: true,
					typeCode: this.typeCode,
					siteId: this.siteId,
					locationId: this.locationId,
				}
				listContainer(params).then(res => {
					this.pList = res.data

					this.pList.forEach(item => {
						item.slt = false
					})
					this.totalSize = res.total
					const managerIds = uni.getStorageSync('selectContainerIds')
					this.pList.forEach(item => {
						if (managerIds.includes(item.containerId)) {
							item.slt = true
						}
					})
					this.$forceUpdate();
					this.checkNumsHand()
				})
			},
			toggleSlt(i, row) {
				row.slt = !row.slt;
				this.$set(this.pList, i, row);
				this.$forceUpdate();
				this.checkNumsHand();
			},
			allSlt() {
				if (this.checked.length) {
					this.checked = []
				} else {
					this.checked = ['']
				}
				if (this.checked.length) {
					this.pList.forEach((item) => {
						item.slt = true;
					});
					this.$forceUpdate();
					this.checkNumsHand();
				} else {
					this.pList.forEach((item) => {
						item.slt = false;
					});
					this.$forceUpdate();
					this.checkNumsHand();
				}

			},
			overSlt() {
				if (this.checkNums < 1) {
					uni.showToast({
						title: '未选择货柜',
						icon: 'none',
						duration: 1500
					});
					return;
				}


				const arr = []
				this.pList.forEach(item => {
					if (item.slt) {
						arr.push(item.containerId)
					}
				})
				uni.setStorageSync('selectContainerIds', arr)
				uni.navigateBack()
			},
			checkNumsHand() {
				const arr = this.pList.filter(item => item.slt)
				this.checkNums = arr.length
			},

		}
	}
</script>

<style lang="scss" scoped>
	.page-content {
		height: calc(100vh - 40rpx);
		background-color: #fafafa;
		padding-bottom: 20rpx;
		font-size: 28rpx;
		color: #222;
		font-family: PingFangSC;

		.search-mian {
			color: #666666;
			padding: 20rpx;
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding-left: 36rpx;

			.main-left {
				display: flex;
			}

			.all-point {
				border-radius: 12rpx;
				display: flex;
				align-items: center;
				justify-content: flex-end;

				// padding: 0 20rpx;

				.main-left-text {
					margin-right: 10rpx;
					white-space: nowrap;
				}
			}
		}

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
				height: 90rpx;
				background: linear-gradient(270deg, #ff6a00 0%, #ff9900 100%);
				border-radius: 90rpx;
				font-size: 32rpx;
				color: #ffffff;
				line-height: 96rpx;
			}

			.btn-cancel {
				width: calc(40% - 20rpx);
				height: 90rpx;
				background-color: #fff;
				border: 2rpx solid #eee;
				border-radius: 90rpx;
				font-size: 32rpx;
				color: #aaa;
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
					>text {
						font-size: 14px !important;
					}
				}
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
					top: -20rpx;
					right: -30rpx;
				}

				.cImg {
					width: 120rpx;
					position: absolute;
					top: 0;
					right: 30rpx;
					border-radius: 50%;
				}

				.right {
					.name {
						font-weight: bold;
						font-size: 32rpx;
						color: #333;
						margin-bottom: 10rpx;
						white-space: nowrap;
						overflow: hidden;

						.typeName {
							// max-width: 30vw;
							border-radius: 30rpx;
							padding: 6rpx 20rpx;
							color: #0075FF;
							background-color: #D7EAFF;
							font-size: 24rpx;
							font-weight: normal;
							text-overflow: ellipsis;
							overflow: hidden;
							margin-top: 10rpx;
						}
					}

					.phone {
						font-size: 24rpx;
						color: #999;
					}
				}
			}

			.bot {
				display: grid;
				grid-template-columns: 1fr;
				row-gap: 14rpx;

				.cell {
					text-align: left;
					color: #333;
					display: flex;
					align-items: center;

					image {
						width: 28rpx;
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