<template>
	<view class="page-content">
		<view class="counter-header">
			<!-- 		<u-search
				v-model="currentPage.accountName"
				:clearabled="true"
				:showAction="false"
				height="70"
				shape="square"
				searchIconSize="40"
				bgColor="#fff"
				searchIconColor="#666"
				placeholder="请输入账户名称"
				@search="searchHand"
				@clear="clearSearch"
			></u-search> -->

			<view class="header-container-item">
				<view @click="hanldeChangeType('type')" class="header-icon">
					<view>{{ filterTxt }}</view>
					<u-icon name="arrow-down"></u-icon>
				</view>

				<view @click="hanldeChangeType('name')" class="header-icon">
					<view>{{ filterNameTxt }}</view>
					<u-icon name="arrow-down"></u-icon>
				</view>
			</view>

			<view class="total">共{{ filteredList.length }}条</view>
		</view>
		<view class="item-list">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption" :up="upOption">
				<template v-if="filteredList.length > 0">
					<view class="table-row" v-for="(item, rowIndex) in filteredList" :key="rowIndex"  :class="boxType[item.accountType] || accountTypeMap[12]">
						<view class="top">
							<view class="head" :class="accountTypeMap[item.accountType] || accountTypeMap[12]">
								<text>{{ item.accountTypeDesc }}</text>
							</view>
							<view class="right">
								<view class="siteName">
									{{ item.accountName }}
								</view>
								<view class="phone">{{ item.phoneNumber || '-' }}</view>
							</view>
						</view>
						<view class="bot">
							<view class="cell">
								<span class="cell-money">{{ item.remainAmount }}</span>
								<span>可用余额</span>
							</view>
							<view class="cell">
								<span class="cell-money">{{ item.frozenAmount }}</span>
								<span>冻结金额</span>
							</view>
							<view class="cell">
								<span class="cell-money">{{ item.cashAmount }}</span>
								<span>已提现</span>
							</view>
							<view class="cell">
								<span class="cell-money">{{ item.earnAmount }}</span>
								<span>累计收益</span>
							</view>
						</view>
					</view>
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
					<image :src="DiglogIcon.empty" mode="widthFix" style="width: 60vw"></image>
				</view>
			</mescroll-body>
		</view>
		<u-action-sheet :show="showStatus" :title="currentSeacherType === 'type' ? '账户类型' : '账户名称'" @close="showStatus = false">
			<slot>
				<scroll-view scroll-y style="min-height: 160rpx; max-height: 60vh">
					<view
						class="my-sheet-item"
						:class="{ 'my-sheet-item-active': (currentSeacherType === 'type' ? currentPage.accountType == item.value : currentPage.accountName == item.label) }"
						v-for="(item, index) in formattedSheetData"
						:key="index"
						@click="statusSelect(currentSeacherType, item)"
					>
						{{ item.label }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
	</view>
</template>

<script>
import { getBalanceListApi } from '@/api/wallet.js';

import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';
import { DIALOG_TOP_ICON } from "@/common/util/constants"

export default {
	mixins: [MescrollMixin],
	data() {
		return {
			pList: [],
			total: 0,
			currentPage: {
				accountName: '',
				accountType: ''
			},
			currentSeacherType: 'type',
			showStatus: false,
			nameList: [],
			statusList: [
				{
					label: '全部',
					value: ''
				},
				{
					label: '代理商',
					value: 11
				},
				{
					label: '网点',
					value: 13
				},
				{
					label: '员工',
					value: 12
				}
			],
			accountTypeMap: {
				11: 'bg-1',
				13: 'bg-2',
				12: 'bg-3'
			},
			boxType: {
				11: 'linear-1',
				13: 'linear-2',
				12: 'linear-3'
			},
			DiglogIcon: DIALOG_TOP_ICON
		};
	},
	onShow() {
		this.pList = [];
		this.mescroll.triggerDownScroll();
	},
	onLoad(options) {},
	computed: {
		formattedSheetData() {
			if (this.currentSeacherType === 'type') {
				return this.statusList;
			}
			if (this.currentPage.accountType) {
				return this.nameList.filter(item => item.value == this.currentPage.accountType);
			} else {
				return this.nameList
			}
		},
		filterTxt() {
			const id = this.currentPage.accountType;
			const result = this.statusList.find((item) => item.value == id);
			return result && id !== '' ? result.label : '账户类型';
		},
		filterNameTxt() {
			const name = this.currentPage.accountName;
			const result = this.nameList.find((item) => item.label == name);
			return result && name !== '' ? result.label : '账户名称';
		},
		filteredList() {
			return this.pList.filter((item) => {
				// const nameMatch = this.currentPage.accountName == '' || item.accountName.includes(this.currentPage.accountName);
				const nameMatch = this.currentPage.accountName == '' || item.accountName == this.currentPage.accountName;
				const typeMatch = this.currentPage.accountType == '' || item.accountType == this.currentPage.accountType;
				return nameMatch && typeMatch;
			});
		}
	},
	methods: {
		hanldeChangeType(type) {
			this.currentSeacherType = type;
			this.showStatus = true;
		},
		//选择状态
		statusSelect(type, val) {
			const id = type === 'type' ? this.currentPage.accountType : this.currentPage.accountName;
			if (id == val.label) {
				this.showStatus = false;
				return;
			}

			if (type === 'type') {
				this.currentPage.accountType = val.value;
				this.currentPage.accountName = ''
			} else {
				if (!val.value) {
					this.currentPage.accountName = '';
				} else {
					this.currentPage.accountName = val.label;
				}
			}

			this.showStatus = false;
		},
		searchHand(value) {
			this.currentPage.accountName = value;
			this.mescroll.triggerDownScroll();
		},
		clearSearch() {
			this.currentPage.accountName = '';
			this.mescroll.triggerDownScroll();
		},
		async upCallback(page) {
			let _result = [];
			_result = await getBalanceListApi();
			// 接口返回的当前页数据列表 (数组)
			let curPageData = _result.data || [];
			// 接口返回的当前页数据长度
			let curPageLen = curPageData.length;
			// 处理货柜显示商品
			if (curPageLen > 0) {
				const data = curPageData.map((item) => ({
					label: item.accountName,
					value: item.accountType
				}));
				this.nameList = [
					{
						value: '',
						label: '全部'
					},
					...data
				];
			}

			this.total = curPageLen;

			//设置列表数据
			if (page.num == 1) this.pList = []; //如果是第一页需手动置空列表
			this.pList = this.pList.concat(curPageData); //追加新数据
			// 请求成功,隐藏加载状态
			//方法一(推荐): 后台接口有返回列表的总数据量
			this.mescroll.endBySize(99999, curPageLen);
		}
	}
};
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
	.linear-1 {
		background: linear-gradient(360deg, #C7E1FF 0%, #FFF 100%);
	}
	.linear-2 {
		background: linear-gradient(360deg, #FFEADB 0%, #FFF 100%);
	}
	.linear-3 {
		background: linear-gradient(360deg, #E8E8E8 0%, #FFF 100%);
	}
	
	.table-row {
		margin-bottom: 40rpx;
		border-radius: 12rpx;
		padding: 20rpx 30rpx;
		
		.top {
			display: flex;
			align-items: center;
			padding-bottom: 20rpx;
			.head {
				width: 100rpx;
				height: 100rpx;
				border-radius: 50%;
				overflow: hidden;
				display: flex;
				align-items: center;
				justify-content: center;
				font-size: 24rpx;
				margin-right: 20rpx;
				text {
					padding: 10px 0;
					text-align: center;
				}
			}
			.right {
				.siteName {
					color: #333;
					font-size: 30rpx;
					font-weight: bold;
					margin-bottom: 8rpx;
				}
				.phone {
					font-size: 28rpx;
					color: #333;
				}
			}
		}

		.bg-1 {
			background: #CCE1FF;
		}

		.bg-2 {
			background: #FFD9B2;
		}

		.bg-3 {
			background: #E6E6E6;
		}

		.bot {
			display: flex;
			justify-content: space-between;
			padding: 24rpx;
			border-radius: 8rpx;
			.cell {
				width: 20%;
				text-align: left;
				color: #333;
				display: flex;
				flex-direction: column;
				align-items: center;

				.cell-money {
					font-size: 36rpx;
					font-weight: 600;
					margin-bottom: 12rpx;
				}
			}
		}
	}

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
		justify-content: space-between;
		align-items: center;

		.header-container-item {
			display: flex;

			.header-icon {
				display: flex;
				margin-right: 40rpx;

				span {
					margin-right: 4rpx;
				}
			}
		}
	}
}

.item-list {
	padding: 0 20rpx;
	padding-top: 90rpx;
	// padding-bottom: 20rpx;
	background-color: #fafafa;
}
</style>
