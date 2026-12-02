<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: "loading" | "empty" | "error";
    title: string;
    description?: string;
    actionText?: string;
  }>(),
  {
    type: "empty",
    description: "",
    actionText: "",
  },
);

const emit = defineEmits<{
  action: [];
}>();
</script>

<template>
  <view :class="['heritage-state', `is-${type}`]">
    <view class="heritage-state__mark">
      <text v-if="type === 'loading'">云</text>
      <text v-else-if="type === 'error'">!</text>
      <text v-else>空</text>
    </view>
    <text class="heritage-state__title">{{ title }}</text>
    <text v-if="description" class="heritage-state__desc">{{ description }}</text>
    <button v-if="actionText" class="heritage-state__action" hover-class="is-pressed" :hover-stay-time="60" @tap="emit('action')">{{ actionText }}</button>
  </view>
</template>

<style scoped lang="scss">
.heritage-state {
  min-height: 280rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 42rpx 30rpx;
  border: 1rpx solid rgba(126, 79, 52, 0.16);
  border-radius: 10rpx;
  background: rgba(255, 250, 242, 0.86);
  box-shadow: 0 8rpx 18rpx rgba(73, 42, 27, 0.08);
  text-align: center;
}

.heritage-state__mark {
  width: 86rpx;
  height: 86rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(189, 51, 37, 0.18);
  border-radius: 50%;
  background: rgba(189, 51, 37, 0.08);
  color: $heritage-red;
  font-size: 30rpx;
  font-weight: 800;
}

.heritage-state.is-loading .heritage-state__mark {
  color: #b9863f;
  background: rgba(185, 134, 63, 0.1);
  animation: heritage-state-pulse 1.6s ease-in-out infinite;
}

@keyframes heritage-state-pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.55;
  }
}

.heritage-state.is-error .heritage-state__mark {
  color: $heritage-cream;
  background: $heritage-red;
}

.heritage-state__title {
  display: block;
  margin-top: 22rpx;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 32rpx;
  font-weight: 800;
}

.heritage-state__desc {
  display: block;
  max-width: 520rpx;
  margin-top: 10rpx;
  color: #6d5c51;
  font-family: $heritage-font-ui;
  font-size: 25rpx;
  line-height: 1.5;
}

.heritage-state__action {
  position: relative;
  min-width: 180rpx;
  height: 58rpx;
  margin-top: 24rpx;
  padding: 0 28rpx;
  border-radius: 999rpx;
  background: $heritage-red;
  color: $heritage-cream;
  font-family: $heritage-font-ui;
  font-size: 25rpx;
  font-weight: 800;
  line-height: 58rpx;
  @include heritage-pressable(0.97, 0.9);
  @include heritage-hit-slop(14rpx, 12rpx);
}
</style>
