<script setup lang="ts">
// 胶囊选择标签：用于筛选、话题、排序、分类、规格。高度 72rpx，加上热区后点击范围 ≥ 88rpx。
withDefaults(defineProps<{ active?: boolean }>(), { active: false });
const emit = defineEmits<{ click: [] }>();
</script>

<template>
  <view :class="['heritage-chip', active && 'is-active']" role="button" :aria-pressed="active" hover-class="is-pressed" :hover-stay-time="60" @tap="emit('click')">
    <slot />
  </view>
</template>

<style scoped lang="scss">
.heritage-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 72rpx;
  box-sizing: border-box;
  padding: 0 $heritage-space-2;
  border: 1rpx solid rgba($heritage-line-base, 0.2);
  border-radius: $heritage-radius-pill;
  background: rgba(255, 248, 236, 0.66);
  color: $heritage-text;
  font-family: $heritage-font-display;
  font-size: 26rpx;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
  @include heritage-pressable(0.97, 0.92);
  @include heritage-hit-slop(8rpx, 4rpx);
}

.heritage-chip.is-active {
  border-color: $heritage-red;
  background: linear-gradient(180deg, $heritage-red-light, $heritage-red-dark);
  color: $heritage-cream;
  font-weight: 800;
}
</style>
