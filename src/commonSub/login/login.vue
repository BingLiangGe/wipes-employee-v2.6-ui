<template>
	<view>
		<LoginWx v-if="!isCheck" />
		<LoginOld v-else />
	</view>
</template>

<script>
	import {
		http
	} from '@/common/service/service.js'
	import LoginOld from './login_old.vue'
	import LoginWx from './login_wx.vue'
	export default {
		components: {
			LoginOld,
			LoginWx
		},
		data() {
			return {
				isCheck: false,
			}
		},
		onLoad() {
			http.get('/gateway/audit/operate').then(res => {
				this.isCheck = res.data
			})
		},
		methods: {}
	}
</script>

<style lang="scss" scoped></style>