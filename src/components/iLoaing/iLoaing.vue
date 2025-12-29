<template>
	<view ref="loadRef" v-if="show" class="iLoading">
		<view class="overlay"></view>
		<view class="loading">
			<view class="loader"></view>
			<view class="txt">
				{{ text || setTilte || '加载中' }}
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: "iLoaing",
		props: ['text'],
		data() {
			return {
				show: false,
				setTilte: '',
			};
		},
		methods: {
			iShow(obj) {
				if (obj) {
					this.setTilte = obj.title
				}
				this.show = true
			},
			iHide() {
				this.show = false
			},
		},
	}
</script>

<style lang="scss" scoped>
	.iLoading {
		display: flex;
		justify-content: center;
		align-items: center;
		position: fixed;
		inset: 0;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 10000;
		height: 100vh;
		width: 100vw;
		overflow: hidden;

		.overlay {}

		.loading {
			// background-color: #fff;
			padding: 40rpx;
			border-radius: 10rpx;
			text-align: center;
			display: flex;
			justify-content: center;
			align-items: center;
			flex-direction: column;

			// image {
			// 	width: 120rpx;
			// 	height: 120rpx;
			// 	margin-bottom: 20rpx;
			// }

			.txt {
				font-size: 28rpx;
				color: #ddd;
			}
		}

		/* HTML: <div class="loader"></div> */
		.loader {
			width: 50px;
			aspect-ratio: 1;
			display: grid;
			margin-bottom: 30rpx;
		}

		.loader::before,
		.loader::after {
			content: "";
			grid-area: 1/1;
			--c: no-repeat radial-gradient(farthest-side, #FF6A00 92%, #0000);
			background:
				var(--c) 50% 0,
				var(--c) 50% 100%,
				var(--c) 100% 50%,
				var(--c) 0 50%;
			background-size: 12px 12px;
			animation: l12 1s infinite;
		}
		.loader::before {
			--c: no-repeat radial-gradient(farthest-side, #009db1 92%, #0000);
			margin: 4px;
			filter: hue-rotate(45deg);
			background-size: 8px 8px;
			animation-timing-function: linear
		}

		@keyframes l12 {
			100% {
				transform: rotate(.5turn)
			}
		}
	}
</style>