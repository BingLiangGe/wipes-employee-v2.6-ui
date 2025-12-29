<template>
	<view v-show="i === index" class="mescroll">
		<mescroll-body :ref="'mescrollRef' + i" @init="mescrollInit" :down="downOption" @down="downCallback"
			:up="upOption" @up="upCallback" :top="top + 'px'">
			<view class="main">
				<msgItemComp v-for="(item, index) in dataList" :key="item.noticeId" :msgItem="item" @itemRead="readHnd(item)"></msgItemComp>
			</view>
		</mescroll-body>
	</view>
</template>

<script>
	import msgItemComp from './msg-item.vue';
	import MescrollMixin from "@/components/mescroll-uni/mescroll-mixins.js";
	import MescrollMoreItemMixin from "@/components/mescroll-uni/mixins/mescroll-more-item.js";
	import {
		getMessageList,
		getMessageList2
	} from '@/api/index'

	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		props: {
			type: Number,
			i: Number,
			index: {
				type: Number,
				default () {
					return 0;
				},
			},
			msgType: String
		},
		components: {
			msgItemComp
		},
		mixins: [MescrollMixin, MescrollMoreItemMixin],
		data() {
			const systemInfo = uni.getSystemInfoSync();
			const statusBarHeight = systemInfo['statusBarHeight'];
			return {
				downOption: {
					auto: false, // 不自动加载 (mixin已处理第一个tab触发downCallback)
				},
				upOption: {
					auto: false, // 不自动加载
					noMoreSize: 2,
					empty: {
						icon: '../../../static/img/noCashData.png',
						tip: '暂无数据', // 提示
						top: '20rpx',
						fixed: true
					},
				},
				dataList: [],
				top: statusBarHeight + uni.upx2px(216),
			};
		},
		methods: {
			readHnd(item) {
				item.redDot = false
				this.$forceUpdate()
			},
			top0() {
				this.mescroll.scrollTo(0);
			},
			allReadHand() {
				this.dataList.forEach(item=> {
					item.redDot = false
				})
				this.$forceUpdate()
			},
			upCallback(page) {
				const query = {
					pageNum: page.num,
					pageSize: page.size,
				}
				if (!this.msgType) {
					delete query.type
				}
				getMessageList2(query, this.msgType).then(res => {
					const _list = res.data
					if (this.mescroll) {
						this.mescroll.endBySize(_list.records.length, _list.total);
					}
					//设置列表数据
					if (page.num == 1) this.dataList = []; //如果是第一页需手动置空列表

					//方法一(推荐): 后台接口有返回列表的总数据量 totalSize
					this.dataList = this.dataList.concat(_list.records); //追加新数据
					this.$emit('backListOver', res.data)
				}).catch((err) => {
					console.log('err', err)
				})
			},


		},
		watch: {
			type() {
				if (this.i === this.index) this.mescroll.triggerDownScroll();
			},
		},
	}
</script>
<style lang="scss" scoped>
	.mescroll {
		::v-deep .mescroll-body {
			padding-top: 205rpx !important;
		}
	}
</style>