<script setup lang="ts">
export interface SegmentItem {
  key: string;
  label: string;
}

defineProps<{
  items: SegmentItem[];
  active: string;
}>();

const emit = defineEmits<{
  change: [key: string];
}>();
</script>

<template>
  <view class="heritage-segmented">
    <button
      v-for="item in items"
      :key="item.key"
      :class="['heritage-segmented__item', active === item.key && 'is-active']"
      role="button"
      tabindex="0"
      :aria-pressed="active === item.key"
      hover-class="is-pressed"
      :hover-stay-time="60"
      @tap="emit('change', item.key)"
      @keydown.enter.space.prevent="emit('change', item.key)"
    >{{ item.label }}</button>
  </view>
</template>

<style scoped lang="scss">
.heritage-segmented {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 4rpx;
  padding: 6rpx;
  border: 1rpx solid $heritage-border;
  border-radius: 20rpx;
  background: $heritage-paper;
}

.heritage-segmented__item {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: $heritage-tap-min;
  margin: 0;
  padding: 8rpx;
  border: 0;
  border-radius: $heritage-radius-control;
  background: transparent;
  color: $heritage-text-muted;
  font-family: $heritage-font-ui;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 1.25;
}

.heritage-segmented__item::after { border: 0; }

.heritage-segmented__item.is-pressed { opacity: 0.76; }

.heritage-segmented__item.is-active {
  background: $heritage-surface;
  color: $heritage-action;
  box-shadow: 0 2rpx 8rpx rgba(43, 42, 39, 0.1);
}

/* #ifdef H5 */
.heritage-segmented__item:focus-visible {
  outline: 2px solid $heritage-action;
  outline-offset: -2px;
}
/* #endif */
</style>
