<template>
	<view class="page flex flex-column my-page">
		<view class="uNav">
			<u-navbar ref="uNav" title="统计分析" :fixed="true" bg-color="#ffa23400" leftIconColor="#fff"
				leftIconSize="36rpx" :placeholder="true"
				:titleStyle="{ color: '#fff', 'font-size': '36rpx', 'font-family': 'PingFangSC', }" :autoBack="true">
			</u-navbar>
		</view>
		<view class="fixed-bg" :style="{ 'height': topHeight + 'px' }">
			<image :src="DiglogIcon.chart_bg"
				mode="widthFix"></image>
		</view>
		<view class="header-bg" :style="{ 'top': '-' + topHeight + 'px' }">
			<image :src="DiglogIcon.chart_bg">
			</image>
			<view class="date-warp flex top-box" :style="{'flex-direction': 'column', 'top': topHeight + 'px'}">
				<view class="date-warp flex" style="align-items: center;">
					<view class="flex" @click="handleDateChangeClick">
						<view class="date">{{ currentDateStr }}</view>
						<u-icon name="arrow-down" color="#fff"></u-icon>
					</view>
					<view class="tabs-r flex">
						<view :class="['tabs', { 'active' : viewTag == 1 }]" @click="changeView(1)">
							订单收益
						</view>
						<view :class="['tabs', { 'active' : viewTag == 2 }]" @click="changeView(2)">
							补货数据
						</view>
					</view>
				</view>
				<view style="display: flex; width: 90vw;">
					<view class="trade-wrap">
						<view>{{ viewTag == 1 ? '当月总订单笔数' : '当月总补货次数' }}</view>
						<view class="count-wrap">
							<view class="count">{{`${top_num1}`}} <text>{{ `${viewTag == 1 ? '笔' : '次'}` }}</text></view>
						</view>
					</view>
					<view class="trade-wrap">
						<view>{{ viewTag == 1 ? '当月总收益' : '当月总补货商品数' }}</view>
						<view class="count-wrap">
							<view class="count">{{ `${top_num2}` }} <text>{{ `${viewTag == 1 ? '元' : '件'}` }}</text></view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="hd" :style="{ 'top': '-' + topHeight + 'px' }">
			<view class="content flex-1">

				<view class="title">{{ viewTag == 1 ? '订单收益每日对比统计' : '补货每日对比统计' }}</view>
				<view class="bar-box">
					<view class="bar-warp">
						<l-echart ref="chartRef" @finished="init" />
					</view>
				</view>
				<view v-if="viewTag == 1" class="title" style="margin-top: 30rpx;">
					订单收益每月对比统计
				</view>
				<view v-show="viewTag == 1" class="bar-box">
					<view class="bar-warp">
						<l-echart ref="chartRef1" @finished="init" />
					</view>
				</view>
				<view v-if="loginRole == 'agent' || viewTag == 2" class="title" style="margin-top: 30rpx;">
					{{ viewTag == 1 ? '网点排行' : '补货排行' }}
					<view class="bar_line-btn" v-if="viewTag == 1">
						<view :class="['btn_l', 'b', { 'active': vt1 == 1 }]" @click="toggleRankData(1, 'site')">订单
						</view>
						<view :class="['btn_r', 'b', { 'active': vt1 == 2 }]" @click="toggleRankData(2, 'site')">收益
						</view>
					</view>
					<view class="bar_line-btn" v-else-if="viewTag == 2">
						<view :class="['btn_l', 'b', { 'active': vt3 == 1 }]" @click="toggleRankStaff(1)">次数</view>
						<view :class="['btn_r', 'b', { 'active': vt3 == 2 }]" @click="toggleRankStaff(2)">商品数</view>
					</view>
				</view>
				<view v-show="loginRole == 'agent' || viewTag == 2" class="bar-box">
					<view v-if="rank_data1.length" class="rank-head">
						<view class="head">
							<view class="h1 h">排行</view>
							<view class="h2 h">{{ viewTag == 1 ? '网点' : '补货人' }}</view>
						</view>
						<view class="head">
							<view class="h3 h r">占比</view>
							<view class="h4 h r rr">
								{{ viewTag == 1 ? (vt1 == 1 ? '订单数' : '收益') : (vt3 == 1 ? '补货数' : '商品数') }}</view>
						</view>
					</view>

					<view class="bar-warp" :style="{'height': rank_height + 'px' }">
						<l-echart ref="chartRef2" @finished="init" />
					</view>
					<image v-if="!rank_data1.length" class="noData" src="../../static/img/noCashData.png"
						mode="widthFix"></image>
					<view class="view_more" v-if="allRankData.length > 5"
						@click="toggleMoreRank(viewTag == 1 ? 'site' : 'staff')">
						{{ isMore ? '收起' : '查看更多' }}
						<u-icon :name="isMore ? 'arrow-up' : 'arrow-down'" size="24"></u-icon>
					</view>
				</view>
				<view v-if="viewTag == 1" class="title" style="margin-top: 30rpx;">
					点位排行
					<!-- <view class="bar_line-btn">
						<view :class="['btn_l', 'b', { 'active': vt2 == 1 }]" @click="toggleRankData(1, 'loc')">订单
						</view>
						<view :class="['btn_r', 'b', { 'active': vt2 == 2 }]" @click="toggleRankData(2, 'loc')">收益
						</view>
					</view> -->
				</view>
				<view v-show="viewTag == 1" class="bar-box">
					<view v-if="rank_data2.length" class="rank-head">
						<view class="head">
							<view class="h1 h">排行</view>
							<view class="h2 h">点位</view>
						</view>
						<view class="head">
							<view class="h3 h r">占比</view>
							<view class="h4 h r rr">{{ vt2 == 1 ? '订单数' : '收益' }}</view>
						</view>
					</view>
					<view class="bar-warp" :style="{'height': rank_height1 + 'px' }">
						<l-echart ref="chartRef3" @finished="init" />
					</view>
					<image v-if="!rank_data2.length" class="noData" src="../../static/img/noCashData.png"
						mode="widthFix"></image>
					<view class="view_more" v-if="allRankData1.length > 5" @click="toggleMoreRank1">
						{{ isMore1 ? '收起' : '查看更多' }}
						<u-icon :name="isMore1 ? 'arrow-up' : 'arrow-down'" size="24"></u-icon>
					</view>
				</view>
			</view>
			<u-datetime-picker :immediateChange="true" :show="yearMonthShow" v-model="currentDate" :maxDate="maxDate"
				mode="year-month" :visibleItemCount="6" :itemHeight="80" @confirm="handleDateConfirm"
				@cancel="yearMonthShow = false"></u-datetime-picker>
		</view>
		<i-loading ref="iLoading" />
	</view>
</template>

<script>
	import dayjs from 'dayjs';
	import * as echarts from '@/uni_modules/lime-echart/static/echarts.min'
	import {
		fillCargoDataByDay,
		getFillCargoDataByMonth,
		fillCargoTop,
		getOrderStatistics,
		getOrderSiteData,
		getOrderLocationData,
	} from '@/api/statitic';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	
	var GChart1 = null
	var GChart2 = null
	var GChart3 = null
	var GChart4 = null
	var ajax_data = []
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			const nowDate = dayjs();
			const year = nowDate.year();
			return {
				Mounth: '',
				top_num1: 0,
				top_num2: 0,
				vt1: 1,
				vt2: 1,
				vt3: 1,
				rank_data1: [],
				allRankData: [],
				rank_data2: [],
				allRankData1: [],
				topHeight: 0,
				viewTag: 1,
				isMore: false,
				isMore1: false,
				currentDate: Number(new Date()),
				currentDateStr: nowDate.format('YYYY年MM月'),
				maxDate: Number(new Date()),
				yearMonthShow: false,
				sDay: '',
				eDay: '',
				rank_height: 200,
				rank_height1: 200,
				DiglogIcon: DIALOG_TOP_ICON,
				option: {
					tooltip: {
						show: true,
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
						// axisLabel: {
						// 	formatter: function(value) {
						// 		// 使用Math.floor()去除小数点后的部分
						// 		return Math.floor(value);
						// 	}
						// }
					}, {
						splitLine: 'none',
						axisLine: 'none',
						alignTicks: true,
						splitNumber: 4,
					}],
					grid: {
						left: 15,
						right: 15,
						bottom: 15,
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
						barWidth: 6,
						itemStyle: {
							normal: {
								color: "#ffc100",
							},
						},
					}]
				},
				onece: true,
				loginRole: '',
				option1: {
					// backgroundColor: '#013B6F',
					xAxis: {
						show: false,
						axisLabel: {
							show: false,
						},
						max: 0,
					},
					grid: {
						left: 15,
						right: 15,
						bottom: 0,
						top: 5,
						containLabel: true
					},
					yAxis: [{
						inverse: true,
						splitLine: 'none',
						axisLine: 'none',
						axisLabel: {
							show: false,
						},
						data: [],
					}, {
						inverse: true,
						offset: -10,
						position: 'right',
						axisLine: 'none',
						data: [],
						axisLabel: {
							verticalAlign: 'bottom',
							align: 'right',
							textStyle: {
								color: '#333',
								lineHeight: 35,
								fontSize: '12',
							},
							formatter: function(value, item, a) {
								return '{x|' + value.split('%')[0] + '%}{y|' + value.split('%')[1] + '}'
							},
							rich: {
								x: {
									color: '#bbb',
									fontSize: 12,
								},
								y: {
									color: '#bbb',
									fontSize: 12,
									padding: [0, 0, 0, 25],
									width: 30
								},
							}
						},
					}, ],
					series: [{
						type: 'bar',
						data: [],
						barWidth: 1,
						barGap: '-10px',
						itemStyle: {
							normal: {
								color: '#ffd702'
							},
						},
					}, {
						type: 'bar',
						showBackground: false,
						data: [],
						barWidth: 6,
						itemStyle: {
							normal: {
								color: '#ff9900',
								// color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{
								// 		offset: 0,
								// 		color: '#ffc100',
								// 	},
								// 	{
								// 		offset: 1,
								// 		color: '#ff7400',
								// 	},
								// ]),
							},
						},
						label: {
							normal: {
								show: true,
								position: [10, '-20px'],
								textStyle: {
									fontSize: '12',
									color: '#333'
								},
								// 序号、停车场名称
								formatter: function(value) {
									return `{a|No.${value.dataIndex + 1}}{b|${value.name}}`;
								},
								rich: {
									a: {
										fontFamily: 'OPPOSans',
										color: '#bbb',
										width: 22,
										height: 14,
										align: 'center',
										verticalAlign: 'middle',
										padding: [0, 0, 3, 0]
									},
									b: {
										color: '#bbb',
										padding: [0, 0, 0, 30]
									}
								}
							}
						}
					}],
				},

			};
		},
		onLoad() {

			var date = new Date();
			date.setMonth(date.getMonth() + 1);
			date.setDate(0);
			this.sDay = dayjs(date).format('YYYY-MM-01')
			this.eDay = date.toLocaleDateString();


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
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole');
			console.log(this.loginRole)
		},
		beforeDestroy() {
			GChart1 = null
			GChart2 = null
			GChart3 = null
			GChart4 = null
		},
		methods: {
			async init() {
				// chart 图表实例不能存在data里
				!GChart1 && (GChart1 = await this.$refs.chartRef.init(echarts));
				!GChart2 && (GChart2 = await this.$refs.chartRef1.init(echarts));
				!GChart3 && (GChart3 = await this.$refs.chartRef2.init(echarts));
				!GChart4 && (GChart4 = await this.$refs.chartRef3.init(echarts));
				if (this.onece) {
					this.handOrderRestock(this.sDay)
					this.onece = false
				}

			},
			handleDateChangeClick() {
				this.yearMonthShow = true;
			},
			rankDataHand(res2, rank) {
				const allRankData = res2.data
				const data_s5 = allRankData.slice(0, 5) // res1.data
				let rank_height = data_s5.length * 50
				if (data_s5.length == 1) {
					rank_height = 70
				} else if (!allRankData.length) {
					rank_height = 150
				}
				const _option3 = uni.$u.deepClone(this.option1)

				let value_arr = data_s5.map(item => item.orderNums)
				_option3.yAxis[1].data = data_s5.map(item =>
					`${(item.ratio * 1).toFixed(2)}%${item.orderNums}`);
				if (rank == 'site') {
					if (this.vt1 == 2) {
						value_arr = data_s5.map(item => item.scaleAmt)
						_option3.yAxis[1].data = data_s5.map(item =>
							`${(item.ratio * 1).toFixed(2)}%${item.scaleAmt}`);
					}
				} else if (rank == 'staff') {
					value_arr = data_s5.map(item => item.nums)
					_option3.yAxis[1].data = data_s5.map(item =>
						`${(item.ratio * 100).toFixed(2)}%${item.nums}`);
				}

				_option3.xAxis.max = Math.max(...value_arr) || 1
				_option3.yAxis[0].data = data_s5.map(item => item.name)

				_option3.series[0].data = data_s5.map(item => Math.max(...value_arr))
				_option3.series[1].data = value_arr

				if (rank == 'loc') {
					if (this.vt2 == 2) {
						value_arr = data_s5.map(item => item.scaleAmt)
						_option3.yAxis[1].data = data_s5.map(item =>
							`${(item.ratio * 1).toFixed(2)}%${item.scaleAmt}`);
					}
					this.allRankData1 = allRankData
					this.rank_data2 = data_s5
					this.rank_height1 = rank_height
					this.$refs.chartRef3.resize()
					GChart4.setOption(_option3)
					return
				}


				this.allRankData = allRankData
				this.rank_data1 = data_s5
				this.rank_height = rank_height
				this.$refs.chartRef2.resize()
				GChart3.setOption(_option3)


			},
			async toggleRankData(tag, rank) {
				const startDay = this.sDay
				let p2 = {
					time: dayjs(startDay).format('YYYY-MM-01'),
					pageNum: 1,
					pageSize: 20,
					statisticsOrderType: 1
				}

				if (rank == 'site') {
					this.vt1 = tag
					this.isMore = false
					if (this.vt1 == 2) {
						p2.statisticsOrderType = 2
					}
					const res2 = await getOrderSiteData(p2)
					this.rankDataHand(res2, 'site')
				} else {
					this.vt2 = tag
					this.isMore1 = false
					if (this.vt2 == 2) {
						p2.statisticsOrderType = 2
					}
					const res3 = await getOrderLocationData(p2)
					this.rankDataHand(res3, 'loc')
				}

			},
			async toggleRankStaff(tag) {
				this.vt3 = tag
				this.isMore = false
				const _that = this
				const p1 = {
					endTime: dayjs(_that.eDay).format('YYYY-MM-DD'),
					startTime: dayjs(_that.sDay).format('YYYY-MM-01'),
					cargoType: 1,
					pageNum: 1,
					pageSize: 20,
				}
				if (this.vt3 == 2) {
					p1.cargoType = 2
				}
				const res = await fillCargoTop(p1)
				this.rankDataHand(res, 'staff')
			},
			async toggleMoreRank(tag) {
				this.isMore = !this.isMore

				if (this.isMore) {
					this.rank_data1 = this.allRankData
				} else {
					this.rank_data1 = this.allRankData.slice(0, 5) // res1.data
				}
				this.rank_height = this.rank_data1.length * 50
				if (this.rank_data1.length == 1) {
					this.rank_height = 70
				} else if (!this.allRankData.length) {
					this.rank_height = 150
				}
				let value_arr = this.rank_data1.map(item => item.orderNums)
				if (this.vt1 == 2) {
					value_arr = this.rank_data1.map(item => item.scaleAmt)
				}
				if (tag == 'staff') {
					value_arr = this.rank_data1.map(item => item.nums)
				}
				const _option = uni.$u.deepClone(this.option1)
				_option.xAxis.max = Math.max(...value_arr) || 1
				_option.yAxis[0].data = this.rank_data1.map(item => item.name)
				_option.yAxis[1].data = this.rank_data1.map(item =>
					`${(item.ratio * 1).toFixed(2)}%${item.orderNums}`);
				if (this.vt1 == 2) {
					_option.yAxis[1].data = this.rank_data1.map(item =>
						`${(item.ratio * 1).toFixed(2)}%${item.scaleAmt}`);
				}
				if (tag == 'staff') {
					_option.yAxis[1].data = this.rank_data1.map(item =>
						`${(item.ratio * 100).toFixed(2)}%${item.nums}`);
				}
				_option.series[0].data = this.rank_data1.map(item => Math.max(...value_arr))
				_option.series[1].data = value_arr
				this.$refs.chartRef2.resize()
				GChart3.setOption(_option)
			},
			async toggleMoreRank1() {
				this.isMore1 = !this.isMore1

				if (this.isMore1) {
					this.rank_data2 = this.allRankData1
				} else {
					this.rank_data2 = this.allRankData1.slice(0, 5) // res1.data
				}
				this.rank_height1 = this.rank_data2.length * 50
				if (this.rank_data2.length == 1) {
					this.rank_height1 = 70
				} else if (!this.allRankData1.length) {
					this.rank_height1 = 150
				}
				let value_arr = this.rank_data2.map(item => item.orderNums)
				if (this.vt2 == 2) {
					value_arr = this.rank_data2.map(item => item.scaleAmt)
				}

				const _option = uni.$u.deepClone(this.option1)
				_option.xAxis.max = Math.max(...value_arr) || 1
				_option.yAxis[0].data = this.rank_data2.map(item => item.name)
				_option.yAxis[1].data = this.rank_data2.map(item =>
					`${(item.ratio * 1).toFixed(2)}%${item.orderNums}`);

				_option.series[0].data = this.rank_data2.map(item => Math.max(...value_arr))
				_option.series[1].data = value_arr

				this.$refs.chartRef3.resize()
				GChart4.setOption(_option)
			},
			changeView(tag) {
				this.viewTag = tag
				this.top_num1 = 0
				this.top_num2 = 0
				this.isMore = false
				this.isMore1 = false
				this.$refs.chartRef && this.$refs.chartRef.clear()
				this.$refs.chartRef1 && this.$refs.chartRef1.clear()
				this.$refs.chartRef2 && this.$refs.chartRef2.clear()
				if (this.viewTag == 1) {
					this.handOrderRestock(this.sDay)
				} else {
					this.handStaffRestock(this.sDay, this.eDay)
				}

			},
			//选择月份确认
			handleDateConfirm(e) {
				this.vt1 = 1
				this.currentDate = e.value;
				this.currentDateStr = dayjs(e.value).format('YYYY年MM月')
				var date = new Date(dayjs(e.value));
				date.setMonth(date.getMonth() + 1);
				date.setDate(0);
				this.Mounth = dayjs(e.value).format('YYYY-MM')
				this.sDay = dayjs(e.value).format('YYYY-MM-01')
				this.eDay = date.toLocaleDateString();
				this.yearMonthShow = false;
				if (this.viewTag == 1) {
					this.handOrderRestock(this.sDay)
				} else {
					this.handStaffRestock(this.sDay, this.eDay)
				}
			},
			async handOrderRestock(startDay) {
				this.$refs.iLoading.iShow()
				try {
					const p1 = {
						time: dayjs(startDay).format('YYYY-MM-01'),
					}

					const res1 = await getOrderStatistics(p1)
					const {
						monthList,
						dayList,
						orderEarn,
						orderNums,
					} = res1.data
					this.top_num1 = orderNums || 0
					this.top_num2 = orderEarn || 0
					const chartData1 = this.completeMonthlyData(monthList)
					const _option1 = uni.$u.deepClone(this.option)
					_option1.series[1].data = chartData1.map(item => item.orderNums)
					_option1.series[1].name = '订单笔数'
					_option1.series[0].data = chartData1.map(item => item.scaleAmt)
					_option1.series[0].name = '分润金额'
					_option1.series[0].yAxisIndex = 1
					_option1.legend.data = ['订单笔数', '分润金额']
					_option1.xAxis.data = chartData1.map(item => item.time)

					const chartData2 = this.completeDayData(dayList)
					const _option2 = uni.$u.deepClone(this.option)
					_option2.series[1].data = chartData2.map(item => item.orderNums)
					_option2.series[1].name = '订单笔数'
					_option2.series[0].data = chartData2.map(item => item.scaleAmt)
					_option2.series[0].name = '分润金额'
					_option2.series[0].yAxisIndex = 1
					_option2.legend.data = [ '订单笔数', '分润金额']
					_option2.xAxis.data = chartData2.map(item => item.time)



					const p2 = {
						time: dayjs(startDay).format('YYYY-MM-01'),
						pageNum: 1,
						pageSize: 20,
						statisticsOrderType: 1
					}
					const res2 = await getOrderSiteData(p2)
					// const res2 = {data: ajax_data}
					this.rankDataHand(res2, 'site')

					const p3 = {
						time: dayjs(startDay).format('YYYY-MM-01'),
						pageNum: 1,
						pageSize: 20,
						statisticsOrderType: 1
					}
					const res3 = await getOrderLocationData(p3)
					// const res3 = {data: ajax_data}
					this.rankDataHand(res3, 'loc')

					this.$nextTick(() => {
						GChart1.setOption(_option2)
						GChart2.setOption(_option1)

						this.$refs.iLoading.iHide()
					})

				} catch (error) {
					this.$refs.iLoading.iHide()
				}
			},

			async handStaffRestock(startDay, lastDay) {
				this.$refs.iLoading.iShow()
				// try {
				const p1 = {
					endTime: dayjs(lastDay).format('YYYY-MM-DD'),
					startTime: dayjs(startDay).format('YYYY-MM-01'),
					cargoType: 1,
					pageNum: 1,
					pageSize: 20,
				}
				// 排行数据
				const res1 = await fillCargoTop(p1)
				// const res1 = {data: ajax_data}
				this.rankDataHand(res1, 'staff')


				// 查看上方统计数据
				const p2 = {
					export: true,
					timeScopeType: 2,
					endTime: dayjs(lastDay).format('YYYY-MM-DD'),
					startTime: dayjs(startDay).format('YYYY-MM-01')
				}
				const res2 = await getFillCargoDataByMonth(p2)
				const res_data2 = res2.data
				this.top_num1 = res_data2?.cargoNums || 0
				this.top_num2 = res_data2?.cargoProductNums || 0


				// 补货次数
				const p3 = {
					viewType: 1,
					export: true,
					endTime: dayjs(lastDay).format('YYYY-MM-DD'),
					startTime: dayjs(startDay).format('YYYY-MM-01')
				}
				const res3 = await fillCargoDataByDay(p3)
				const _data = res3.data || []
				const arr_n = _data.map(item => item)
				const arr_p = uni.$u.deepClone(_data).map(item => {
					item.nums = item.productNums
					return item
				})
				const chartData2 = this.formatDateData(dayjs(startDay).format('YYYY-MM-01'), arr_n)
				const chartData3 = this.formatDateData(dayjs(startDay).format('YYYY-MM-01'), arr_p)
				const _option = uni.$u.deepClone(this.option)
				_option.series[0].data = chartData2.data
				_option.series[1].data = chartData3.data
				_option.series[1].yAxisIndex = 1
				_option.xAxis.data = chartData2.categories


				this.$nextTick(() => {
					GChart1.setOption(_option)
					this.$refs.iLoading.iHide()
				})

				// } catch (error) {
				// 	this.$refs.iLoading.iHide()
				// 	//TODO handle the exception
				// }

			},
			// 补全月份数据的函数
			completeMonthlyData(data) {
				const _that = this
				let currentMonth = dayjs().month() + 1; // 月份从1开始
				// 非当前年  展示所月
				if (dayjs().year() != dayjs(_that.sDay).year()) {
					currentMonth = 12
				}

				// 生成从1月到当前月份的完整月份数组
				const completeMonths = [];
				for (let month = 1; month <= currentMonth; month++) {
					const monthStr = `${month}月`;
					completeMonths.push({
						num: month,
						txtMonth: `${monthStr}`
					});
				}

				const result = [];
				// 遍历完整月份数组，补全数据
				completeMonths.forEach(month => {
					// 查找输入数据中是否有当前月份
					const existingData = data.find(item => dayjs(item.time).format('MM') * 1 == month.num * 1);

					if (existingData) {
						// 如果存在，使用原数据
						existingData.time = dayjs(existingData.time).format('MM') * 1 + '月'
						result.push({
							...existingData
						});
					} else {
						// 如果不存在，创建补全数据
						result.push({
							time: month.txtMonth,
							orderNums: 0,
							scaleAmt: 0
						});
					}
				});

				return result;
			},
			// 补月份天数据的函数
			completeDayData(data) {
				const _that = this
				let currentDay = dayjs().date();
				const currentMonth = dayjs(_that.sDay).month() + 1;
				// 非当前年 月展示 月所有天
				if (dayjs().year() != dayjs(_that.sDay).year() || dayjs().month() != dayjs(_that.sDay).month()) {
					currentDay = dayjs(_that.eDay).daysInMonth();
				}

				// 生成从1月到当前月份的完整月份数组
				const completeDays = [];
				for (let day = 1; day <= currentDay; day++) {
					const dayStr = `${currentMonth}.${day}`;
					completeDays.push({
						num: day,
						txtDay: `${dayStr}`
					});
				}

				const result = [];
				// 遍历完整月份数组，补全数据
				completeDays.forEach(iday => {
					// 查找输入数据中是否有当前月份
					const existingData = data.find(item => dayjs(item.time).format('DD') * 1 == iday.num * 1);

					if (existingData) {
						// 如果存在，使用原数据
						existingData.time = currentMonth + '.' + dayjs(existingData.time).format('DD') * 1
						result.push({
							...existingData
						});
					} else {
						// 如果不存在，创建补全数据
						result.push({
							time: iday.txtDay,
							orderNums: 0,
							scaleAmt: 0
						});
					}
				});

				return result;
			},
			//格式化数据
			formatDateData(targetDate, data) {
				const _that = this
				// 解析目标日期
				const [year, month] = targetDate.split('-').map(Number);
				let daysInMonth = new Date(year, month, 0).getDate(); // 获取目标月份的天数
				// 初始化一个空数组，用于存储格式化后的数据
				const formattedData = [];
				// 当前年 月展示 当前日期
				if (dayjs().year() == dayjs(_that.sDay).year() && dayjs().month() == dayjs(_that.sDay).month()) {
					daysInMonth = dayjs().date();
				}
				// 遍历目标月份的每一天
				for (let day = 1; day <= daysInMonth; day++) {
					const dayStr = day;
					const found = data.find(item => {
						return dayStr == item.day * 1
					}); // 查找是否有对应的数据
					if (found) {
						found.day = month + '.' + (found.day * 1)
						formattedData.push(found); // 如果有对应数据，直接添加
					} else {
						formattedData.push({
							day: month + '.' + dayStr,
							nums: 0
						}); // 如果没有对应数据，添加默认值
					}
				}
				
				
				return {
					categories: formattedData.map(elem => elem.day),
					data: formattedData.map(elem => elem.nums)
				};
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
		height: 508rpx;
		top: 0;

		image {
			width: 100%;
			height: 100%;
			display: block;
		}

		.top-box {
			position: absolute;
			left: 0;
		}

		.date-warp {
			padding: 30rpx 60rpx 40rpx 40rpx;
			font-size: 28rpx;
			color: #fff;
			width: 83vw;
			justify-content: space-between;

			.date {
				padding-right: 10rpx;
				font-size: 28rpx;
			}

			.tabs-r {
				.tabs {
					margin-left: 20rpx;
					padding: 0 30rpx;
					height: 50rpx;
					line-height: 50rpx;
					border-radius: 25rpx;
					background-color: rgba(255, 255, 255, 0.8);
					color: #ff8228;
					font-size: 14px;
				}

				.tabs.active {
					background-color: #ffd702;
					color: #fff;
				}
			}
		}

		.trade-wrap {
			font-size: 28rpx;
			color: #fff;
			padding: 0 40rpx;

			.count-wrap {
				white-space: nowrap;

				.count {
					font-size: 60rpx;
					padding: 30rpx 0;
					font-weight: 500;
					display: inline-block;
					text {
						font-size: 28rpx;
						margin-left: 6rpx;
					}
				}
			}
		}
	}

	.my-page {
		overflow-x: hidden;
		letter-spacing: 2rpx;

		::v-deep .u-navbar--fixed {
			z-index: 6;
		}
	}

	.hd {
		position: relative;
		z-index: 4;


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
			display: flex;
			justify-content: space-between;
			align-items: center;

			.bar_line-btn {
				color: #999;
				font-size: 12px;
				display: flex;
				align-items: center;
				margin-right: 20rpx;

				.b {
					border: 2rpx solid #eee;
					padding: 4rpx 14rpx 4rpx 20rpx;
					background: #fff;
				}

				.b.active {
					color: #ff8228;
				}

				.btn_l {
					border-top-left-radius: 20rpx;
					border-bottom-left-radius: 20rpx;
					border-right: none;
				}

				.btn_r {
					border-top-right-radius: 20rpx;
					border-bottom-right-radius: 20rpx;
				}
			}
		}

		.bar-box {
			width: calc(100vw - 40rpx) !important;
			background: #fff;
			overflow: auto !important;
			border-radius: 12rpx;
			margin-left: 20rpx;
			position: relative;

			.rank-head {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 15px 10px 0 20px;

				.head {
					display: flex;
					justify-content: space-between;
					align-items: center;

				}

				.h {
					font-size: 12px;
					color: #333;
					margin-right: 35px;
				}

				.h.r {
					margin-right: 0;
					margin-left: 35px;
				}
			}

			.noData {
				width: 40vw;
				margin: 0 auto;
				position: absolute;
				top: 50%;
				left: 50%;
				transform: translate(-50%, -50%);
			}

			.view_more {
				display: flex;
				justify-content: center;
				align-items: center;
				color: #999;
				font-size: 12px;
				padding-bottom: 10px;

				::v-deep .u-icon {
					margin-left: 10rpx;
				}
			}

			.charts-box {
				width: 100%;
			}

			.bar-warp {
				width: 100%;
				height: 400rpx;

				// ::v-deep .lime-echart__canvas {
				// 	height: 100% !important;
				// }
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