<template>
	<view style="display: flex; align-items: center;">
		<!-- 电量条 -->
		<view class="batt">
			<view class="batt-c" :style="{
				width: batteryPercent + '%',
				backgroundColor: batteryColor,
				transition: 'width 1s ease-in-out',
			}" />
		</view>
		<view style="font-size: 20rpx;margin-left: 10rpx;">{{ batteryPercent }}%</view>

	</view>
</template>

<script>
	export default {
		components: {},
		props: {
			batteryPercent: { // 接收RSSI值
				type: Number,
				default: 0,
			},
		},
		data() {
			return {
			};
		},
		created() {},
		mounted() {},
		watch: {},
		computed: {
			batteryColor() {
				if (this.batteryPercent > 50) {
					return '#4CAF50' // 绿色
				} else if (this.batteryPercent > 20) {
					return '#FFEB3B' // 黄色
				} else {
					return '#F44336' // 红色
				}
			},
		},
		methods: {},
	};
</script>
<style lang="scss" scoped>
	.batt {
		width: 40rpx;
		height: 12rpx;
		padding:4rpx;
		border-radius: 8rpx;
		position: relative;
		border: 2rpx solid #a6a6a6;
		.batt-c {
			height: 100%;
			border-radius: 3rpx;
		}
	}
</style>