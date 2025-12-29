<template>
	<view class="protocol-container">
		<u-navbar :title="title" bgColor="#FFA234"  leftIconColor="#fff" leftIconSize="36rpx" :titleStyle="{ color: '#fff','font-size' :'36rpx','font-family':'PingFangSC',}":autoBack="true"></u-navbar>
		<u-status-bar></u-status-bar>
		<view style="height: 44px;"></view>
		<view class="time-box">
			<text class="time-item-text">发布日期：{{ protocolData.publicText }}</text>
			<text class="time-item-text">生效日期：{{ protocolData.updateText }}</text>
		</view>
		<view class="content-box">
			<text>
				{{ protocolData.content }}
			</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'protocol',
	data() {
		return {
			// 当前协议类型
			type: '',
			title: '',
			protocolData: {}
		}
	},
	onLoad(option) {
		console.log('option', option)
		let title = ""
		let protocolData = {}
		switch (option.type) {
			case 'user':
				title = '用户协议'
				protocolData = require('./user-protocol.js').default
				console.log(protocolData)
				break;
			case 'privacy':
				title = '隐私政策'
				protocolData = require('./privacy-protocol.js').default
				break;
		}
		this.type = option.type
		this.title = title
		this.protocolData = protocolData
		uni.setNavigationBarTitle({
			title: title
		})
	},
	methods: {

	}
}
</script>

<style lang="scss">
.protocol-container {
	display: flex;
	flex-direction: column;
	height: 100%;
	padding: 0 36rpx;

	.title {
		margin-top: 36rpx;
		font-size: 40rpx;
		font-family: PingFang SC-Heavy, PingFang SC;
		font-weight: 800;
		color: #000000;
		line-height: 52rpx;
		text-align: center;
	}

	.time-box {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		margin-top: 24rpx;
		font-size: 22rpx;
		font-family: PingFang SC-Medium, PingFang SC;
		font-weight: 500;
		color: #999999;
		line-height: 32rpx;

		.time-item-text:last-child {
			margin-top: 4rpx;
		}
	}

	.content-box {
		margin-top: 92rpx;
		font-size: 26rpx;
		font-family: PingFang SC-Regular, PingFang SC;
		font-weight: 400;
		color: #333333;
		line-height: 42rpx;
	}
}
</style>