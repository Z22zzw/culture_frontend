<script setup lang="ts">
import HeritageIcon from "@/components/ui/HeritageIcon.vue";

// 列表行：图标 + 标题（+说明）+ 右侧值 + 箭头。整行可点，高度不低于 112rpx。
withDefaults(
  defineProps<{
    title: string;
    desc?: string;
    value?: string;
    icon?: "order" | "star" | "message" | "edit" | "doc" | "shield" | "logout" | "user" | "calendar" | "cart" | "heart" | "image" | "share";
    badge?: number;
    arrow?: boolean;
  }>(),
  { desc: "", value: "", icon: undefined, badge: 0, arrow: true },
);
const emit = defineEmits<{ click: [] }>();
</script>

<template>
  <view class="heritage-cell" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap="emit('click')">
    <view v-if="icon" class="heritage-cell__icon"><HeritageIcon :name="icon" :size="40" /></view>
    <view class="heritage-cell__copy">
      <text class="heritage-cell__title">{{ title }}</text>
      <text v-if="desc" class="heritage-cell__desc">{{ desc }}</text>
    </view>
    <text v-if="badge > 0" class="heritage-cell__badge">{{ badge > 99 ? "99+" : badge }}</text>
    <text v-if="value" class="heritage-cell__value">{{ value }}</text>
    <HeritageIcon v-if="arrow" name="chevron" :size="32" />
  </view>
</template>

<style scoped lang="scss">
.heritage-cell {
  display: flex;
  align-items: center;
  gap: $heritage-space-2;
  min-height: $heritage-cell-height;
  box-sizing: border-box;
  padding: 0 $heritage-space-2;
  border-bottom: 1rpx solid $heritage-line;
  transition: background-color 120ms ease;
  -webkit-tap-highlight-color: transparent;
}

.heritage-cell:last-child { border-bottom: 0; }
.heritage-cell.is-pressed { background-color: rgba($heritage-red, 0.07); }

.heritage-cell__icon {
  flex: 0 0 auto;
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba($heritage-bronze, 0.28);
  border-radius: 50%;
  background: linear-gradient(180deg, $heritage-paper, $heritage-paper-line);
  box-shadow: 0 4rpx 12rpx rgba(73, 42, 27, 0.1);
}

.heritage-cell__copy { flex: 1; min-width: 0; }

.heritage-cell__title {
  display: block;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 30rpx;
  font-weight: 800;
}

.heritage-cell__desc {
  display: block;
  margin-top: 6rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  line-height: 1.5;
  text-wrap: pretty;
}

.heritage-cell__value {
  flex: 0 0 auto;
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.heritage-cell__badge {
  flex: 0 0 auto;
  min-width: 36rpx;
  height: 36rpx;
  padding: 0 10rpx;
  box-sizing: border-box;
  border-radius: 18rpx;
  background: $heritage-red;
  color: $heritage-cream;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 36rpx;
  text-align: center;
}
</style>
