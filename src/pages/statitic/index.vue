<template>
	<view class="page">
		<Staff ref="staffRef" v-if="loginRole == 'staff'" />
		<Agent ref="agentRef" v-else />
	</view>
</template>

<script>
	import {
		mapGetters
	} from 'vuex'
	import Staff from './staff.vue'
	import Agent from './agent-index'
	import { SHARE_APP_PARAMS } from "@/common/util/constants"
	export default {
		components: { Staff, Agent },
		data() {
			return {
				staffNums: {},
				staffTransaction: {},
				staffContainer: {},
				hbWeek: '',
				hbMonth: '',
				showLogin: false,
				loginRole: '',
			};
		},
		computed: {
			...mapGetters(['token'])
		},
		onLoad() {
			if (!this.token) {
				this.$nextTick(() => {
					if (this.$refs.staffRef && this.loginRole == 'staff') {
						this.$refs.staffRef.toLogin()
					} else if(this.$refs.agentRef){
						this.$refs.agentRef.toLogin()
					}
				})
			}
			uni.getLocation({
				type: 'gcj02',
				success(res) {
					console.log(res)
				}
			})
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
			if (!this.loginRole) {
				this.loginRole = 'staff'
			}
			if (this.token) {
				if (this.$refs.staffRef && this.loginRole == 'staff') {
					this.$refs.staffRef.loadData()
				} else if(this.$refs.agentRef && (this.loginRole == 'agent' || this.loginRole == 'site')){
					this.$refs.agentRef.loadData()
				}
				
			}
		},
		methods: {
			//转发分享的回调
			onShareAppMessage(e) {
				return SHARE_APP_PARAMS
			},
		}
	}
</script>

<style lang="scss" scoped>
	// .page {
	// 	padding: 0 30rpx 0rpx 30rpx;
	// 	letter-spacing: 2rpx;
	// }

	.num {
		// font-weight: bold;
		color: #222;
	}

	.title-box {
		width: calc(100vw - 60rpx);
		font-family: PingFangSC;
		display: flex;
		justify-content: space-between;
		margin-top: 30rpx;
		margin-bottom: 20rpx;

		.left-box {
			display: flex;
			align-items: center;
			font-size: 32rpx;
			color: #333333;
			// font-weight: bold;

			.img-box {
				width: 46rpx;
				height: 46rpx;
				margin-right: 10rpx;

				image {
					width: 44rpx;
					height: 44rpx;
					vertical-align: middle;
				}
			}
		}

		.right-box {
			font-size: 26rpx;
			font-weight: 400;
			color: #666666;
			display: flex;
			align-items: center;

			.img-box {
				width: 32rpx;
				height: 32rpx;
				margin-top: 2rpx;

				image {
					width: 32rpx;
					height: 32rpx;
					display: block;
				}
			}
		}
	}

	.card-top {
		width: calc(100vw - 180rpx);
		padding: 40rpx 60rpx;
		margin-bottom: 20rpx;
		border-radius: 12rpx;
		background: linear-gradient(184deg, #FFD5B7 0%, #FFFFFF 12.99%);

		.line {
			display: flex;
			align-items: center;
			justify-content: space-between;
			border-bottom: solid #f8f8f8 1px;
			padding: 30rpx 0rpx;

			.left {
				font-family: PingFangSC;
				font-size: 24rpx;
				font-weight: 400;
				color: #999999;
				display: flex;
				flex-direction: column;
				align-items: center;
				width: 50%;

				.top {
					font-size: 36rpx;
					padding-bottom: 20rpx;
				}
			}

			.right {
				font-family: PingFangSC;
				font-size: 24rpx;
				font-weight: 400;
				color: #999999;
				display: flex;
				flex-direction: column;
				align-items: center;
				width: 50%;

				.top {
					font-size: 36rpx;
					padding-bottom: 20rpx;
				}

				.bottom {
					display: flex;
					position: relative;

					.icon {
						position: absolute;
						top: 0;
						right: -46rpx;
					}

					.img-box {
						width: 40rpx;
						height: 30rpx;
						margin-top: 2rpx;

						image {
							width: 30rpx;
							height: 30rpx;
							display: block;
						}
					}
				}

			}
		}

	}

	.card-second {
		background: linear-gradient(184deg, #C7E1FF 0%, #FFFFFF 12.99%);
		padding: 36rpx 0rpx;
		width: calc(100vw - 60rpx);
		border-radius: 12rpx;
		display: flex;
		justify-content: space-around;
		align-items: center;

		.left {
			width: 290rpx;

		}

		.right {
			width: calc(100% - 280rpx);
			padding: 0 60rpx 0 0;

			.line {
				display: flex;
				align-items: center;
				justify-content: space-between;
				border-bottom: solid #f8f8f8 1px;
				padding: 30rpx 30rpx;
			}
		}

		.item {
			font-family: PingFangSC;
			font-size: 24rpx;
			font-weight: 400;
			color: #333;
			display: flex;
			flex-direction: column;
			align-items: center;
			width: 230rpx;

			.top {
				font-family: PingFangSC;
				font-size: 36rpx;
				margin-bottom: 20rpx;
			}

			.bottom {
				display: flex;

				.img {
					width: 26rpx;
					height: 26rpx;
					display: block;
					margin: 6rpx 10rpx 0 0;
				}
			}
		}
	}

	.card-serd {
		background: #FFFFFF;
		padding: 36rpx 0rpx;
		width: calc(100vw - 60rpx);
		border-radius: 12rpx;
		display: flex;
		flex-direction: column;

		.line {
			display: flex;
			justify-content: space-around;
		}

		.serd-item {
			font-family: PingFangSC;
			font-size: 24rpx;
			font-weight: 400;
			color: #999999;
			display: flex;
			flex-direction: column;
			align-items: center;
			width: 230rpx;

			.top {
				font-family: PingFangSC;
				font-size: 36rpx;
				margin-bottom: 20rpx;
			}
		}
	}
</style>