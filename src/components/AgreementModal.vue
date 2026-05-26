<script setup lang="ts">
import { computed } from "vue";
import { useAppStore } from "@/stores/app";

const appStore = useAppStore();
const agreement = computed(() => appStore.agreement);
</script>

<template>
  <view v-if="appStore.agreementVisible && agreement" class="modal-mask">
    <view class="agreement-panel">
      <view class="modal-line" />
      <view class="modal-title">用户须知</view>
      <scroll-view scroll-y class="agreement-content">
        <text class="agreement-summary">{{ agreement.summary }}</text>
        <text class="agreement-body">{{ agreement.content }}</text>
        <text class="agreement-version">当前版本：{{ agreement.version }}</text>
      </scroll-view>
      <view class="modal-actions">
        <button class="btn secondary" @tap="appStore.rejectAgreement">不同意</button>
        <button class="btn primary" @tap="appStore.acceptAgreement">同意并进入</button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.modal-mask {
  position: fixed;
  inset: 0;
  z-index: 99;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  background: rgba(43, 42, 39, 0.42);
}

.agreement-panel {
  width: 100%;
  overflow: hidden;
  border-radius: 32rpx;
  background: #fff;
  box-shadow: 0 16rpx 48rpx rgba(43, 42, 39, 0.16);
}

.modal-line {
  height: 6rpx;
  background: #c49a5c;
}

.modal-title {
  padding: 32rpx 32rpx 12rpx;
  color: #2b2a27;
  font-size: 36rpx;
  font-weight: 600;
}

.agreement-content {
  max-height: 520rpx;
  padding: 0 32rpx;
  box-sizing: border-box;
}

.agreement-summary,
.agreement-body,
.agreement-version {
  display: block;
  color: #6e695f;
  font-size: 28rpx;
  line-height: 1.65;
}

.agreement-body {
  margin-top: 20rpx;
}

.agreement-version {
  margin: 24rpx 0;
  color: #9a948a;
}

.modal-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
  padding: 24rpx 32rpx 32rpx;
}
</style>
