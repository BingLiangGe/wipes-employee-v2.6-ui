<template>
	<view class="steps-item steps-item--column" ref="steps-item">
		<view class="steps-item__line steps-item__line--column" v-if="index + 1 < childLength"
			:style="{width:'1px',height:lineStyle.height,backgroundColor:'#E5E5E5'}"></view>
		<view class="steps-item__wrapper"
			:class="[`steps-item__wrapper--column`, parentData.dot && `steps-item__wrapper--column--dot`]">
			<slot name="icon">
				<view class="steps-item__wrapper__dot" v-if="parentData.dot" :style="{
						'backgroundColor': statusColor
					}">
				</view>
				<view class="steps-item__wrapper__icon" v-else-if="parentData.activeIcon || parentData.inactiveIcon">
					<u-icon :name="index <= current ? parentData.activeIcon : parentData.inactiveIcon" :size="iconSize"
						:color="index <= current ? parentData.activeColor : parentData.inactiveColor">
					</u-icon>
				</view>
				<view v-else :style="{
						backgroundColor: statusClass === 'process' ? parentData.activeColor : 'transparent',
						borderColor: statusColor
					}" class="steps-item__wrapper__circle">
					<text v-if="statusClass === 'process' || statusClass === 'wait'"
						class="steps-item__wrapper__circle__text" :style="{
							color: index == current ? parentData.activeColor : parentData.inactiveColor
						}">{{ index + 1}}</text>
					<u-icon v-else :color="statusClass === 'error' ? 'error' : parentData.activeColor" size="12"
						:name="statusClass === 'error' ? 'close' : 'checkmark'"></u-icon>
				</view>
			</slot>
		</view>
		<view class="steps-item__content" :class="[`steps-item__content--column`]" :style="[contentStyle]">
			<!-- <u--text :text="title" :type="current == index ? 'main' : 'content'" lineHeight="20px"
				:size="current == index ? 14 : 13"></u--text> -->
			<slot name="title">
				<u--text :text="title" :type="current == index ? 'main' : 'content'" lineHeight="20px"
					:size="current == index ? 14 : 13"></u--text>
			</slot>
			<slot name="desc">
				<u--text :text="desc" type="tips" size="12"></u--text>
			</slot>
		</view>
	</view>
</template>

<script>
	import props from './props.js';
	// #ifdef APP-NVUE
	const dom = uni.requireNativePlugin('dom')
	// #endif
	export default {
		name: 'steps-item',
		mixins: [uni.$u.mpMixin, uni.$u.mixin, props],
		data() {
			return {
				childLength: 5,
				showLine: false,
				size: {
					height: 0,
					width: 0
				},
				parentData: {
					direction: 'column',
					current: 0,
					activeColor: '#0075ff',
					inactiveColor: '#999999',
					activeIcon: '',
					inactiveIcon: '',
					dot: true
				}
			}
		},
		watch: {
			'parentData'(newValue, oldValue) {}
		},
		created() {
			this.init()
		},
		computed: {
			lineStyle() {
				const style = {}
				style.height = this.size.height + 30  + 'px'
				style.width = this.size.width + 'px'
				style.top = this.size.height / 2 + 'px'
				return style
			},
			statusClass() {
				const {
					index,
					error,
					current
				} = this
				if (current == index) {
					return error === true ? 'error' : 'process'
				} else if (error) {
					return 'error'
				} else if (current > index) {
					return 'finish'
				} else {
					return 'wait'
				}
			},
			statusColor() {
				let color = ''
				switch (this.statusClass) {
					case 'finish':
						color = this.parentData.activeColor
						break
					case 'error':
						color = '#ff6a00'
						break
					case 'process':
						color = this.parentData.dot ? this.parentData.activeColor : 'transparent'
						break
					default:
						color = this.parentData.inactiveColor
						break
				}
				return color
			},
			contentStyle() {
				const style = {}
				if (this.parentData.direction === 'column') {
					style.marginLeft = this.parentData.dot ? '2px' : '6px'
					style.marginTop = this.parentData.dot ? '0px' : '6px'
				} else {
					style.marginTop = this.parentData.dot ? '2px' : '6px'
					style.marginLeft = this.parentData.dot ? '2px' : '6px'
				}

				return style
			}
		},
		mounted() {
			this.parent && this.parent.updateFromChild()
			uni.$u.sleep().then(() => {
				this.getStepsItemRect()
			})
		},
		methods: {
			init() {
				// 初始化数据
				this.updateParentData()
			},
			updateParentData() {
				// 此方法在mixin中
				this.getParentData('steps')
			},
			// 父组件数据发生变化
			updateFromParent() {
				this.init()
			},
			// 获取组件的尺寸，用于设置横线的位置
			getStepsItemRect() {
				// #ifndef APP-NVUE
				this.$uGetRect('.steps-item').then(size => {
					this.size = size
					this.size.height = this.size.height * 1 +40
				})
				// #endif

				// #ifdef APP-NVUE
				dom.getComponentRect(this.$refs['steps-item'], res => {
					const {
						size
					} = res
					this.size = size
					this.size.height = this.size.height * 1 + 40
				})
				// #endif
			}
		}
	}
</script>

<style lang="scss" scoped>
	.steps-item--column {
		position: relative;
		flex-direction: row;
		justify-content: flex-start;
		margin-bottom: 10px;
	}

	.steps-item {
		flex: 1;
		display: flex;
		flex-direction: row;
	}

	.steps-item__wrapper__dot {
		width: 10px;
		height: 10px;
		border-radius: 100%;
		background-color: #606266;
	}

	.steps-item__line {
		position: absolute;
		background: #909193;
	}

	.steps-item__line--column {
		width: 1px;
		left: 10px;
		top: 10px;
	}

	.steps-item__wrapper--column {
		width: 20px;
		height: 32px;
	}

	.steps-item__wrapper {
		display: flex;
		flex-direction: row;
		justify-content: center;
		// align-items: center;
		position: relative;
		// background-color: #0075ff;
	}

	.steps-item__wrapper__circle {
		width: 20px;
		height: 20px;
		box-sizing: border-box;
		flex-shrink: 0;
		border-radius: 100px;
		border-width: 1px;
		border-color: #909193;
		border-style: solid;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		transition: background-color 0.3s;
	}

	.steps-item__wrapper__circle {
		width: 60rpx !important;
		height: 60rpx !important;
	}

	.u-icon--right {
		flex-direction: row;
		align-items: center;
	}

	.u-icon {
		display: flex;
		align-items: center;
	}

	.u-icon__icon--error {
		color: #f56c6c;
	}

	.u-icon__icon {
		font-family: uicon-iconfont;
		position: relative;
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.u-icon__icon {
		font-size: 32rpx !important;
	}

	.steps-item__content--column {
		flex-direction: column;
		margin-left: 6px;
		padding: 4px 0 10px 0 !important;
	}

	.steps-item__content {
		display: flex;
		flex-direction: column;
		flex: 1;
	}
</style>