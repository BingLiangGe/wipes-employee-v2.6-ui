<template>
	<view class="page">
		<u-navbar autoBack title="信息通知" :fixed="true" bgColor="#ffffff"
			:titleStyle="{ color: '#222222','font-size' :'32rpx'}" leftIconSize="20px"></u-navbar>
		<view style="height: 44px;"></view>
		<view class="title-wrap" :style="{'top': statusBarHeight + 44 + 'px'}">
			<view class="tabs">
				<u-tabs :list="msgTitleList" :tabIndex="tabIndex" @change="handleTitleChange" lineHeight="4rpx"
					lineWidth="100rpx" lineColor="#FFA234"
					:itemStyle="{ width: '150rpx', height: '80rpx', padding: 0, fontSize: '28rpx' }"
					:inactiveStyle="{color: '#333'}" :activeStyle="{color: '#FFA234'}"></u-tabs>
			</view>
			<view class="readAll" @click="readHnd">
				一键已读
			</view>
		</view>
		<view class="cotent" v-if="token" :style="{ 'paddingTop' : isios ? '30rpx' : '0rpx' }">
			<msgScrollItemComp v-for="(item, index) in msgTitleList" :key="index" :i="index" :index="tabIndex"
				:msgType="msgType" ref="mescrollItem" @backListOver="knownNumData">
			</msgScrollItemComp>
		</view>
		<view v-else class="noLogin">
			<image src="../../static/img/noCashData.png" mode="widthFix" />
			<text>请 先 登 录</text>
		</view>
		<u-modal :show="readshow" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="submit" @cancel="readshow = false">
			<view class="pop-content">
				<image src="../../static/employee/Group150612.png" mode="widthFix"></image>
				<view class="content-txt" style="font-size: 28rpx;">是否一键已读当前类型消息</view>
			</view>
		</u-modal>
		<!-- <MyTabBar v-if="loginRole != 'staff'" /> -->
	</view>
</template>

<script>
	import msgScrollItemComp from './components/msg-scroll-item.vue'
	import MescrollMoreMixin from "@/components/mescroll-uni/mixins/mescroll-more.js"
	import MyTabBar from "@/components/my-tabbar.vue"
	import {
		MESSAGE_TYPE
	} from '@/api/index'
	import {
		mapGetters
	} from 'vuex'
	
	import {
		readAllOrType
	} from '@/api/index'
	
	import {
		getMessageList2
	} from '@/api/index'

	export default {
		components: {
			msgScrollItemComp,
			MyTabBar
		},
		mixins: [MescrollMoreMixin],
		data() {
			return {
				loginRole: '',
				readshow: false,
				msgTitleList: [{
						name: "全部",
						msgType: MESSAGE_TYPE.ALL,
						badge: {
							isDot: false
						}
					}, {
						name: "补货提醒",
						msgType: 0,
						badge: {
							isDot: false
						}
					}, {
						name: '售卖提醒',
						msgType: 1,
						badge: {
							isDot: false
						}
					},
					// {
					// 	name: '定价提醒',
					// 	msgType: 2
					// }
					// , {
					// 	name: '仓库预警',
					// 	msgType: 3
					// },
					{
						name: '设备异常',
						msgType: 4,
						badge: {
							isDot: false
						}
					},
					// {
					// 	name: '无货提醒',
					// 	msgType: 5
					// },
					// {
					// 	name: '缺货提醒',
					// 	msgType: 6
					// },
					{
						name: '低电提醒',
						msgType: 7,
						badge: {
							isDot: false
						}
					}
				],
				tabIndex: 0,
				msgType: MESSAGE_TYPE.ALL,
				statusBarHeight: 0,
			};
		},
		computed: {
			...mapGetters(['token']),
			isios() {
				return uni.$u.os() == 'ios'
			}
		},
		onShow() {
			if (!this.token) {
			} else {
				// 一键已读，清除图标
				// this.$http.put(
				// 	`/gateway/notice/read`
				// ).then(res => {
				// 	if (res.success) {
				// 		uni.removeTabBarBadge({
				// 			index: 2,
				// 		})
				// 	}
				// })
			}
			this.loginRole = uni.getStorageSync('loginRole')
			if (this.loginRole != 'staff') {
				// uni.hideTabBar()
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
		methods: {
			//转发分享的回调
			onShareAppMessage(e) {
				console.log(e, '转发了');
			},
			handleTitleChange(event) {
				this.tabIndex = event.index;
				this.$refs.mescrollItem[this.tabIndex].top0()
				if (event.index == 1) {
					this.msgType = '0,5,6,8';
				} else {
					this.msgType = this.msgTitleList[this.tabIndex].msgType;
				}

				// this.getMescroll(this.tabIndex).resetUpScroll()
			},
			knownNumData(numData) {
				const { exceptionRedDot, lowPowerRedDot, stockOutRedDot } = numData
				if (exceptionRedDot || lowPowerRedDot || stockOutRedDot) {
					this.msgTitleList[0].badge.isDot = true
				} else {
					this.msgTitleList[0].badge.isDot = false
				}
				if (stockOutRedDot) {
					this.msgTitleList[1].badge.isDot = true
				} else {
					this.msgTitleList[1].badge.isDot = false
				}
				if (exceptionRedDot) {
					this.msgTitleList[3].badge.isDot = true
				} else {
					this.msgTitleList[3].badge.isDot = false
				}
				if (lowPowerRedDot) {
					this.msgTitleList[4].badge.isDot = true
				} else {
					this.msgTitleList[4].badge.isDot = false
				}
			},
			readHnd() {
				this.readshow = true
			},
			submit() {
				readAllOrType(this.msgType).then(res => {
					getMessageList2({ pageNum: 1, pageSize: 10 }, this.msgType).then(res1 => {
						this.knownNumData(res1.data)
					})
					this.$refs.mescrollItem[this.tabIndex].allReadHand()
					this.readshow = false
					uni.showToast({
						title: '操作成功',
						icon: "success",
						mask: true,
						duration: 1500
					});
				})
			},
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		background: #fafafa;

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
			padding: 20rpx 0rpx 0;
		}

		.readAll {
			display: flex;
			justify-content: flex-end;
			padding: 0 34rpx 0;
			font-size: 24rpx;
			color: #0d99ff;
		}
	}
</style>