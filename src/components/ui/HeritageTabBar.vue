<script setup lang="ts">
import { mainTabs, openPage, type MainTabKey } from "@/utils/navigation";

defineProps<{
  active: MainTabKey;
}>();
</script>

<template>
  <view class="heritage-tabbar">
    <button
      v-for="tab in mainTabs"
      :key="tab.key"
      :class="['heritage-tabbar__item', active === tab.key && 'is-active']"
      role="button"
      tabindex="0"
      :aria-current="active === tab.key ? 'page' : undefined"
      hover-class="is-pressed"
      :hover-stay-time="60"
      @tap="openPage(tab.url)"
      @keydown.enter.space.prevent="openPage(tab.url)"
    >
      <image :src="`/static/icons/tabbar/${tab.key}${active === tab.key ? '-active' : ''}.png`" mode="aspectFit" class="heritage-tabbar__icon" />
      <text class="heritage-tabbar__label">{{ tab.label }}</text>
    </button>
  </view>
</template>

<style scoped lang="scss">
.heritage-tabbar {
  position: fixed;
  left: $heritage-space-2;
  right: $heritage-space-2;
  bottom: calc(16rpx + env(safe-area-inset-bottom));
  z-index: 40;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  height: 112rpx;
  border: 1rpx solid $heritage-border;
  border-radius: $heritage-radius-card;
  background: $heritage-surface;
  box-shadow: $heritage-shadow-rest;
}

.heritage-tabbar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: $heritage-radius-control;
  background: transparent;
  color: $heritage-text-muted;
  line-height: 1;
}

.heritage-tabbar__item::after { border: 0; }

.heritage-tabbar__item.is-active {
  color: $heritage-action;
  font-weight: 700;
}

.heritage-tabbar__item.is-pressed { background: $heritage-paper; }

.heritage-tabbar__icon {
  width: 56rpx;
  height: 40rpx;
}

.heritage-tabbar__label {
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  line-height: 1.2;
}

/* #ifdef H5 */
.heritage-tabbar__item:focus-visible {
  outline: 2px solid $heritage-action;
  outline-offset: -2px;
}
/* #endif */
</style>
