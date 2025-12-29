<template>
	<view>
		<u-tabbar :value="tIndex" activeColor='#FFA234' @chang="tabbarChange">
			<u-tabbar-item text="首页" icon="home-fill" @click="tabbarHand"></u-tabbar-item>
			<u-tabbar-item text="工作台" icon="grid-fill" @click="tabbarHand"></u-tabbar-item>
			<u-tabbar-item text="扫一扫" @click="tabbarHand">
				<image class="u-page__item__slot-icon" slot="inactive-icon" src="../static/img/tar/m_scan.svg" mode="widthFix" style="width: 24px;"></image>
				<image class="u-page__item__slot-icon" slot="active-icon" src="../static/img/tar/m_scan1.svg" mode="widthFix" style="width: 24px;"></image>
			</u-tabbar-item>
			<u-tabbar-item text="订单" icon="file-text-fill" @click="tabbarHand"></u-tabbar-item>
			<u-tabbar-item text="我的" icon="account-fill" :dot="dot" @click="tabbarHand"></u-tabbar-item>
		</u-tabbar>
	</view>
</template>

<script>
	import {
		unread
	} from '@/api/commonApi.js'
	export default {
		name: "my-tabbar",
		props: ['tIndex', 'dot'],
		methods: {
			// tabbarChange(name) {
			// 	this.tIndex = name
			// },
			tabbarHand(e) {
				switch (e) {
					case 0:
						uni.switchTab({
							url: "/pages/statitic/index"
						})
						break;
					case 1:
						const currentRoute = getCurrentPages()[getCurrentPages().length - 1].route
						if (currentRoute == 'commonSub/desk') return
						uni.navigateTo({
							url: "/commonSub/desk"
						})
						break;
					case 2:
						const currentRoute1 = getCurrentPages()[getCurrentPages().length - 1].route
						if (currentRoute1 == 'commonSub/replenish-goods/replenish-goods') return
						uni.navigateTo({
							url: `/commonSub/replenish-goods/replenish-goods?isSwitchTab=${1}`
						})
						break;
					case 3:
						const currentRoute2 = getCurrentPages()[getCurrentPages().length - 1].route
						if (currentRoute2 == 'commonSub/order/index') return
						uni.navigateTo({
							url: "/commonSub/order/index"
						})
						break;
					case 4:
						uni.switchTab({
							url: "/pages/my/my"
						})
						break;
					default:
						break;
				}
			},
		},
	}
</script>

<style lang="scss">

</style>