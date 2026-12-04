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
    <view v-for="item in items" :key="item.key" :class="['heritage-segmented__item', active === item.key && 'is-active']" hover-class="is-pressed" :hover-stay-time="60" @tap="emit('change', item.key)">
      {{ item.label }}
    </view>
  </view>
</template>

<style scoped lang="scss">
.heritage-segmented {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 16rpx;
}

.heritage-segmented__item {
  min-width: 0;
  height: 88rpx;
  padding: 0 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(129, 80, 52, 0.16);
  border-radius: 999rpx;
  background: rgba(255, 248, 236, 0.66);
  color: $heritage-text;
  font-family: $heritage-font-display;
  font-size: 28rpx;
  font-weight: 600;
  box-shadow: 0 6rpx 14rpx rgba(73, 42, 27, 0.04);
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  transition: background 160ms ease, color 160ms ease, border-color 160ms ease, box-shadow 160ms ease, transform 120ms ease, opacity 120ms ease;
  -webkit-tap-highlight-color: transparent;
}

.heritage-segmented__item.is-pressed {
  opacity: 0.88;
  transform: scale(0.98);
}

.heritage-segmented__item.is-active {
  border-color: $heritage-red;
  background: linear-gradient(180deg, $heritage-red-light, $heritage-red-dark);
  color: $heritage-cream;
  font-weight: 800;
  box-shadow: 0 8rpx 18rpx rgba(114, 29, 19, 0.14);
}
</style>
