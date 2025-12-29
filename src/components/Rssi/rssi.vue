<template>
    <view>
        <view :class="['signal', `signal-${rssi}`]"> <!-- 修改这里的数字1-5切换强度 -->
            <view class="bar"></view>
            <view class="bar"></view>
            <view class="bar"></view>
            <view class="bar"></view>
            <view class="bar"></view>
        </view>
    </view>
</template>

<script>
export default {
    components: {},
    props: {
        rssi: { // 接收RSSI值
            type: Number,
            default: 0,
        },
    },
    data() {
        return {
        };
    },
    created() { },
    mounted() { },
    watch: {},
    computed: {},
    methods: {},
};
</script>
<style lang="scss" scoped>
// SCSS
$bar-count: 5; // 总栅格数
$bg-color: #fff; // 整体背景颜色
$active-color: #4CAF50; // 激活颜色
$inactive-color: #d4d4d4; // 未激活颜色
$animation-duration: 0.3s; // 动画时长
$bar-width: 4px; // 单个栅格宽度
$bar-height-step: 4px; // 高度递增量


// ...其他等级

@keyframes breath {

    0%,
    100% {
        opacity: 1;
    }

    50% {
        opacity: 0.5;
    }
}

.bar {
    // animation: breath 2s infinite;
}

.signal {
    display: flex;
    align-items: flex-end;
    gap: 1px;
    height: calc(#{$bar-height-step} * #{$bar-count} + 0px);
    padding: 1px;
	// background-color: $bg-color;

    .bar {
        width: $bar-width;
        background-color: $inactive-color;
        transition: background-color $animation-duration ease;
		border-radius: 1px;

        // 生成不同高度的柱状
        @for $i from 1 through $bar-count {
            &:nth-child(#{$i}) {
                height: $bar-height-step * $i;
            }
        }
		&:nth-child(1) {
		    height: 6px;
		}
    }

    // 生成不同强度样式
    @for $i from 1 through $bar-count {
        &.signal-#{$i} .bar:nth-child(-n + #{$i}) {
            background-color: $active-color;
        }
    }
}
</style>