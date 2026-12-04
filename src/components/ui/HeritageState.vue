<script setup lang="ts">
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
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
      <HeritageIcon :name="type === 'error' ? 'alert-red' : type === 'loading' ? 'doc' : 'image'" :size="40" />
    </view>
    <text class="heritage-state__title">{{ title }}</text>
    <text v-if="description" class="heritage-state__desc">{{ description }}</text>
    <HeritageButton v-if="actionText" class="heritage-state__action" size="md" @click="emit('action')">{{ actionText }}</HeritageButton>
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
  border-radius: $heritage-radius-card;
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
  border: 1rpx solid rgba($heritage-red, 0.18);
  border-radius: 50%;
  background: rgba($heritage-red, 0.08);
  color: $heritage-red;
  font-size: 30rpx;
  font-weight: 800;
}

.heritage-state.is-loading .heritage-state__mark {
  color: $heritage-gold;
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
  color: $heritage-text-soft;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  line-height: 1.5;
}

.heritage-state__action {
  margin-top: $heritage-space-2;
}
</style>
