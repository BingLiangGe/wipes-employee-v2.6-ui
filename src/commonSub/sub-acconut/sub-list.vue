<template>
	<view class="page-content">
		<view class="search" style="margin-bottom: 20rpx;">
			<!-- <u-search v-model="searchTxt" :clearabled="true" :showAction="false" height="70" shape="square"
				searchIconSize="40" bgColor="#fff" searchIconColor="#666" @search="searchHand"
				@clear="clearSearch"></u-search> -->
			<view @click="handleShowStatus" class="all-point">
				<view style="margin-right: 4rpx;">{{ statusTxt == '全部' ? '状态' : statusTxt }}</view>
				<u-icon name="arrow-down"></u-icon>
			</view>
			<view class="total">共{{ totalSize }}条</view>
		</view>
		<view class="item-list">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="pList.length > 0">
					<view class="table-row" v-for="(item, rowIndex) in pList" :key="rowIndex"
						@click="handleAdd('0', item.userId)">
						<view class="top">
							<view class="left">
								<view class="name">
									{{ item.nickName }}
								</view>
								<view class="phone">
									{{ item.phonenumber }}
								</view>
							</view>
							<view class="right">
								状态：<text :style="{ 'color': item.status ? '#fe3434' : '#1eaa29' }">{{ item.status ? '停用' : '启用'  }}</text>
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
		<view class="bottom-btn">
			<view class="btn btn-orange" @click="handleAdd('1')">
				<view>新增子账户</view>
			</view>
		</view>
		<u-action-sheet :show="showStatus" :actions="statusList" title="账号状态" @close="showStatus = false"
			@select="statusSelect"></u-action-sheet>
	</view>
</template>

<script>
	import {
		getSubAccount,
	} from '@/api/commonApi.js'
	import MescrollMixin from "@/components/mescroll-uni/mescroll-mixins.js";
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		mixins: [MescrollMixin],
		data() {
			return {
				pList: [],
				totalSize: 0,
				statusTxt: '状态',
				showStatus: false,
				statusList: [
					{ id: '', name: '全部' },
					{ id: 0, name: '启用' },
					{ id: 1, name: '停用' },
				],
				columns: [{
						key: 'templateName',
						label: '模板名称',
						align: 'max'
					},
					{
						key: 'typeName',
						label: '货柜类型',
						align: 'max'
					},
					{
						key: 'nums',
						label: '通道',
						align: 'center'
					},
				],
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onShow() {
			this.pList = []
			this.mescroll.triggerDownScroll()
		},
		onLoad(options) {

		},
		methods: {
			handleAdd(v, id) {
				uni.navigateTo({
					url: `/commonSub/sub-acconut/sub-info?add=${v}&sid=${id}`
				});
			},
			//展示状态选项
			handleShowStatus() {
				this.showStatus = true
			},
			//选择状态
			statusSelect(e) {
				this.statusId = e.id
				this.statusTxt = e.name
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
				let pageSize = 20; // 页长, 默认每页10条
				const params = {
					pageNum,
					pageSize: pageSize,
					status: this.statusId
				}
				let _result = []
				_result = await getSubAccount(params)
				// 接口返回的当前页数据列表 (数组)
				let curPageData = _result.data || [];
				// 接口返回的当前页数据长度
				let curPageLen = curPageData.length;
				// 处理货柜显示模板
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
			// background-color: #fff;
			border-radius: 12rpx;
			padding: 20rpx 30rpx;
			border: 2rpx solid #ddd;

			.top {
				display: flex;
				align-items: center;
				justify-content: space-between;

				.left {
					.name {
						color: #333;
						margin-bottom: 14rpx;
					}

					.phone {
						font-size: 24rpx;
						color: #999;
					}
				}
				.right {
					height: 100rpx;
					line-height: 100rpx;
					font-size: 28rpx;
					text-align: center;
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
			// background-color: #fafafa;
			display: flex;
			justify-content: flex-end;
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
				// background-color: #fff;
				padding: 0 20rpx;
			}
		}
	}

	.item-list {
		padding: 0 20rpx;
		padding-top: 90rpx;
		padding-bottom: 140rpx;
		background-color: #fafafa;
	}
</style>