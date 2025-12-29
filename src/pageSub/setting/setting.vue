<template>
  <view class="page">
    <u-navbar title="系统设置" :fixed="true" bgColor="#FFA234" leftIconColor="#fff" :titleStyle="{ color: '#fff','font-size' :'36rpx','font-family':'PingFangSC',}"
      :autoBack="true" leftIconSize="36rpx"></u-navbar>
    <u-status-bar></u-status-bar>
    <view style="height: 44px;"></view>
    <u-cell-group :border="false">
      <u-cell :titleStyle="{ fontSize: '26rpx', color: '#464347' }" title="当前版本" value="V1.0.1" isLink></u-cell>
      <u-cell :titleStyle="{ fontSize: '26rpx', color: '#464347' }" title="用户协议" isLink
        @click="handleXieyiClick"></u-cell>
      <u-cell :titleStyle="{ fontSize: '26rpx', color: '#464347' }" title="隐私政策" isLink
        @click="handleYinsiClick"></u-cell>
    </u-cell-group>
    <u-button style="margin-top: 20rpx;" type="warning" text="退出登录" @click="handleLogoutClick"></u-button>
  </view>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  data() {
    return {};
  },
  methods: {
    ...mapActions(['Logout']),
    handleLogoutClick() {
      this.Logout().then(() => {});
    },
    handleXieyiClick() {
      uni.navigateTo({ url: '/pageSub/protocol/protocol?type=user' })
    },
    handleYinsiClick() {
      uni.navigateTo({ url: '/pageSub/protocol/protocol?type=privacy' })
    }
  }
}
</script>

<style lang="scss" scoped>
.page {
  padding: 32rpx;
}
</style>