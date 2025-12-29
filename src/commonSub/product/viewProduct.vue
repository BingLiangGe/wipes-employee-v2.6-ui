<template>
	<view class="page-content">
		<view class="counter-header">
			<view class="total">共{{ total }}条</view>
		</view>

		<view class="item-list">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption" :up="upOption">
				<template v-if="dataList.length > 0">
					<view class="content-card" @click="onClick(item)" v-for="item in dataList" :key="item.id">
						<view class="card-header">
							<view class="card-header-left">
								{{ item.productName }}
							</view>
							<view class="card-header-left-text">SKU：{{ item.sku }}</view>
						</view>

						<view class="card-main">
							<u--image
								:src="item.albumPics"
								:customStyle="{
									borderRadius: '6rpx',
									overflow: 'hidden'
								}"
								width="124rpx"
								height="124rpx"
								:show-loading="true"
							/>
							<view class="card-main-item">
								<view class="gray">类型：{{ onChangeType(item.productType) }}</view>
								<view class="gray">销量：{{ item.sale }}</view>
								<view class="gray item">
									<view>平台价：{{ item.platformPrice }}</view>
									<view>销售价：{{ item.discountPrice }}</view>
								</view>
							</view>
						</view>
					</view>
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
					<image src="https://hge.lcllq.com/profile/upload/2025/09/12/noData_20250912151354A005.png" mode="widthFix" style="width: 60vw"></image>
				</view>
			</mescroll-body>
		</view>

		<!-- <view class="bottom-btn">
			<view class="button" @click="onChangeCurrentType">
				<span :class="currentPage.saleStatus === 0 ? 'primary' : ''">全部商品&nbsp;</span>
				/ 
				<span :class="currentPage.saleStatus === 1 ? 'primary' : ''">&nbsp;在售商品</span>
			</view>
		</view> -->
	</view>
</template>

<script>
import { getProductListApi, getProductTypeListApi, getBrandListApi } from '@/api/product.js';
import configService from '@/common/service/config.service.js';

import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';

export default {
	mixins: [MescrollMixin],
	data() {
		return {
			total: 0,
			currentPage: {
				saleStatus: 0
			},
			isFirst: true,
			typeData: [],
			dataList: [],
			refresherTriggered: false,
			isLoadingMore: false,
			brandList: []
		};
	},
	onShow() {
		this.dataList = [];
		this.mescroll.triggerDownScroll();
	},
	onLoad(options) {
		this.getTypeData();
		this.getBrandList();
	},
	methods: {
		onChangeCurrentType() {
			this.currentPage.saleStatus = this.currentPage.saleStatus === 0 ? 1 : 0;
			this.dataList = [];
			this.mescroll.triggerDownScroll();
		},
		async getBrandList() {
			try {
				const res = await getBrandListApi();
				if (res.code == 200) {
					this.brandList = res.data;
				}
			} catch (e) {}
		},
		async getTypeData() {
			try {
				const res = await getProductTypeListApi();
				if (res.code == 200) {
					this.typeData = res.data;
					console.log(this.typeData);
				}
				console.log(this.currentPage, this.total, res);
			} catch (e) {}
		},
		// 跳转
		onClick(item) {
			uni.navigateTo({
				url: `./detail?id=${item.id}&agentPrice=${item.discountPrice}`,
				success: (res) => {
					res.eventChannel.emit('passTypeDta', { data: this.typeData, list: this.brandList }); // 将 item 传过去
				}
			});
		},
		onChangeType(id) {
			const result = this.typeData.find((item) => item.id === id);
			return result ? result.name : '';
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
			_result = await getProductListApi(params);
			// 接口返回的当前页数据列表 (数组)
			let curPageData = _result.data || [];
			// 接口返回的当前页数据长度
			let curPageLen = curPageData.length;

			curPageData.forEach((item) => {
				const img = item.albumPics.split(',');
				if (img.length > 0) item.albumPics = configService.apiUrl + img[0];
			});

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
	height: 100vh ;
	background-color: #fafafa;
	font-size: 28rpx;
	color: #222;
	padding: 20rpx;
	box-sizing: border-box;
	font-family: PingFangSC;

	.counter-header {
		height: 72rpx;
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
		align-items: center;
	}

	image {
		width: 124rpx;
		height: 124rpx;
		border-radius: 6rpx;
	}

	.content-card {
		font-size: 28rpx;
		padding: 24rpx;
		border-radius: 12rpx;
		background: #ffffff;
		overflow: hidden;
		margin-top: 24rpx;

		.card-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			border-radius: 12rpx;
			padding-bottom: 24rpx;
			border-bottom: 1rpx solid #f8f8f8;

			.card-header-left {
				display: flex;
			}

			.card-header-left-text {
				color: #999999;
			}
		}

		.card-main {
			display: flex;
			margin-top: 24rpx;

			.card-main-item {
				margin-left: 24rpx;
				.gray {
					margin-top: 4rpx;
					color: #999999;
				}
				
				.item {
					display: flex;
					
					view {
						margin-right: 48rpx;
					}
				}

				.manageRegion {
					font-size: 12px;
				}
			}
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
	}

	.button {
		width: calc(100vw - 50rpx);
		height: 96rpx;
		background: linear-gradient(270deg, #ff6a00 0%, #ff9900 100%);
		border-radius: 48rpx 48rpx 48rpx 48rpx;
		color: #ffffff;
		font-family: PingFangSC;
		font-size: 28rpx;
		font-weight: 500;
		text-align: center;
		line-height: 96rpx;

		.primary {
			font-size: 32rpx;
		}
	}
}

.item-list {
	padding-top: 72rpx;
	// padding-bottom: 100rpx;
	background-color: #fafafa;
}
</style>
