<template>
	<view class="reload">
		<u-navbar title=" " bgColor="#ffffff" :placeholder="true" :autoBack="false"
			:titleStyle="{ color: '#333333','font-size' :'36rpx'}" :leftIconSize="'0px'"></u-navbar>
		<view class="content">
			<view class="img">
				<image src="../../static/img/err.png" mode="widthFix"></image>
			</view>
			<view class="t1">
				内容加载失败
			</view>
			<view class="t2">
				请检查您的网络设置或重新加载
			</view>
			<view class="btn btn-orange" @click="reloadHand" style="margin-top: 20px;width: 50vw;background: #34AAFF;">
				<view>重新加载</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				prePg: '',
				opt: '',
			};
		},
		onLoad(options) {
			const { prePage, opt } = options.query
			this.prePg = prePage
			if (opt) {
				this.opt = uni.$u.queryParams(JSON.parse(opt))
			}
		},
		methods: {
			reloadHand() {
				// uni.redirectTo({
				// 	url: this.prePg + this.opt
				// });
				const tabPage = ['pages/statitic/index', 'pages/index/index', 'pages/my/my']
				if (tabPage.includes(this.prePg)) {
					uni.switchTab({
						url: this.prePg
					});
				} else {
					uni.redirectTo({
						url: this.prePg + this.opt
					})
				}
				
				
			}
		},
	}
</script>

<style lang="scss" scoped>
.reload {
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		letter-spacing: 2rpx;
		padding-top: 10vh;
		
		.img {
			image {
				width: 60vw;
			}
			margin-bottom: 100rpx;
		}
		.t1 {
			font-size: 40rpx;
			padding: 40rpx 0;
		}
		.t2 {
			margin-bottom: 40rpx;
		}
	}
}
</style>