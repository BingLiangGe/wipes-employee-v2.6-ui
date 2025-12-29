<template>
	<view class="restock">
		<u-navbar title="补货清单" :placeholder="true" leftIconSize="36rpx" :autoBack="true"></u-navbar>
		<view class="top-menu">
			<view :class="['item','l-m', {'active': tIndex == 1 }]" @click="tabHand(1)">
				<view><text>按商品</text>查看</view>
				<image :src="tIndex == 1 ? '../../static/img/l_a.svg' : '../../static/img/l.svg'" mode="widthFix">
				</image>
			</view>
			<view :class="['item','r-m', {'active': tIndex == 2 }]" @click="tabHand(2)">
				<view><text>按货柜</text>查看</view>
				<image :src="tIndex == 2 ? '../../static/img/r_a.svg' : '../../static/img/r.svg'" mode="widthFix">
				</image>
			</view>
		</view>
		<view class="search" style="margin-bottom: 20rpx;display: flex;">
			<u-search v-model="searchTxt" :clearabled="true" :showAction="false" height="70" shape="square"
				searchIconSize="40" bgColor="#fff" searchIconColor="#666" @search="searchHand"
				@clear="clearSearch"></u-search>
			<view v-if="tIndex == 2 && loginRole == 'agent'" @click="showSite = true" class="all-point">
				<view class="txt">{{ siteName ? siteName : '全部网点' }}</view>
				<u-icon name="arrow-down" style="margin: 8rpx 0 0 4rpx;"></u-icon>
			</view>
			<view @click="handleshowPoint" class="all-point">
				<view class="txt">{{locationName?locationName:'全部点位'}}</view>
				<u-icon name="arrow-down" style="margin: 8rpx 0 0 4rpx;"></u-icon>
			</view>
		</view>
		<u-tabs v-if="tIndex == 2" :activeStyle="{ color: '#FF6A00' }" :inactiveStyle="{ color: '#666666 ' }"
			lineColor="#FF6A00" lineWidth="30px" :is-scroll="false" left='10px' lineHeight="2px" :list="typeList"
			@click="handleClick" :current="current"></u-tabs>
		<view class="title-box">
			<view class="view-line"></view>
			<view class="title-text" v-if="tIndex == 1">补货商品总数：{{ allProNums }}个</view>
			<view class="title-text" v-else>货柜数量：{{ totalSize }}个</view>
		</view>
		<view class="item-list">
			<mescroll-body height="auto" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="pList.length > 0">
					<view class="view-item" v-for="(item, index) in pList" :key="index">
						<!-- 按商品 -->
						<view v-if="tIndex == 1" class="p-item item">
							<view class="left">
								<view class="img">
									<u-album :urls="item.productAlbumPics" :maxCount="1" :multipleSize="88"
										keyName="src2"></u-album>
								</view>
								<view class="text">
									<view class='top-line'>
										<text class="name"
											:style="{'maxWidth':(item.cellStatus==0||item.cellStatus==2)?'21vw':'53vw'}">{{ item.productName }}</text>
										<view class="sold-box" v-if='item.cellStatus==0'
											style="background-color:#ffefef;">
											<text :style="{ 'color': '#F33C38'}">无货{{ item.showTime || '-' }}</text>
										</view>
										<view class="sold-box" v-else-if='item.cellStatus==2'>
											<text :style="{ 'color': '#ff8229'}">缺货{{ item.showTime || '-' }}</text>
										</view>
									</view>
									<view class="b">
										数量：{{ item.nums }}
									</view>
								</view>
							</view>
							<view class="right" @click="toHand(item.productId, item.productName, item.nums)">
								<text>查看</text><u-icon name="arrow-right" color="#0075FFf" size="28"></u-icon>
							</view>
						</view>
						<!-- 按货柜 -->
						<view v-else class="pro-item">
							<view class='top'>
								<view class='top-left'>
									<image src='../../static/employee/def-point-icon.png'></image>
									<view class='text'>点位：{{item.locationName}}</view>
								</view>
								<view></view>
							</view>
							<view class='bottom'>
								<view class='bottom-left'>
									<image :src='item.productAlbumPics' mode="widthFix"></image>
								</view>
								<view class='bottom-right'>
									<view class='bottom-right-top'>
										<view class="top-left">{{item.containerName}}</view>
										<!-- 缺货 -->
										<view class='top-right' v-if="item.cellStatus==0"
											style="background-color: #ffefef;">
											<view style="color: #F33C38;">无货{{item.showTime}}</view>
										</view>
										<view class='top-right' v-else-if="item.cellStatus==2">
											<view>缺货{{item.showTime}}</view>
										</view>
										<view v-else></view>
									</view>
									<view style="margin-bottom: 10rpx;font-size: 24rpx;">网点：<text>{{ item.siteName || '-' }}</text>
									</view>
									<view class='bottom-right-bottom'>
										
										<view class='pro-nums'>商品：<text
												style="color: #FF6A00;">{{ item.productQuantity || '0' }}/{{ item.ceilingQuantity || '0' }}</text>
										</view>
										<view style="display: flex;align-items: center;"
											@click="handleLaunched(item.containerId)">
											<view>可补：{{ item.stockOutQuantity || '0'}}</view><u-icon
												:name="item.launched?'arrow-up':'arrow-down'" color="#707070"
												size="28"></u-icon>
										</view>
									</view>
								</view>
							</view>
							<view class='launched-box' v-if='item.launched'>
								<view class='launched' v-for="e in item.voList" :key="e.ordinal">
									<view class='launched-item'>通道{{e.ordinal}}：{{e.productName}}
										<view class='count'>{{e.stockOutQuantity}}</view>
									</view>
								</view>
							</view>
						</view>
					</view>
				</template>
				<view v-else class="empty" style="display: flex;justify-content: center;margin-top: 10vh;">
					<image
						:src="DiglogIcon.empty"
						mode="widthFix" style="width: 60vw;"></image>
				</view>
			</mescroll-body>
		</view>
		<u-action-sheet :show="showPoint" title="请选择点位" @close="showPoint = false">
			<slot>
				<scroll-view scroll-y style="min-height: 40rpx; max-height: 60vh">
					<view class="my-sheet-item" :class="{ 'my-sheet-item-active': locationId == item.locationId }"
						v-for="(item, index) in pointList" :key="index" @click="pointSelect(item)">
						{{ item.name }}
					</view>
				</scroll-view>
			</slot>
			
		</u-action-sheet>
		<u-action-sheet :show="showSite" title="选择网点" @close="showSite = false">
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
		http
	} from '@/common/service/service.js'
	import MescrollMixin from "@/components/mescroll-uni/mescroll-mixins.js";
	import {
		getRestockList_c,
		getRestockList_p,
	} from "@/api/scan.js"
	import configService from '@/common/service/config.service.js';
	import {
		getTimeDifference
	} from "@/common/util/vue-py.js"
	import {
		siteList,
		getLocationList
	} from '@/api/commonApi.js'
	import { forEach } from '../../common/luch-request/utils';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		mixins: [MescrollMixin],
		data() {
			return {
				typeList: [{
						name: '全部',
						value: ''
					}, {
						name: '无货',
						value: 0
					},
					{
						name: '缺货',
						value: 2
					}
				],
				current: '0',
				cellStatus: '',
				pointList: [],
				showPoint: false,
				showSite: false,
				tIndex: 1,
				locationName: '',
				locationId: '',
				totalSize: 0,
				pList: [],
				sList: [],
				searchTxt: '',
				fillCargoStatus: '',
				loginRole: '',
				siteId: '',
				siteName: '',
				allProNums: 0,
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onLoad(options) {
			this.locationId = options.locationId
			this.locationName = options.locationName
			this.current = '0'
			this.getLocationListFun()
			this.getSList()
			
			const {
				tag,
				f,
			} = options
			tag && (this.cellStatus = tag)
			if(tag * 1 < 3){
				this.current = tag
				// 直接进入无货
				if (this.current == 1) {
					this.cellStatus = 0
				}
			}
			if (tag == 10) {
				this.cellStatus = ''
			}
			if (f == 'cab') {
				tag && (this.tIndex = 2)
			}

		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
		},
		methods: {
			getSList() {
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
			handleClick(tagItem) {
				clearTimeout(this.timer)
				this.current = tagItem.index
				this.cellStatus = tagItem.value
				this.mescroll.triggerDownScroll()
			},
			//选择点位
			pointSelect(e) {
				this.locationName = e.name
				this.locationId = e.locationId
				this.showPoint = false
				this.mescroll.triggerDownScroll()
			},
			onConfirm(item) {
				this.locationName = ''
				this.locationId = ''
				this.siteId = item.id;
				this.siteName = item.name === '全部' ? '全部网点' : item.name;
				this.showSite = false;
				this.getLocationListFun()
				this.mescroll.triggerDownScroll()
			},
			//获取点位列表
			getLocationListFun() {
				getLocationList({ export: true, siteId: this.siteId }).then((res) => {
					const rows = res.data
					this.pointList = rows.map(item => {
						return {
							name: item.locationName,
							locationId: item.locationId,
						}
					})
					this.pointList.unshift({
						locationId: '',
						name: '全部点位',
					})
				})
			},

			//展开某个补货item
			handleLaunched(containerId) {
				this.pList = this.pList.map(item => {
					if (item.containerId === containerId) {
						return {
							...item,
							launched: !item.launched
						};
					} else {
						return {
							...item,
							launched: false,
						};
					}
				});
			},
			//展示点位选项
			handleshowPoint() {
				this.showPoint = true
			},
			//选择某个点位，确定的回调
			handlePointConfirm() {
				this.showPoint = false
			},
			toHand(id, name, nums) {
				const lid = this.locationId || ''
				uni.navigateTo({
					url: `/pageSub/restock-item-list/restock-item-list?tIndex=${this.tIndex}&keyId=${id}&name=${name}&nums=${nums}&locationId=${lid}`
				})
			},
			tabHand(ind) {
				this.allProNums = 0
				this.pList = []
				this.tIndex = ind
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

			async upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = page.size; // 页长, 默认每页10条

				// this.mescroll.endErr()
				//					fillCargoStatus: this.fillCargoStatus,
				const params = {
					pageNum: pageNum,
					pageSize: pageSize,
					needFillCargo: 1,
					locationId: this.locationId
				}
				let _result = {}
				if (this.tIndex == 1) {
					this.allProNums = 0
					params.productName = this.searchTxt
					delete params.siteId
					delete params.containerName
					delete params.cellStatus
					params.export = true
					_result = await getRestockList_p(params)
					_result.data.forEach(p => {
						this.allProNums += p.nums
					})
				} else {
					delete params.productName
					params.containerName = this.searchTxt 
					params.cellStatus = this.cellStatus
					if (this.siteId) {
						params.siteId = this.siteId
					} else {
						delete params.siteId
					}
					
					if (this.cellStatus === '') {
						delete params.cellStatus
						params['cellStatusList'] = [0, 2]
					}
					_result = await getRestockList_c(params)
				}
				// 接口返回的当前页数据列表 (数组)
				let curPageData = _result.data || [];
				// 接口返回的当前页数据长度
				let curPageLen = curPageData.length;
				// 处理商品图片显示
				if (this.tIndex == 1 && curPageLen > 0) {
					curPageData.forEach(item => {
						if (item.updateTime) {
							item.showTime = getTimeDifference(item.updateTime)
						}
						if (item.albumPics) {
							const _imgArr = item.albumPics.split(',')
							item.productAlbumPics = _imgArr.map(img => {
								return configService.apiUrl + '/prod-api' + img
							})
						}
					})
				} else {
					curPageData.forEach(item => {
						if (item.updateTime) {
							item.showTime = getTimeDifference(item.updateTime)
						}
						if (item.albumPics) {
							const _imgArr = item.albumPics.split(',')
							item.productAlbumPics = _imgArr.map(img => {
								return configService.apiUrl + '/prod-api' + img
							})
						} else {
							item.productAlbumPics =
								'https://hge-test.lcllq.com/profile/upload/2025/05/23/1_20250523162047A008.png'
						}
						item.launched = false
					})
				}
				// 接口返回的总数据量
				this.totalSize = _result.total;

				//设置列表数据
				if (page.num == 1) this.pList = []; //如果是第一页需手动置空列表
				this.pList = this.pList.concat(curPageData); //追加新数据
				// 请求成功,隐藏加载状态
				//方法一(推荐): 后台接口有返回列表的总数据量 totalSize
				this.mescroll.endBySize(pageSize, this.totalSize);
			},
		}
	}
</script>

<style lang="scss" scoped>
	.all-point {
		height: 72rpx;
		border-radius: 12rpx;
		display: flex;
		align-items: center;
		color: #666666;
		justify-content: flex-end;
		background-color: #fff;
		margin-left: 12rpx;
		padding: 0 12rpx;
		.txt {
			font-size: 24rpx;
			max-width: 25vw;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	.restock {
		min-height: 100vh;
		background-color: #fafafa;
		padding: 0 20rpx;
		font-size: 28rpx;
		color: #222;
		font-family: PingFangSC;
		letter-spacing: 2rpx;

		::v-deep .u-tabs {
			padding: 0;

			.u-tabs__wrapper__nav__item {
				width: 25vw !important;
			}

			.u-tabs__wrapper__nav__line {
				margin-left: -5.5%;
				width: 100rpx !important;
				left: 10px;
			}
		}

		::v-deep .u-album__row__wrapper__text {
			opacity: 0;
		}

		::v-deep.u-search__content {
			flex-direction: row-reverse;
		}

		.top-menu {
			margin-top: 20rpx;
			display: flex;
			justify-content: space-between;
			margin-bottom: 20rpx;

			.item {
				flex: 1;
				display: flex;
				justify-content: space-between;
				background-color: #fff;
				height: 78rpx;
				border-radius: 8rpx;
				padding: 30rpx 20rpx;
				padding-left: 30rpx;
				transition: all 0.2s linear;

				text {
					padding-bottom: 10rpx;
					border-bottom: 2rpx solid #F2F2F2;
				}

				image {
					width: 100rpx;
					vertical-align: top;
					margin-top: -10rpx;
				}
			}

			.item.l-m {
				margin-right: 10rpx;
			}

			.item.r-m {
				margin-left: 10rpx;
			}

			.item.l-m.active {
				background: linear-gradient(to bottom, #FFFAF6 0%, #FFF4EC 100%);
				color: #FF6A00;

				text {
					border-bottom-color: #FF6A00;
				}
			}

			.item.r-m.active {
				background: linear-gradient(to bottom, #FCFDFF 0%, #DFEEFF 100%);
				color: #0075FF;

				text {
					border-bottom-color: #0075FF;
				}
			}
		}

		.title-box {
			display: flex;
			align-items: center;
			// padding: 20rpx;
			margin-top: 0;
			padding-top: 20rpx;
			background-color: #fafafa;
			position: relative;
			z-index: 2;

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

		.item-list {
			.view-item {
				margin-bottom: 24rpx;

				.item {
					display: flex;
					justify-content: space-between;
					padding: 20rpx 40rpx;
					height: 100rpx;
					border-radius: 12rpx;
					background-color: #fff;
					margin-bottom: 20rpx;

					.left {
						display: flex;

						.img {
							margin-right: 30rpx;
							width: 100rpx;
							height: 100rpx;
							background-color: #f5f5f5;
							border-radius: 10rpx;
							display: flex;
							justify-content: center;
							align-items: center;
							overflow: hidden;
						}

						.text {

							display: flex;
							flex-direction: column;
							justify-content: space-between;
							font-size: 28rpx;
							padding: 6rpx 0;

							.top-line {
								display: flex;
								align-items: center;

								.name {
									font-size: 28rpx;
									overflow: hidden;
									white-space: nowrap;
									text-overflow: ellipsis;
								}

								.sold-box {
									font-size: 22rpx;
									font-weight: 400;
									line-height: 32rpx;
									border-radius: 6rpx;
									background: #fff2e9;
									padding: 0 6rpx;
									max-width: 30vw;
									margin-left: 10rpx;

									.b {
										font-size: 26rpx;
									}
								}
							}

						}
					}

					.right {
						display: flex;
						align-items: center;
						font-size: 28rpx;
						color: #0075FF;
						line-height: 100rpx;
						padding-left: 40rpx;
					}
				}

				.c-item {
					.text {
						.b {
							max-width: 42vw;
							color: #999;
							white-space: nowrap;
							overflow: hidden;
							text-overflow: ellipsis;
						}
					}

					.right {
						display: flex;
						flex-direction: column;
						justify-content: space-between;
						line-height: normal;
						text-align: right;

						text {
							height: 40rpx;
						}

						.num {
							color: #333;
							white-space: nowrap;
						}
					}
				}
			}
		}

		.pro-item {
			background-color: #fff;
			border-radius: 12rpx;
			padding: 20rpx;
			position: relative;

			.top {
				margin-bottom: 26rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding-bottom: 20rpx;
				border-bottom: 1px solid #F6F6F6;

				.top-left {
					display: flex;
					align-items: center;
					font-size: 26rpx;
					font-weight: 400;
					color: #333333;

					.text {
						width: 40vw;
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;
						margin-right: 20rpx;
						margin-left: 6rpx;
					}

					image {
						width: 24rpx;
						height: 24rpx;
						display: block;
					}
				}

			}

			.bottom {
				display: flex;

				.bottom-left {
					margin-right: 20rpx;

					image {
						width: 50px;
						border-radius: 3px;
						display: block;
					}
				}

				.bottom-right {
					flex: 1;

					.bottom-right-top {
						margin-bottom: 10rpx;
						font-size: 28rpx;
						font-weight: 600;
						color: #333;
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;
						display: flex;
						justify-content: space-between;

						.top-left {
							max-width: 45vw;
							overflow: hidden;
							text-overflow: ellipsis;
						}

						.top-right {
							height: 20rpx;
							padding: 10rpx;
							border-radius: 2px;
							font-weight: 400;
							color: #FF6A00;
							font-size: 22rpx;
							line-height: 20rpx;
							background-color: #fff2e9;
						}
					}

					.bottom-right-bottom {
						display: flex;
						font-size: 24rpx;
						justify-content: space-between;
					}
				}
			}

			.launched-box {
				width: 100%;
				height: auto;
				background-color: #fff;
				border-radius: 6rpx;
				padding: 20rpx;
				margin-left: -20rpx;

				.launched {
					margin: 0px;
					background: url('../../static/img/launched-bg.png') no-repeat;
					background-size: 100% 100%;
					background-size: cover;
					display: flex;
					flex-wrap: wrap;
					padding: 20rpx;

					.launched-item {
						padding: 6rpx 0rpx;
						color: #333333;
						font-size: 24rpx;
						font-weight: 400;
						align-items: center;
						display: flex;
						min-width: calc(50% - 10rpx);

						.count {
							font-size: 36rpx;
							margin-left: 10rpx;
						}
					}
				}

			}

		}
	}
</style>