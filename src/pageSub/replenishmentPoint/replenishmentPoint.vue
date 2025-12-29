<template>
	<view class="restock-point">
		<u-navbar title="补货点位" :placeholder="true" leftIconSize="36rpx" :autoBack="true"></u-navbar>
		<view class="search" style="margin: 20rpx">
			<u-search v-model="searchTxt" :clearabled="true" :showAction="false" height="70" shape="square"
				searchIconSize="40" bgColor="#fff" searchIconColor="#666" @search="searchHand"
				@clear="clearSearch"></u-search>
			<view v-if="loginRole == 'agent'" @click="showStatus = true" class="all-site">
				<view class="main-left-text">{{ siteName ? siteName : '全部网点' }}</view>
				<u-icon name="arrow-down" style="margin: 8rpx 0 0 4rpx"></u-icon>
			</view>
		</view>
		<view class="title-box">
			<view class="view-line"></view>
			<view class="title-text">可补货点位：{{nLength}}个</view>
		</view>
		<template v-if="nList.length > 0">
			<view class="view-item" v-for="(item, index) in nList" :key="index"
				@click="toHand(item.locationId,item.locationName)">
				<view class="item-top">
					<view class="left">
						<view class="img-bg">
							<image class="img" src='../../static/employee/def-point-icon.png' mode="widthFix"></image>
						</view>
					</view>
					<view class="right">
						<view class="line-1">
							<view class="line-1-left">{{item.locationName}}</view>
							<view class="line-1-right">
								<text>查看</text><u-icon name="arrow-right" color="#0075FF" size="28"></u-icon>
							</view>
						</view>
						<view class="line-1-1">
							网点：{{item.siteName}}
						</view>
						<view class="line-1-1">
							地址：{{item.address}}
						</view>
					</view>
				</view>
				<view class="line-2">
					<view class="line-2-item">可补商品：<text style="color: #333;">{{item.fillCargoProduct}}</text></view>
					<view class="line-2-item">可补货柜：<text style="color: #333;">{{item.fillCargoContainer}}</text></view>
				</view>
			</view>
		</template>
		<view v-else class="empty" style="display: flex; justify-content: center; margin: 2vh">
			<image :src="DiglogIcon.empty"
				mode="widthFix" style="width: 40vw"></image>
		</view>
		<u-action-sheet :show="showStatus" title="选择网点" @close="showStatus = false">
			<slot>
				<scroll-view scroll-y style="min-height: 40rpx; max-height: 60vh">
					<view class="my-sheet-item" :class="{ 'my-sheet-item-active': siteId == item.id }"
						v-for="(item, index) in sList" :key="index" @click="onConfirm(item)">
						{{ item.name }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
	</view>
</template>

<script>
	import {
		fillCargoLocation
	} from "@/api/scan.js"
	import {
		siteList
	} from '@/api/commonApi.js';
	import configService from '@/common/service/config.service.js';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		data() {
			return {
				//不需要补货列表
				fList: [],
				fLength: 0,
				//需要补货列表
				nList: [],
				nLength: 0,
				searchTxt: '',
				showStatus: false,
				sList: [],
				siteId: '',
				siteName: '',
				loginRole: '',
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onLoad(options) {
			//1需要补货
			this.getCargoLocationList(1)
			siteList({
				export: true
			}).then(res => {
				this.sList = res.data.map(item => {
					return {
						id: item.id,
						name: item.siteName,
					}
				})
				this.sList.unshift({
					id: '',
					name: '全部'
				})
			})
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
		},
		methods: {
			onConfirm(item) {
				this.siteId = item.id;
				this.siteName = item.name === '全部' ? '全部网点' : item.name;
				this.showStatus = false;
				this.getCargoLocationList(1)
			},
			searchHand(value) {
				this.searchTxt = value
				//1需要补货
				this.getCargoLocationList(1)
			},
			clearSearch() {
				this.searchTxt = ''
				//1需要补货
				this.getCargoLocationList(1)
			},
			//获取可补货点位列表
			getCargoLocationList(needFillCargo) {
				let params = {}
				params.needFillCargo = needFillCargo
				params.export = true
				params.locationName = this.searchTxt
				if (this.siteId) {
					params.siteId = this.siteId
				} else {
					delete params.siteId
				}
				fillCargoLocation(params).then((res) => {
					if (needFillCargo == 0) {
						this.fList = res.data
						this.fLength = res.data.length
					} else if (needFillCargo == 1) {
						this.nList = res.data
						this.nLength = res.data.length
					}
				})

			},
			//点击查看时跳转
			toHand(locationId, locationName) {
				uni.navigateTo({
					url: "/pageSub/restock-list/restock-list?locationId=" + locationId + '&locationName=' +
						locationName
				})
			},
		}
	}
</script>

<style lang="scss" scoped>
	.restock-point {
		width: 100vw;
		min-height: 100vh;
		background-color: #fafafa;
		overflow-x: hidden;

		.search {
			display: flex;
			align-items: center;

			.all-site {
				border-radius: 12rpx;
				display: flex;
				align-items: center;
				margin-left: 20rpx;
				color: #666;
				font-size: 24rpx;
				letter-spacing: 2rpx;

				.main-left-text {
					margin-right: 10rpx;
					white-space: nowrap;
					max-width: 40vw;
					overflow: hidden;
					text-overflow: ellipsis;
				}
			}
		}

		.title-box {
			display: flex;
			align-items: center;
			margin: 20rpx 30rpx;

			.view-line {
				width: 8rpx;
				height: 28rpx;
				border-radius: 6px;
				background-color: #FF6A00;
				margin-right: 8rpx;
			}

			.title-text {
				font-family: PingFang SC;
				font-size: 32rpx;
				font-weight: 400;
				line-height: 45rpx;
				color: #333333;
			}
		}

		.view-item {
			margin: 20rpx 30rpx;
			padding: 20rpx;
			border-radius: 12rpx;
			background-color: #fff;

			.item-top {
				display: flex;
				align-items: center;
				border-bottom: 1px solid #F5F5F5;
			}

			.left {
				margin-right: 30rpx;

				.img-bg {
					width: 100rpx;
					height: 100rpx;
					background-color: #ecf5ff;
					border-radius: 50%;
					display: flex;
					align-items: center;
					justify-content: center;

					.img {
						width: 50%;
						display: block;
					}
				}

			}

			.right {
				padding-bottom: 18rpx;
				flex: 1;

				.line-1 {
					display: flex;
					justify-content: space-between;
					align-items: center;
					margin: 12rpx 0 0 0;

					.line-1-left {
						font-size: 30rpx;
						font-weight: 600;
						line-height: 42rpx;
						color: #333333;
						max-width: 60vw;
						overflow: hidden;
						white-space: nowrap;
						text-overflow: ellipsis;
					}

					.line-1-right {
						display: flex;
						align-items: center;
						font-size: 26rpx;
						font-weight: 400;
						line-height: 36rpx;
						color: #0075FF;
					}
				}

				.line-1-1 {
					font-size: 22rpx;
					font-weight: 400;
					color: #666;
					margin-top: 6rpx;
				}

			}
		}

		.line-2 {
			display: flex;
			margin-top: 30rpx;

			.line-2-item {
				font-size: 24rpx;
				color: #999999;
				margin-right: 40rpx;
			}
		}
	}
</style>