<script setup lang="ts">
import { mainTabs, openPage, type MainTabKey } from "@/utils/navigation";

defineProps<{
  active: MainTabKey;
}>();
</script>

<template>
  <view class="heritage-tabbar">
    <view v-for="tab in mainTabs" :key="tab.key" :class="['heritage-tabbar__item', active === tab.key && 'is-active']" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage(tab.url)">
      <view class="heritage-tabbar__icon-wrap">
        <image :src="active === tab.key ? tab.activeIconImage : tab.iconImage" mode="aspectFit" class="heritage-tabbar__icon" />
      </view>
      <text class="heritage-tabbar__label">{{ tab.label }}</text>
    </view>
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
  grid-template-columns: repeat(5, 1fr);
  height: 112rpx;
  border: 1rpx solid rgba(132, 83, 54, 0.16);
  border-radius: 56rpx;
  background: rgba(255, 248, 239, 0.95);
  box-shadow: $heritage-shadow-raised;
  overflow: visible;
  /* #ifdef H5 */
  backdrop-filter: blur(16px);
  /* #endif */
}

.heritage-tabbar__item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 5rpx;
  min-width: 0;
  padding-top: 14rpx;
  color: #5b4535;
  user-select: none;
  transition: color 180ms ease, opacity 120ms ease;
}

.heritage-tabbar__item.is-pressed {
  opacity: 0.7;
}

.heritage-tabbar__item::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 1rpx;
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  background: rgba(189, 51, 37, 0);
  opacity: 0;
  transform: translateX(-50%) translateY(0);
  transition: opacity 180ms ease, background 180ms ease, box-shadow 180ms ease, transform 180ms ease;
}

.heritage-tabbar__item.is-active {
  color: $heritage-red;
}

.heritage-tabbar__item.is-active::before {
  background: linear-gradient(180deg, #cf3c2f 0%, #9f2119 100%);
  box-shadow: 0 8rpx 18rpx rgba(114, 29, 19, 0.28), inset 0 0 0 4rpx rgba(255, 248, 239, 0.24);
  opacity: 1;
  transform: translateX(-50%) translateY(-18rpx);
}

.heritage-tabbar__icon-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 50rpx;
  transition: transform 180ms ease;
}

.heritage-tabbar__icon {
  position: relative;
  z-index: 1;
  /* #ifdef H5 */
  mix-blend-mode: multiply;
  /* #endif */
  width: 50rpx;
  height: 40rpx;
}

.heritage-tabbar__item.is-active .heritage-tabbar__icon {
  mix-blend-mode: normal;
}

.heritage-tabbar__item.is-active .heritage-tabbar__icon-wrap {
  transform: translateY(-16rpx);
}

.heritage-tabbar__label {
  position: relative;
  z-index: 1;
  color: inherit;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  line-height: 1.15;
  transition: transform 180ms ease, color 180ms ease;
}

.heritage-tabbar__item.is-active .heritage-tabbar__label {
  font-weight: 800;
  transform: translateY(-6rpx);
}
</style>
