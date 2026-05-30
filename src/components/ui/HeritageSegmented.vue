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
    <view v-for="item in items" :key="item.key" :class="['heritage-segmented__item', active === item.key && 'is-active']" @tap="emit('change', item.key)">
      {{ item.label }}
    </view>
  </view>
</template>

<style scoped lang="scss">
.heritage-segmented {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 14rpx;
}

.heritage-segmented__item {
  height: 66rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(129, 80, 52, 0.16);
  border-radius: 999rpx;
  background: rgba(255, 248, 236, 0.66);
  color: #4a231a;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 28rpx;
  font-weight: 600;
  box-shadow: 0 6rpx 14rpx rgba(73, 42, 27, 0.04);
}

.heritage-segmented__item.is-active {
  border-color: #bd3325;
  background: #c83228;
  color: #fff8ef;
  box-shadow: 0 8rpx 18rpx rgba(114, 29, 19, 0.14);
}
</style>
