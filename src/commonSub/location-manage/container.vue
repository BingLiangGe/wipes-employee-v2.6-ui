<template>
	<view class="page-content">
		<view class="counter-header">
			<view class="total">共{{ total }}条</view>
		</view>

		<view class="item-list">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption" :up="upOption">
				<template v-if="dataList.length > 0">
					<view class="content-card" v-for="(item, index) in dataList" :key="index">
						<view class="content-card-left">
							<view class="black">{{ item.containerName }}</view>
							<view class="gray" @click="onCopy(item.chipImei)">
								IMEI：{{ item.chipImei }}
								<image src="../../static/img/copy.svg" />
							</view>
							<view class="gray">绑定时间：{{ item.bindTime }}</view>
						</view>
						<view class="card-main-right">通道{{ item.nums }}</view>
					</view>
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
					<image :src="DiglogIcon.empty" mode="widthFix" style="width: 60vw"></image>
				</view>
			</mescroll-body>
		</view>
	</view>
</template>

<script>
import { listContainer } from '@/api/commonApi.js';

import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';
import { DIALOG_TOP_ICON } from "@/common/util/constants"

export default {
	mixins: [MescrollMixin],
	data() {
		return {
			total: 0,
			currentPage: {
				locationId: ''
			},
			dataList: [],
			DiglogIcon: DIALOG_TOP_ICON
		};
	},
	onShow() {
		this.dataList = [];
		
	},
	onLoad(options) {
		const { id } = options;
		this.currentPage.locationId = id
		this.mescroll.triggerDownScroll();
	},
	methods: {
		onCopy(value) {
			if (!value) {
				uni.showToast({ title: '无效的IMEI', icon: 'none' });
				return;
			}
			uni.setClipboardData({
				data: value,
				success: () => {
					uni.showToast({ title: '复制成功', icon: 'none' });
				}
			});
		},
		async upCallback(page) {
			let pageNum = page.num; // 页码, 默认从1开始
			let pageSize = 20; // 页长, 默认每页10条
			// this.onChangeDateTime();

			const params = {
				pageNum: pageNum,
				pageSize: pageSize,
				...this.currentPage
			};
			let _result = [];
			_result = await listContainer(params);
			// 接口返回的当前页数据列表 (数组)
			let curPageData = _result.data || [];
			// 接口返回的当前页数据长度
			let curPageLen = curPageData.length;

			// 接口返回的总数据量
			this.total = _result.total;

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
.page-content {
	height: 100vh;
	background-color: #fafafa;
	font-size: 28rpx;
	color: #222;
	padding: 20rpx;
	box-sizing: border-box;
	font-family: PingFangSC;

	.counter-header {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 10;
		font-size: 14px;
		background-color: #fafafa;
		padding: 20rpx;
		color: #7b7b7b;
		display: flex;
		justify-content: flex-end;
	}

	.content-card {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 28rpx;
		padding: 24rpx;
		border-radius: 12rpx;
		background: #ffffff;
		overflow: hidden;
		margin-top: 24rpx;

		.content-card-left {
			margin-left: 24rpx;

			.black {
				font-weight: 600;
				color: #333333;
			}

			.gray {
				display: flex;
				align-items: center;
				font-size: 24rpx;
				margin-top: 4rpx;
				color: #999999;
				margin-top: 16rpx;
			}

			image {
				width: 30rpx;
				height: 30rpx;
				margin-left: 8rpx;
			}
		}

		.card-main-right {
			width: 108rpx;
			height: 104rpx;
			line-height: 104rpx;
			color: #ff6a00;
			text-align: center;
			border-radius: 50%;
			border: 1px solid #ffdabf;
		}
	}
}

.item-list {
	padding-top: 50rpx;
	background-color: #fafafa;
}
</style>
