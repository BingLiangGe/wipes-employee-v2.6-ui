<template>
	<view class="restock-item-list">
		<u-navbar title="补货详情" :placeholder="true" leftIconSize="36rpx" :autoBack="true"></u-navbar>
		<view class="top-bg">
			<!-- <view class="overlay"></view> -->
			<image src="https://xxx.packifys.com/profile/upload/2025/03/25/123_20250325104915A001.png" mode="widthFix">
			</image>
			<view class="text" style="50rpx">
				<view class="t">
					{{ topName }}
				</view>
				<view class="b">
					可补商品：{{ topNums }}
				</view>
			</view>
		</view>
		<u-tabs :activeStyle="{ color: '#FF6A00' }" :inactiveStyle="{ color: '#666666 ' }" lineColor="#FF6A00"
			lineWidth="30px" :is-scroll="false" left='10px' lineHeight="2px" :list="typeList" @click="handleClick"
			:current="current"></u-tabs>
		<view class="notice">
			<u-notice-bar bgColor='#fafafa' color='#FF6A00' text="温馨提示：开启货柜后；请在商品投放后关闭柜门，以免补货失败！"
				fontSize="22rpx"></u-notice-bar>
		</view>
		<view class="item-list" style="padding-top: 0;">
			<mescroll-body height="auto" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="pList.length > 0">
				<view class="view-item" v-for="(item, index) in pList" :key="index">
					<!-- 商品类型显示 -->
					<view class="pro-item" :style="{height: item.launched ? '' : '180rpx'}">
						<view class='top'>
							<view class='top-left'>
								<image src='../../static/employee/def-point-icon.png'></image>
								<view class='text'>点位：{{item.locationName}}</view>
							</view>
							<!-- 缺货 -->
							<view class='top-right' v-if="item.cellStatus==0" style="background-color: #ffefef;">
								<view style="color: #F33C38;">无货{{item.showTime}}</view>
							</view>
							<view class='top-right' v-else-if="item.cellStatus==2">
								<view>缺货{{item.showTime}}</view>
							</view>
							<view v-else></view>
						</view>
						<view class='bottom'>
							<view class='bottom-left'>
								<image :src='item.productAlbumPics'></image>
							</view>
							<view class='bottom-right'>
								<view class='bottom-right-top'>{{item.containerName}}</view>
								<view class='bottom-right-bottom'>
									<!-- <view class='name-text'>{{item.productName}}</view> -->
									<view class='pro-nums'>商品数量：<text style="color: #FF6A00;">{{item.productQuantity}}/{{item.ceilingQuantity}}</text>
									</view>
									<view style="display: flex;align-items: center;"
										@click="handleLaunched(item.containerId)">
										<view>可补：{{item.stockOutQuantity}}</view><u-icon
											:name="item.launched?'arrow-up':'arrow-down'" color="#707070"
											size="28"></u-icon>
									</view>
								</view>
							</view>
						</view>
						<view class='launched-box' v-if='item.launched'>
							<view class='launched' v-for="e in item.voList">
								<view class='launched-item'>通道{{e.ordinal}}：{{e.productName}}
									<view class='count'>{{e.stockOutQuantity}}</view>
								</view>
							</view>
						</view>
					</view>
				</view>
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 5vh">
					<image :src="DiglogIcon.empty" mode="widthFix" style="width: 50vw"></image>
				</view>
			</mescroll-body>
		</view>
	</view>
</template>

<script>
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
		fillCargoCount,
	} from '@/api/statitic';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	
	export default {
		mixins: [MescrollMixin],
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				typeList: [{
						name: '全部',
						value: ''
					},{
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
				topName: '',
				topNums: '',
				totalSize: 0,
				tIndex: 1,
				keyId: '',
				locationId: '',
				pList: [{
					id: 1
				}],
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onLoad(options) {
			const {
				tIndex,
				keyId,
				name,
				nums,
				locationId
			} = options
			this.tIndex = tIndex
			this.keyId = keyId
			this.topName = name
			this.locationId = locationId
			// if (tIndex == 1) {
			// 	this.topNums = nums
			// }
			fillCargoCount({cellStatusList:[0, 2], productId: keyId, locationId  }).then(res => {
				this.topNums = res.data || 0
			})
			
		},
		methods: {
			handleClick(tagItem) {
				clearTimeout(this.timer)
				this.current = tagItem.index
				this.cellStatus = tagItem.value
				this.mescroll.triggerDownScroll()
				const _p = { needFillCargo: 1, productId: this.keyId, locationId: this.locationId }
				if(this.current == 0) {
					_p['cellStatusList'] = [0, 2]
				} else {
					_p['cellStatusList'] = [this.cellStatus]
				}
				fillCargoCount(_p).then(res => {
					this.topNums = res.data || 0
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
			viewImg(imgs) {
				uni.previewImage({
					urls: imgs
				})
			},
			async upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = page.size; // 页长, 默认每页10条
				// this.mescroll.endErr()
				const params = {
					pageNum: pageNum,
					pageSize: pageSize,
					locationId: this.locationId
				}
				
				let _result = {}
				let curPageData = [];
				params.productId = this.keyId
				if(this.current == 0) {
					params['cellStatusList'] = [0, 2]
				} else {
					params['cellStatusList'] = [this.cellStatus]
				}
				params.needFillCargo = 1
				_result = await getRestockList_c(params)
				curPageData = _result.data;
				this.totalSize = _result.total;
				
				
				curPageData.forEach(item => {
					item.launched = false
					item.showTime = getTimeDifference(item.updateTime)
					if (item.albumPics) {
						const _imgArr = item.albumPics.split(',')
						item.productAlbumPics = _imgArr.map(img => {
							return configService.apiUrl + '/prod-api' + img
						})
					} else {
						item.productAlbumPics = this.DiglogIcon.container
							
					}
				})

				//设置列表数据
				if (page.num == 1) this.pList = []; //如果是第一页需手动置空列表
				this.pList = this.pList.concat(curPageData); //追加新数据

				// 请求成功,隐藏加载状态
				//方法一(推荐): 后台接口有返回列表的总数据量 totalSize
				this.mescroll.endBySize(pageSize, this.totalSize);
			},
		},
	}
</script>

<style lang="scss" scoped>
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

	.restock-item-list {
		min-height: 100vh;
		background-color: #fafafa;
		font-size: 28rpx;
		color: #222;
		transition: all 3000 linear;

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

		.notice {
			position: relative;
			z-index: 10;

			::v-deep .u-icon__icon {
				font-size: 32rpx !important;
			}
		}

		.top-bg {
			height: 200rpx;
			overflow: hidden;
			position: relative;
			z-index: 10;
			margin-bottom: 12rpx;

			image {
				width: 100%;
			}

			.overlay {
				position: absolute;
				inset: 0;
				z-index: 2;
				background-color: rgba(0, 0, 0, 0.55);
			}

			.text {
				position: absolute;
				top: 50rpx;
				left: 70rpx;
				z-index: 3;
				color: #fff;

				.t {
					font-size: 40rpx;
					font-weight: bold;
					color: #50321c;
				}

				.b {
					margin-top: 20rpx;
					font-size: 28rpx;
					color: #50321c;
				}
			}
		}

		.item-list {
			padding: 30rpx;

			.view-item {
				.pro-item {
					background-color: #fff;
					width: calc(100vw - 100rpx);
					border-radius: 12rpx;
					padding: 20rpx;
					position: relative;

					.top {
						display: flex;
						align-items: center;
						justify-content: space-between;
						margin-bottom: 40rpx;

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

					.bottom {
						display: flex;

						.bottom-left {
							margin-right: 20rpx;

							image {
								width: 44px;
								height: 44px;
								border-radius: 3px;
								display: block;
							}
						}

						.bottom-right {
							.bottom-right-top {
								margin-bottom: 20rpx;
								font-size: 28rpx;
								font-weight: 600;
								color: #333;
								width: 70vw;
								overflow: hidden;
								text-overflow: ellipsis;
								white-space: nowrap;
							}

							.bottom-right-bottom {
								display: flex;
								justify-content: space-between;
								font-size: 24rpx;
								font-weight: 400;
							}
						}
					}
				}

			}
		}

	}
</style>