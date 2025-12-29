<script>
export default {
	name: 'ProductTable',
	props: {
		height: {
			type: Number,
			default: 24
		},
		columns: {
			type: Array,
			required: true
		},
		tableData: {
			type: Array,
			default: () => []
		},
		total: {
			type: Number,
			default: 0
		},
		isLoadingMore: {
			type: Boolean,
			default: false
		},
		refresherTriggered: {
			type: Boolean,
			default: false
		},
		imgList: {
			type: Array,
			default: () => []
		}
	}
};
</script>

<template>
	<view class="table-container" :style="{ height: `calc(100vh - ${height}px)` }">
		<view class="page-total">
			<sold></sold>
			<view class="page-total-header">
				<slot name="header" />
				<view class="total">共{{ total }}条</view>
			</view>
			
		</view>

		<!-- 表头固定 -->
		<view class="table-header">
			<view class="table-cell table-header-cell" v-for="(col, index) in columns" :key="index">
				{{ col.label }}
			</view>
		</view>
		
		

		<!-- 表格内容滚动（含下拉、上拉） -->
		<scroll-view
			class="table-body"
			scroll-y
			:refresher-enabled="true"
			:refresher-triggered="refresherTriggered"
			@refresherrefresh="$emit('refresh')"
			@scrolltolower="$emit('loadMore')"
			v-if="tableData.length > 0"
		>
			<view class="table-row" v-for="(item, rowIndex) in tableData" :key="rowIndex" @click="$emit('rowClick', item)">
				<view class="table-cell" v-for="(col, colIndex) in columns" :key="colIndex">
					<template v-if="imgList.includes(col.key)">
						<view class="img-wrap">
							<u--image :src="item[col.key]" width="32px" height="32px" :show-loading="true" />
						</view>
					</template>
					<template v-else>
						{{ item[col.key] }}
					</template>
				</view>
			</view>

			<!-- 加载更多 -->
			<view class="load-more" v-if="isLoadingMore">
				<u-loading-icon size="40" textSize="14" />
			</view>
		</scroll-view>
		
		<view v-else class="empty" style="display: flex;justify-content: center;margin-top: 10vh;">
			<image
				src="https://hge.lcllq.com/profile/upload/2025/09/12/noData_20250912151354A005.png"
				mode="widthFix" style="width: 60vw;"></image>
		</view>
	</view>
</template>

<style scoped lang="scss">
.table-container {
	display: flex;
	flex-direction: column;
	box-sizing: border-box;
	overflow: hidden;
	
	.page-total {
		display: flex;
		justify-content: space-between;
		
		.page-total-header {
			display: flex;
			
			.total {
				text-align: right;
				padding-bottom: 12rpx;
			}
		}
	}

	

	.table-header {
		display: flex;
		background-color: #f1f1f1;
		border-radius: 6rpx;
	}

	.table-body {
		flex: 1;
		overflow-y: scroll;
	}

	.table-row {
		display: flex;
		border-bottom: 1px solid #eee;
	}
	
	.table-header-cell {
		// text-align: center;
	}

	.table-cell {
		flex: 1;
		font-size: 28rpx;
		padding: 28rpx 0;
		text-align: center;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;

		.img-wrap {
			width: 100%;
			height: 100%;
			display: flex;
			justify-content: center;
			align-items: center;
		}
	}
	
	.ellipsis {
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	

	.load-more {
		display: flex;
		justify-content: center;
		padding: 20rpx 0;
	}
}
</style>
