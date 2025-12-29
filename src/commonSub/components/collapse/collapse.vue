<template>
	<view class="my-collapse">
		<!-- 自定义标题 -->
		<view class="collapse-header" @click="toggle">
			<slot name="title">
				<text class="default-title">{{ title }}</text>
			</slot>
			<u-icon :name="isOpen ? 'arrow-up' : 'arrow-down'" size="18" />
		</view>

		<!-- 内容区域 -->
		<view v-show="isOpen" class="collapse-content">
			<slot />
		</view>
	</view>
</template>

<script>
export default {
	name: 'MyCollapseItem',
	props: {
		title: {
			type: String,
			default: ''
		},
		defaultOpen: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			isOpen: this.defaultOpen
		};
	},
	methods: {
		toggle() {
			this.isOpen = !this.isOpen;
		}
	}
};
</script>

<style scoped>
.my-collapse {
	border-bottom: 1px solid #eee;
	margin-bottom: 12rpx;
}
.collapse-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 24rpx;
	background: #f8f8f8;
}
.default-title {
	font-size: 16px;
	color: #333;
}
.collapse-content {
	padding: 24rpx;
	background: #fff;
	font-size: 14px;
	color: #666;
}
</style>
