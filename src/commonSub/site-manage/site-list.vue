<template>
	<view class="page-content">
		<view class="search-box" style="background: #fafafa;padding-bottom:20rpx;">
			<view class="search">
				<u-search v-model="searchTxt" :clearabled="true" :showAction="false" height="70" shape="square"
					bgColor="#fff" borderColor="#fafafa" searchIconColor="#666" @search="searchHand"
					@clear="clearSearch"></u-search>
				<view class="line"></view>
				<image src="../../static/img/magnifying-glass.svg" mode="widthFix" @click="searchHand(searchTxt)"></image>
			</view>
		</view>
		<view class="filter-row">
			<view @click="handleShowStatus" class="all-point">
				<view style="margin: 0 8rpx 0 0;">{{ filterTxt }}</view>
				<u-icon name="arrow-down"></u-icon>
			</view>
			
			<view class="total">共 {{ totalSize }} 条</view>
		</view>
		
		<view class="item-list">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="pList.length > 0">
					<view class="table-row" v-for="(item, rowIndex) in pList" :key="rowIndex"
						@click="handleAdd('0', item.id)">
						<view class="top">
							<view :class="['head', {'stop' : item.status}]">
								<text>{{ item.siteContacts }}</text>
							</view>
							<view class="right">
								<view class="siteName">
									{{ item.siteName }}
								</view>
								<view class="phone">
									手机号：{{ item.siteTel }}
								</view>
							</view>
						</view>
						<view class="bot">
							<view class="cell fr">
								<image src="../../static/desk/desk-zj.svg" mode="widthFix"></image>
								分润：{{ item | filterSType }}
							</view>
							<view class="cell staff ellipsis-bg" @click="toPage(`commonSub/staff/staff?siteId=${item.id}`)">
								<image src="../../static/desk/desk-cyg.svg" mode="widthFix"></image>
								员工数：{{ item.staffNums }}
								<!-- <image src="../../static/desk/desk-cksp.svg" style="margin-left: 10rpx;" mode="widthFix" /> -->
							</view>
							<view class="cell container ellipsis-bg" @click="toPage(`pageSub/my-container/my-container?siteId=${item.id}`)">
								<image src="../../static/employee/container-icon.svg" mode="widthFix"></image>
								货柜数：{{ item.containerNums }}
								<!-- <image src="../../static/desk/desk-cksp.svg" style="margin-left: 10rpx;" mode="widthFix" /> -->
							</view>
							
						</view>
						<view class="dj">
							<!-- <image src="../../static/desk/desk-dj.svg" mode="widthFix"></image> -->
							定价权限：{{ item.customPrice == 1 ? '开启' : '关闭' }}
						</view>
						<view class="zt" @click.stop="toggleStatus(item)">
							状态：
							<image v-if="item.status == 0" src="../../static/img/switch_y.svg" mode="widthFix"></image>
							<image v-else src="../../static/img/switch_n.svg" mode="widthFix"></image>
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
		<view class="bottom-btn">
			<view class="btn btn-orange" @click="handleAdd('1')">
				<view>新增网点</view>
			</view>
		</view>
		<u-modal :show="ifshowDel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="cSubmit" @cancel="ifshowDel = false">
			<view class="pop-content">
				<image v-if="!cSiteItem.status" :src="DiglogIcon.del_warn" mode="widthFix">
				</image>
				<image v-else :src="DiglogIcon.d_warn" mode="widthFix">
				</image>
				
				<view class="content-txt">是否{{ cSiteItem.status ? '启用' : '停用' }}该网点</view>
			</view>
		</u-modal>
		<u-action-sheet :show="showStatus" title="定价权限" @close="showStatus = false">
			<slot>
				<scroll-view scroll-y style="min-height: 160rpx;max-height: 60vh;">
					<view
						v-for="(item,index) in statusList"
						:class="['my-sheet-item', { 'my-sheet-item-active': stautsId == item.id }]"
						:key="index"
						@click="statusSelect(item)"
					>
						{{ item.name }}
					</view>
				</scroll-view>
			</slot>
			</u-action-sheet>
	</view>
</template>

<script>
	import {
		siteList,
	} from '@/api/commonApi.js'
	import {
		changeSiteStatus,
	} from '@/api/site.js'
	
	import MescrollMixin from "@/components/mescroll-uni/mescroll-mixins.js";
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		mixins: [MescrollMixin],
		data() {
			return {
				pList: [],
				totalSize: 0,
				searchTxt: '',
				stautsId: '',
				showStatus: false,
				statusList: [],
				filterTxt: '定价权限',
				ifshowDel: false,
				cSiteItem: '',
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onShow() {
			// this.pList = []
			// this.mescroll.triggerDownScroll()
		},
		onLoad(options) {
			this.statusList = [
				{ id: '', name: '全部' },
				{ id: '1', name: '开启' },
				{ id: '0', name: '关闭' }
			]
		},
		filters: {
			filterSType (type) {
				if (type.scaleType == 3) {
					if (Array.isArray(type.siteScaleList)) {
						return type.joinScale.join('、')
					} else {
						return '按年限'
					}
					// '按年限'
					// return type.scale + '%'
					
				} else if (type.scaleType == 1) {
					return type.scale + '%'
					// return  '按比例'
				} else {
					return '不分成'
				}
			},
		},
		methods: {
			//查看
			toPage(url) {
				uni.navigateTo({
					url
				});
			},
			toggleStatus(site) {
				this.cSiteItem = site
				this.ifshowDel = true
			},
			cSubmit() {
				const s = (this.cSiteItem.status == 0 ? 1 : 0)
				changeSiteStatus(this.cSiteItem.id, s).then(() => {
					uni.showToast({
						title: '编辑成功',
						icon: "success",
						mask: true,
						duration: 1500
					});
					this.cSiteItem.status = s
					this.ifshowDel = false
				}) 
			},
			handleAdd(v,id) {
				uni.navigateTo({
					url: `/commonSub/site-manage/site-info?add=${v}&sid=${id}`
				});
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
				console.log(value);
				this.searchTxt = value
				this.mescroll.triggerDownScroll()
			},
			clearSearch() {
				this.searchTxt = ''
				this.mescroll.triggerDownScroll()
			},
			async upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = 20; // 页长, 默认每页10条
				const params = {
					pageNum,
					pageSize: pageSize,
					customPrice: this.stautsId,
					siteName: this.searchTxt
				}
				let _result = []
				_result = await siteList(params)
				// 接口返回的当前页数据列表 (数组)
				let curPageData = _result.data || [];
				curPageData.forEach(item => {
					if (item.siteScaleList) {
						item.joinScale = item.siteScaleList.map(sc => {
							return sc.scaleRatio + "%"
						})
					}
				})
				// 接口返回的当前页数据长度
				let curPageLen = curPageData.length;
				// 处理货柜显示商品
				if (curPageLen > 0) {
					// curPageData.forEach(item => {
					// })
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
		}

		::v-deep .u-album__row__wrapper__text {
			opacity: 0;
		}
		::v-deep .u-icon__icon {
			font-size: 32rpx !important;
		}


		.table-row {
			margin-bottom: 20rpx;
			background-color: #fff;
			border-radius: 12rpx;
			padding: 20rpx 30rpx;
			position: relative;
			.dj {
				position: absolute;
				top: 20rpx;
				right: 20rpx;
				color: #FF6A00;
				padding: 6rpx 30rpx;
				background-color: #FFF4EB;
				font-size: 24rpx;
				border-radius: 26rpx;
			}
			.zt {
				position: absolute;
				right: 30rpx;
				top: 80rpx;
				font-size: 24rpx;
				color: #999;
				display: flex;
				align-items: center;
				image {
					width: 80rpx;
				}
			}
			.top {
				display: flex;
				align-items: center;
				border-bottom: 2rpx solid #F6F6F6;
				padding-bottom: 20rpx;
				margin-bottom: 20rpx;
				.head {
					width: 100rpx;
					height: 100rpx;
					border-radius: 50%;
					overflow: hidden;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 24rpx;
					background-color: #FFF4EB;
					margin-right: 20rpx;
					text {
						padding: 10px 0;
						text-align: center;
					}
				}
				.stop.head {
					background-color: #eee;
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
				
				.ellipsis-bg {
					color: #3190ff;
					margin-left: 0;
				}
				.fr {
					grid-column-start: 1;
					grid-column-end: 3;
				}
			}
		}


		.search-box {
			position: fixed;
			top: 0;
			left: 20rpx;
			z-index: 9;
		}
		.search {
			width: calc(100vw - 80rpx);
			margin: 20rpx 0;
			display: flex;
			align-items: center;
			margin-right: 10rpx;
			padding-right:20rpx;
			border: 1px solid #e1e1e1;
			background-color: #fff;
			border-radius: 12rpx;
			::v-deep .uicon-search {
				display: none !important;
			}
			image {
				width: 36rpx;
				vertical-align: middle;
			}
			.line {
				height: 44rpx;
				border-left: 1px solid #e9e9e9;
				margin-right: 24rpx;
			}
		}
		
		.filter-row {
			position: fixed;
			top: 100rpx;
			left: 20rpx;
			width: calc(100vw - 40rpx);
			display: flex;
			align-items: center;
			justify-content: space-between;
			z-index: 9;
			height: 72rpx;
			background-color: #fafafa;
			color: #7b7b7b;
			.all-point {
				display: flex;
				align-items: center;
				color: #666666;
				justify-content: flex-end;
				padding: 10rpx 20rpx;
			}
		}
		
	}

	.item-list {
		padding: 0 20rpx;
		padding-top: 148rpx;
		padding-bottom: 140rpx;
		background-color: #fafafa;
	}
</style>