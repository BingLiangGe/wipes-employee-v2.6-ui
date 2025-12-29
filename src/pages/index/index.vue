<template>
	<view class="page">
		<u-navbar title="信息通知" :fixed="true" bgColor="#ffffff" :leftIconSize="0"
			:titleStyle="{ color: '#222222','font-size' :'36rpx','font-family':'PingFangSC',}"></u-navbar>
		<view style="height: 44px;"></view>
		<view class="title-wrap" :style="{'top': statusBarHeight +44 + 'px'}">
			<view class="tabs">
				<u-tabs :list="msgTitleList" :current="current" @change="handleTitleChange" lineHeight="4rpx"
					lineWidth="64rpx" lineColor="#FFA234"
					:itemStyle="{ width: '250rpx', height: '80rpx', padding: 0, fontSize: '28rpx' }"
					:inactiveStyle="{color: '#333'}" :activeStyle="{color: '#FFA234'}"></u-tabs>
			</view>
		</view>
		<view class="cotent" v-if="token">
			<mescroll-body height="auto" @up="upCallback" @init="mescrollInit" @down="downCallback" :down="downOption"
				:up="upOption">
				<view class="main" v-if="noticeList.length">
					<view class="item" v-for="item in noticeList" :key="item.noticeId">
						<msgItemComp :msgItem="item"></msgItemComp>
					</view>
				</view>
				<view v-else class="noLogin" style="margin-top: 20vh;">
					<image src="../../static/img/noCashData.png" mode="widthFix" />
					<text>暂 无 数 据</text>
				</view>
			</mescroll-body>
		</view>
		<view v-else class="noLogin">
			<image src="../../static/img/noCashData.png" mode="widthFix" />
			<text>请 先 登 录</text>
		</view>
		<MyTabBar v-if="loginRole != 'staff'" :tIndex="3" />
	</view>
</template>

<script>
	import MescrollMixin from '@/components/mescroll-uni/mescroll-mixins.js';
	import MyTabBar from "@/components/my-tabbar.vue"
	import msgItemComp from './components/msg-item.vue';
	import {
		SHARE_APP_PARAMS
	} from "@/common/util/constants"
	import {
		MESSAGE_TYPE,
		getMessageList
	} from '@/api/index'
	import {
		mapGetters
	} from 'vuex'
	import newsMixin from '@/common/mixin/Mixin-staff-news.js'

	export default {
		components: {
			msgItemComp,
			MyTabBar
		},
		mixins: [MescrollMixin, newsMixin],
		onShow() {
			if (!this.token) {
				// uni.reLaunch({
				// 	url: '/commonSub/login/login'
				// })
			} else {
				this.Mixin_staff_news()
			}
			this.loginRole = uni.getStorageSync('loginRole')
			if (this.loginRole != 'staff') {
				uni.hideTabBar()
			}

		},
		mounted() {
			//必须放在mounted钩子函数最前面，不能放在调用其它方法后面，否则无效
			let that = this
			//获取手机系统信息
			const info = uni.getSystemInfoSync()
			//设置状态栏高度
			that.statusBarHeight = info.statusBarHeight
		},
		data() {
			return {
				loginRole: '',
				noticeList: [],
				msgTitleList: [{
					name: "全部",
					msgType: MESSAGE_TYPE.ALL
				}, {
					name: "货柜提醒",
					msgType: MESSAGE_TYPE.HUOGUI
				}, {
					name: '系统消息',
					msgType: MESSAGE_TYPE.SYSTEM
				}],
				current: 0,
				msgType: MESSAGE_TYPE.ALL,
				statusBarHeight: 0,
			};
		},
		computed: {
			...mapGetters(['token'])
		},
		methods: {
			//转发分享的回调
			onShareAppMessage(e) {
				return SHARE_APP_PARAMS
			},
			handleTitleChange(event) {
				this.current = event.index;
				this.msgType = this.msgTitleList[this.current].msgType;
				if (this.mescroll) {
					this.mescroll.resetUpScroll()
					this.mescroll.scrollTo(0,0)
				}
			},
			upCallback(page) {
				let pageNum = page.num; // 页码, 默认从1开始
				let pageSize = page.size; // 页长, 默认每页10条
				const query = {
					pageNum: pageNum,
					pageSize: pageSize,
				}
				if (!this.msgType) {
					delete query.type
				}
				getMessageList(query, this.msgType).then(res => {
					this.total = res.total
					if (page.num == 1) this.noticeList = []; //如果是第一页需手动置空列表
					this.noticeList = this.noticeList.concat(res.data); //追加新数据
					//方法一(推荐): 后台接口有返回列表的总数据量 totalSize
					if (this.mescroll) {
						this.mescroll.endBySize(pageSize, res.total);
					}
				}).catch((err) => {
					console.log('err', err)
				})
			},
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		background: #fafafa;

		::v-deep .mescroll-body {
			padding-top: 205rpx !important;
		}

		.noLogin {
			display: flex;
			flex-direction: column;
			justify-content: center;
			align-items: center;
			margin-top: 30vh;

			image {
				width: 400rpx;
			}

			text {
				color: #999;
				font-size: 28rpx;
			}
		}
	}

	.title-wrap {
		position: fixed;
		z-index: 1000;
		width: 100%;
		background: #fafafa;
		font-family: PingFangSC;

		.tabs {
			padding: 20rpx 0rpx;
		}
	}
</style>