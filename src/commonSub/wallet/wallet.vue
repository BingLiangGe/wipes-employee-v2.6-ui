<template>
	<view class="page-content">
		<view class="counter-header">
			<view class="header-container-item">
				<view @click="datetimeShow = true" class="header-icon">
					<view>{{ formattedDate }}</view>
					<u-icon name="arrow-down"></u-icon>
				</view>
				<view @click="hanldeChangeType('type')" class="header-icon">
					<view>{{ filterTxt }}</view>
					<u-icon name="arrow-down"></u-icon>
				</view>

				<view @click="hanldeChangeType('name')" class="header-icon">
					<view>{{ filterNameTxt }}</view>
					<u-icon name="arrow-down"></u-icon>
				</view>
			</view>

			<view class="total">共{{ total }}条</view>
		</view>

		<view class="item-list" :key="currentType">
			<mescroll-body height="300px" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<template v-if="dataList.length > 0">
					<view class="content-card" @click="onClick(item, '员工详情', 'look')" v-for="item in dataList"
						:key="item.id">
						<view class="card-header">
							<view class="card-header-left">{{ item.accountName }}</view>
							<view class="orange"
								:style="{ color: currentType === 'wallet' ? '#ff6a00' : changeapplyStatusColor(item.applyStatus) }">
								{{ item.payTypeDesc }}
							</view>
						</view>

						<view class="card-main">
							<view class="card-main-item">
								<view class="card-main-item-left darkgray">
									{{ currentType === 'wallet' ? '类型：' : '' }}
									{{ item.tradeModeDesc }}
								</view>
								<view class="card-main-item-right orange">
									{{ item.tradeAmount }}
								</view>
							</view>
							<view class="card-main-item">
								<view class="card-main-item-left manageRegion darkgray">{{ item.accountTel }}</view>
								<view class="card-main-item-right gray manageRegion">{{ item.createTime }}</view>
							</view>
						</view>

						<view class="collapse-header-top" :class="accountTypeMap[item.accountType] || ''">
							{{ item.accountTypeDesc || '-' }}
						</view>
					</view>
				</template>
				<view v-else class="empty" style="display: flex; justify-content: center; margin-top: 10vh">
					<image
						:src="DiglogIcon.empty"
						mode="widthFix" style="width: 60vw"></image>
				</view>
			</mescroll-body>
		</view>

		<view class="bottom-btn">
			<view class="button" @click="onChangeCurrentType">
				<span :class="currentType === 'wallet' ? 'primary' : ''">钱包流水&nbsp;</span>
				/
				<span :class="currentType === 'withdrawal' ? 'primary' : ''">&nbsp;提现记录</span>
			</view>
		</view>

		<u-datetime-picker ref="datetimePicker" v-model="dateTime" :show="datetimeShow" mode="year-month"
			:visibleItemCount="6" :itemHeight="80" @cancel="datetimeShow = false" @confirm="onConfirmDate" />

		<u-action-sheet :show="statusShow" :title="currentSeacherType === 'type' ? '账户类型' : '账户名称'"
			@close="statusShow = false">
			<slot>
				<scroll-view scroll-y style="min-height: 160rpx; max-height: 60vh">
					<view class="my-sheet-item" :class="{
							'my-sheet-item-active':
								currentSeacherType === 'name'
									? currentPage.accountName == item.name
									: currentPage.accountTypeList.length > 0
									? currentPage.accountTypeList[0] == item.value
									: index == 0
						}" v-for="(item, index) in formattedSheetData" :key="index" @click="onConfirm(currentSeacherType, item)">
						{{ item.label || item.name }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
	</view>
</template>

<script>
	import {
		getTradeListApi,
		getPayoutListApi,
		getAccountName,
	} from '@/api/wallet.js';

	import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		mixins: [MescrollMixin],
		data() {
			return {
				currentType: 'wallet',
				total: 0,
				currentPage: {
					accountTypeList: [],
					createTimeS: '',
					createTimeE: ''
				},
				dataList: [],
				currentSeacherType: 'type',
				statusShow: false,
				dateTime: '',
				datetimeShow: false,
				nameList: [],
				statusData: [{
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
					11: 'blue-bg',
					13: 'orange-bg',
					12: 'gray-bg'
				},
				withdrawStatusMap: {
					1: {
						text: '待审核',
						color: '#ff6a00'
					},
					2: {
						text: '待转账',
						color: '#ff6a00'
					},
					3: {
						text: '已驳回',
						color: '#333333'
					},
					4: {
						text: '提现成功',
						color: '#13ce66'
					},
					5: {
						text: '提现失败',
						color: '#ff4949'
					},
					6: {
						text: '已关闭',
						color: '#333333'
					}
				},
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onShow() {
			this.dataList = [];
			this.$nextTick(() => {
				this.mescroll.triggerDownScroll();
			});
		},
		onLoad(options) {
			const {
				type
			} = options;
			this.getNameList();
			this.init(type);
			this.getNowDate();
		},
		computed: {
			filterTxt() {
				if (this.currentPage.accountTypeList.length > 0) {
					const id = this.currentPage.accountTypeList[0];
					const result = this.statusData.find((item) => item.value == id);
					return result && id !== '' ? result.label : '账户类型';
				}

				return '账户类型';
			},
			filterNameTxt() {
				const name = this.currentPage.accountName;
				const result = this.nameList.find((item) => item.name == name);
				return result && name !== '' ? result.name : '账户名称';
			},
			formattedDate() {
				const date = new Date(this.dateTime);
				const year = date.getFullYear();
				const month = (date.getMonth() + 1).toString().padStart(2, '0');
				return `${year}年${month}月`;
			},
			formattedSheetData() {
				if (this.currentSeacherType === 'type') {
					return this.statusData;
				}
				if (this.currentPage.accountTypeList.length) {
					return this.nameList.filter(item => item.id == this.currentPage.accountTypeList[0]);
				} else {
					return this.nameList
				}
			}
		},
		methods: {
			async getNameList() {
				try {
					const res = await getAccountName();
					if (res.code == 200) {
						const data = res.data.map(item => {
							return {
								id: item.accountType,
								name: item.accountName,
							}
						})

						this.nameList = [
							{
								id: '',
								name: '全部'
							},
							...data
						];
					}
				} catch (e) {}
			},
			hanldeChangeType(type) {
				this.currentSeacherType = type;
				this.statusShow = true;
			},
			getNowDate() {
				const now = new Date();
				const year = now.getFullYear();
				const month = now.getMonth();
				const firstDay = new Date(year, month, 1, 0, 0, 0);
				this.dateTime = firstDay.getTime();
			},
			init(type) {
				this.currentType = type;
				const title = type === 'wallet' ? '钱包流水' : '提现记录';
				uni.setNavigationBarTitle({
					title
				});

				this.currentPage = {
					accountName: '',
					accountTypeList: [],
					createTimeS: '',
					createTimeE: ''
				};
			},
			onChangeCurrentType() {
				const type = this.currentType === 'wallet' ? 'withdrawal' : 'wallet';
				this.init(type);
				this.mescroll.triggerDownScroll();
			},
			onChangeDateTime() {
				const date = new Date(this.dateTime);
				const year = date.getFullYear();
				const month = (date.getMonth() + 1).toString().padStart(2, '0');

				const firstDay = `${year}-${month}-01`;

				const lastDate = new Date(year, Number(month), 0);
				const lastDay = `${year}-${month}-${lastDate.getDate().toString().padStart(2, '0')}`;

				this.currentPage.createTimeS = `${firstDay}`;
				this.currentPage.createTimeE = `${lastDay}`;
			},
			onConfirmDate(val) {
				this.dataList = [];
				this.datetimeShow = false;

				this.$nextTick(() => {
					this.mescroll.triggerDownScroll();
				});
			},
			onConfirm(status, val) {
				if (status === 'type') {
					this.currentPage.accountName = '';
					const type = this.currentPage.accountTypeList.length > 0;
					if ((type && val.value == this.currentPage.accountTypeList[0]) || (!type && !val.value)) {
						this.statusShow = false;
						return;
					}
					this.currentPage.accountTypeList = val.value ? [val.value] : [];
				} else {
					if(val.name == '全部') {
						this.currentPage.accountName = '';
					} else {
						this.currentPage.accountName = val.name;
					}
					
				}

				this.statusShow = false;
				this.dataList = [];
				this.mescroll.triggerDownScroll();
			},
			changeAccountTypeDesc(type) {
				const map = {
					11: '代理',
					12: '员工',
					13: '网点'
				};
				return map[type] || '';
			},
			changeapplyStatus(status) {
				return this.withdrawStatusMap[status] ? this.withdrawStatusMap[status].text : '-';
			},
			changeapplyStatusColor(status) {
				return this.withdrawStatusMap[status] ? this.withdrawStatusMap[status].color : '#ff6a00';
			},
			buildQueryParams(pageNum, pageSize) {
				const params = {
					pageNum,
					pageSize
				};

				if (this.currentType === 'wallet') {
					Object.assign(params, this.currentPage);
				} else {
					const userType = this.currentPage.accountTypeList || [];
					const filters = {
						...(this.currentPage.accountName && this.currentType == "wallet" ? {
							accountName: this.currentPage.accountName
						} : {}),
						...(this.currentPage.accountName && this.currentType == "withdrawal" ? {
							createName: this.currentPage.accountName
						} : {}),
						...(userType.length > 0 ? {
							accountType: userType[0]
						} : {}),
						...(this.currentPage.createTimeS ? {
							createTimeS: this.currentPage.createTimeS
						} : {}),
						...(this.currentPage.createTimeE ? {
							createTimeE: this.currentPage.createTimeE
						} : {})
					};
					Object.assign(params, filters);
				}

				return params;
			},
			async fetchList(params) {
				if (this.currentType === 'wallet') {
					return await getTradeListApi(params);
				} else {
					return await getPayoutListApi(params);
				}
			},
			processList(result, pageSize, pageNum) {
				let curPageData = result.data || [];

				if (this.currentType === 'withdrawal') {
					curPageData = curPageData.map((item) => ({
						accountName: item.createName,
						accountType: item.userType,
						accountTypeDesc: this.changeAccountTypeDesc(item.userType),
						payTypeDesc: this.changeapplyStatus(item.applyStatus),
						applyStatus: item.applyStatus,
						tradeModeDesc: item.payoutRealName,
						tradeAmount: item.amount,
						accountTel: item.phone,
						createTime: item.applyTime
					}));
				}

				this.total = result.total;
				if (pageNum === 1) this.dataList = [];
				this.dataList = this.dataList.concat(curPageData);

				this.mescroll.endBySize(pageSize, this.total);
			},
			async upCallback(page) {
				const pageNum = page.num;
				const pageSize = 20;

				this.onChangeDateTime();

				// 构建接口参数
				const params = this.buildQueryParams(pageNum, pageSize);

				// 调用接口
				const result = await this.fetchList(params);

				// 处理数据（格式化 + 显示）
				this.processList(result, pageSize, pageNum);
			}
		}
	};
</script>

<style lang="scss" scoped>
	.page-content {
		height: calc(100vh - 40rpx);
		background-color: #fafafa;
		font-size: 28rpx;
		color: #222;
		padding: 20rpx;
		font-family: PingFangSC;

		image {
			width: 36rpx;
			height: 36rpx;
		}

		.gray {
			color: #999999;
		}

		.darkgray {
			color: #666666;
		}

		.orange {
			color: #ff6a00;
		}

		.blue-bg {
			color: #0075ff;
			background: #e4f0ff;
		}

		.orange-bg {
			color: #ff6a00;
			background: #fff4eb;
		}

		.gray-bg {
			color: #999999;
			background: #f6f6f6;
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

		.content-card {
			padding: 24rpx;
			border-radius: 12rpx;
			background: #ffffff;
			overflow: hidden;
			margin-top: 24rpx;
			padding-top: 80rpx;
			position: relative;

			.card-header {
				display: flex;
				justify-content: space-between;
				align-items: center;
				border-radius: 12rpx;

				.card-header-left {
					font-weight: 600;
					display: flex;
				}

				image {
					margin-right: 12rpx;
				}
			}

			.card-main {
				.card-main-item {
					display: flex;
					justify-content: space-between;
					margin-top: 16rpx;

					.card-main-item-left {
						display: flex;
						align-items: center;

						image {
							margin-left: 4rpx;
						}
					}

					.manageRegion {
						font-size: 24rpx;

						span {
							color: #42a5f5;
							margin-left: 24rpx;
						}
					}
				}
			}

			.collapse-header-top {
				position: absolute;
				left: 0;
				top: 0;
				padding: 16rpx 48rpx;
				border-radius: 16rpx 0 68rpx 0;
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

			.button {
				width: calc(100vw - 50rpx);
			}

			.del-btn {
				width: 30vw;
				color: #aaaaaa;
				border: 1px solid #eeeeee;
			}

			.add-btn {
				width: calc(70vw - 74rpx);
				margin-left: 24rpx;
			}

			.button,
			.add-btn {
				color: #ffffff;
				background: linear-gradient(270deg, #ff6a00 0%, #ff9900 100%);
			}

			.button,
			.add-btn,
			.del-btn {
				height: 96rpx;
				text-align: center;
				line-height: 96rpx;
				font-size: 28rpx;
				font-weight: 500;
				font-family: PingFangSC;
				border-radius: 48rpx 48rpx 48rpx 48rpx;
			}

			.primary {
				font-size: 32rpx;
			}
		}

		.item-list {
			padding-top: 72rpx;
			padding-bottom: 100rpx;
			background-color: #fafafa;
		}
	}
</style>