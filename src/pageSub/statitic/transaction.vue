<template>
	<view class="page flex flex-column my-page">
		<view class="uNav">
			<u-navbar ref="uNav" title="补货数据" :fixed="true" bg-color="#ffa23400" leftIconColor="#fff"
				leftIconSize="36rpx" :placeholder="true"
				:titleStyle="{ color: '#fff', 'font-size': '36rpx', 'font-family': 'PingFangSC', }" :autoBack="true">
			</u-navbar>
		</view>
		<view class="fixed-bg" :style="{ 'height': topHeight + 'px' }">
			<image :src="DiglogIcon.chart_bg"
				mode="widthFix"></image>
		</view>
		<view class="header-bg" :style="{'top': '-' + topHeight + 'px'}">
			<image :src="DiglogIcon.chart_bg">
			</image>
		</view>
		<view class="hd" :style="{'top': topHeight + 'px'}">
			<view class="date-warp flex" @click="handleDateChangeClick" style="flex-direction: column;">
				<view class="date-warp flex">
					<view class="date">{{ current ? yearStr : currentDateStr }}</view>
					<u-icon name="arrow-down" color="#fff"></u-icon>
				</view>
				<view style="display: flex;">
					<view class="trade-wrap">
						<view>共补货次数</view>
						<view class="count-wrap">
							<text class="count">{{ countNums }} 次</text>
						</view>
					</view>
					<view class="trade-wrap">
						<view>当月共补商品数</view>
						<view class="count-wrap">
							<text class="count">{{ cargoProductNums }} 件</text>
						</view>
					</view>
				</view>
			</view>
			<view class="content flex-1">
				<view class="title">{{ Mounth}} 补货每日对比统计</view>
				<scroll-view scroll-x :show-scrollbar="false">
					<view class="bar-box">
						<view class="bar-warp">
							<l-echart ref="chartRef" @finished="init" />
						</view>
					</view>
				</scroll-view>
			</view>
			<u-datetime-picker :immediateChange="true" :show="yearMonthShow" v-model="currentDate" :maxDate="maxDate" mode="year-month"
				:visibleItemCount="6" :itemHeight="80" @confirm="handleDateConfirm" @cancel="yearMonthShow = false"></u-datetime-picker>
		</view>
	</view>
</template>

<script>
	import dayjs from 'dayjs';
	import * as echarts from '@/uni_modules/lime-echart/static/echarts.min'
	import {
		fillCargoCountByDate,
		getFillCargoDataByMonth,
	} from '@/api/statitic';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	
	var GChart1 = null
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			const nowDate = dayjs();
			const year = nowDate.year();
			return {
				Mounth: '',
				countNums: '',
				cargoProductNums: '',
				list: [],
				topHeight: 0,
				current: 0,
				currentDate: Number(new Date()),
				currentDateStr: nowDate.format('YYYY年MM月'),
				currentYear: nowDate.format('YYYY'),
				maxDate: Number(new Date()),
				yearMonthShow: false,
				yearStr: nowDate.format('YYYY年'),
				year,
				yearShow: false,
				DiglogIcon: DIALOG_TOP_ICON,
				columns: [Array.from({
					length: 10
				}).map((elem, index) => (year - index))],
				option: {
					tooltip: {
						trigger: 'axis',
					},
					xAxis: {
						type: 'category',
						data: []
					},
					yAxis: [{
						alignTicks: true,
						minInterval: 1,
						min: 0,
						splitNumber: 4,
					}, {
						splitLine: 'none',
						axisLine: 'none',
						alignTicks: true,
						splitNumber: 4,
					}],
					grid: {
						left: 15,
						right: 15,
						bottom: 20,
						top: 40,
						containLabel: true
					},
					// dataZoom: [{
					// 	xAxisIndex: 0, // 这里是从X轴的0刻度开始
					// 	type: "inside", // 这个 dataZoom 组件
					// 	startValue: 0,
					// 	endValue: 31 // 一次性展示多少个
					// }],
					legend: {
						top: 10,
						left: 20,
						data: ['补货次数', '补货商品数']
					},
					series: [{
						name: '补货次数',
						data: [],
						type: 'line',
						smooth: true,
						symbol: 'circle',
						// 拐点样式
						itemStyle: {
							normal: {
								opacity: 0,
								color: "#FF6A00",
								borderColor: '#FF6A00',
							},
						},
						lineStyle: {
							color: '#FF6A00'
						},
						// areaStyle: {
						// 	color: {
						// 		type: 'linear',
						// 		x: 0,
						// 		y: 0,
						// 		x2: 0,
						// 		y2: 1,
						// 		colorStops: [{
						// 			offset: 0,
						// 			color: '#FFD8BD' // 0% 处的颜色
						// 		}, {
						// 			offset: 1,
						// 			color: '#FFFFFF' // 100% 处的颜色
						// 		}],
						// 		global: false // 缺省为 false
						// 	}
						// }
					}, {
						name: '补货商品数',
						data: [],
						type: 'bar',
						yAxisIndex: 1,
						itemStyle: {
							normal: {
								color: "#ffc100",
							},
						},
					}]
				},

				chartData1: {
					categories: []
				},
				chartData2: {
					categories: []
				},
			};
		},
		onReady() {


		},
		onLoad() {
			this.$nextTick(() => {
				const query = uni.createSelectorQuery().in(this);
				query.select('.uNav').boundingClientRect(data => {
					if (data) {
						// data.height 就是元素的高度
						this.topHeight = data.height
					}
				}).exec();
			});
		},
		methods: {
			async init() {
				// chart 图表实例不能存在data里
				GChart1 = await this.$refs.chartRef.init(echarts);
				// GChart1.setOption(this.option)
				var date = new Date();
				date.setMonth(date.getMonth() + 1);
				date.setDate(0);
				var lastDay = date.toLocaleDateString();
				var startDate = dayjs(date).format('YYYY-MM-01')
				this.Mounth = dayjs(date).format('YYYY-MM')
				this.handleCount(startDate)
				this.handlefillCargoCount(startDate, lastDay)
				this.handlefillProCount(startDate, lastDay)
			},
			handleDateChangeClick() {
				if (this.current) {
					this.yearShow = true;
				} else {
					this.yearMonthShow = true;
				}
			},
			//选择月份确认
			handleDateConfirm(e) {
				this.currentDate = e.value;
				this.currentDateStr = dayjs(e.value).format('YYYY-MM')
				var date = new Date(this.currentDateStr);
				date.setMonth(date.getMonth() + 1);
				date.setDate(0);
				this.Mounth = dayjs(e.value).format('YYYY-MM')
				var lastDay = date.toLocaleDateString();
				this.yearMonthShow = false;
				this.handleCount(e.value)
				this.handlefillCargoCount(e.value, lastDay)
				this.handlefillProCount(e.value, lastDay)
			},
			// 查看上方统计数据
			handleCount(startDay) {
				let _that = this
				var date = new Date(startDay);
				date.setMonth(date.getMonth() + 1);
				date.setDate(0);
				var lastDay = date.toLocaleDateString();
				getFillCargoDataByMonth({
					export: true,
					timeScopeType: 2,
					endTime: dayjs(lastDay).format('YYYY-MM-DD'),
					startTime: dayjs(startDay).format('YYYY-MM-01')
				}).then(res => {
					_that.countNums = res.data.cargoNums || 0
					_that.cargoProductNums = res.data.cargoProductNums || 0
				}).catch((err) => {
					_that.countNums = 0
					_that.cargoProductNums = 0
				})
			},
			//查看商品数量
			handlefillProCount(startDay, lastDay) {
				let _that = this
				fillCargoCountByDate({
					timeScopeType: 1,
					viewType: 1,
					export: true,
					endTime: dayjs(lastDay).format('YYYY-MM-DD'),
					startTime: dayjs(startDay).format('YYYY-MM-01')
				}).then(res => {
					this.chartData2 = _that.formatDateData(dayjs(startDay).format('YYYY-MM-01'), res.data, true)

					// this.option.xAxis.data = this.chartData2.categories
					const _data = this.chartData2.series[0].data
					this.option.series[1].data = _data
					const count = Math.max(..._data);
					// if (count <= 4) {
					// 	this.option.yAxis[0].max = 4;
					// } else {
					// 	this.option.yAxis[0].max = count;
					// }
					this.$nextTick(() => {
						GChart1.setOption(this.option)
					})
				})
			},
			//查看补货数量 
			handlefillCargoCount(startDay, lastDay) {
				let _that = this
				fillCargoCountByDate({
					timeScopeType: 1,
					viewType: 0,
					export: true,
					endTime: dayjs(lastDay).format('YYYY-MM-DD'),
					startTime: dayjs(startDay).format('YYYY-MM-01')
				}).then(res => {
					this.chartData1 = _that.formatDateData(dayjs(startDay).format('YYYY-MM-01'), res.data, false)
					this.option.xAxis.data = this.chartData1.categories
					const _data = this.chartData1.series[0].data
					this.option.series[0].data = _data
					
					this.$nextTick(() => {
						GChart1.setOption(this.option)
					})
				})
			},
			//格式化数据
			formatDateData(targetDate, data, pro) {
				// 解析目标日期
				const [year, month] = targetDate.split('-').map(Number);
				const daysInMonth = new Date(year, month, 0).getDate(); // 获取目标月份的天数
				// 初始化一个空数组，用于存储格式化后的数据
				const formattedData = [];
				// 遍历目标月份的每一天
				for (let day = 1; day <= daysInMonth; day++) {
					const dayStr = day;
					const found = data.find(item => {
						return (item.day * 1) == dayStr
					}); // 查找是否有对应的数据
					if (found) {
						found.day = `${month}.${found.day * 1}`
						formattedData.push(found); // 如果有对应数据，直接添加
					} else {
						formattedData.push({
							day: `${month}.${dayStr}`,
							nums: 0
						}); // 如果没有对应数据，添加默认值
					}
				}
				var chartData = {}
				if (pro) {
					chartData = {
						categories: formattedData.map(elem => elem.day),
						series: [{
							name: '商品数量',
							data: formattedData.map(elem => elem.nums)
						}],
					};
				} else {
					chartData = {
						categories: formattedData.map(elem => elem.day),
						series: [{
							name: '补货数量',
							data: formattedData.map(elem => elem.nums)
						}],
					};
				}
				return chartData;
			},
		}
	}
</script>

<style lang="scss" scoped>
	.fixed-bg {
		position: fixed;
		top: 0;
		left: 0;
		width: 100vw;
		height: 88px;
		overflow: hidden;
		z-index: 5;

		image {
			width: 100%;
		}
	}

	.header-bg {
		position: relative;
		width: 100vw;
		height: 548rpx;
		top: 0;

		image {
			width: 100%;
			height: 100%;
			display: block;
		}
	}

	.my-page {
		::v-deep .u-navbar--fixed {
			z-index: 6;
		}
	}

	.hd {
		position: absolute;
		z-index: 4;

		.date-warp {
			padding: 30rpx 60rpx 40rpx 40rpx;
			font-size: 28rpx;
			color: #fff;

			.date {
				padding-right: 10rpx;
				font-size: 28rpx;
			}
		}

		.trade-wrap {
			font-size: 28rpx;
			color: #fff;
			padding: 0 40rpx;

			.count-wrap {
				font-size: 28rpx;

				.count {
					font-size: 72rpx;
					padding: 40rpx 0;
					font-weight: 500;
					display: inline-block;
				}
			}
		}
	}

	.content {
		border-radius: 16rpx;
		padding: 90rpx 0rpx;
		padding-top: 30rpx;
		width: 100%;



		// #ifdef IOS
		padding-top: 40rpx;

		// #endif
		.title {
			color: #333;
			font-size: 32rpx;
			margin-left: 40rpx;
			font-weight: 600;
			margin-bottom: 30rpx;
		}

		.bar-box {
			width: calc(100vw - 40rpx) !important;
			background: #fff;
			overflow: auto !important;
			border-radius: 12rpx;
			margin-left: 20rpx;

			.charts-box {
				width: 100%;
			}

			.bar-warp {
				width: 100%;
				height: 500rpx;

				.charts {
					width: 100%;
					height: 100%;
				}
			}
		}

		.item {
			border-bottom: solid 1px #f9f9f9;
			background-color: #fff;
			border-radius: 12rpx;
			width: calc(100vw - 100rpx);
			padding: 30rpx;

			.item-title {
				font-size: 28rpx;
				color: #333;
				line-height: 36rpx;
			}

			.num {
				font-size: 20rpx;
				color: #999;
			}

			.count {
				color: #333;
				font-size: 28rpx;
			}
		}
	}
</style>