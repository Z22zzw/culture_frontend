<script setup lang="ts">
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import type { ProductSummary } from "@/types/domain";
import { openPage } from "@/utils/navigation";

withDefaults(
  defineProps<{
    item: ProductSummary;
    compact?: boolean;
    lazyImage?: boolean;
  }>(),
  {
    compact: false,
    lazyImage: true,
  },
);
</script>

<template>
  <view
    :class="['heritage-product-card', compact && 'is-compact']"
    role="link"
    tabindex="0"
    hover-class="is-pressed"
    :hover-stay-time="60"
    @tap="openPage(`/pages/mall/detail?id=${item.id}`)"
    @keydown.enter.prevent="openPage(`/pages/mall/detail?id=${item.id}`)"
  >
    <view class="heritage-product-card__media">
      <image :src="item.coverImage" mode="aspectFill" class="heritage-product-card__image" :lazy-load="lazyImage" />
    </view>
    <view class="heritage-product-card__body">
      <text class="heritage-product-card__name">{{ item.name }}</text>
      <text v-if="item.building?.name" class="heritage-product-card__source">{{ item.building.name }}</text>
      <view class="heritage-product-card__bottom">
        <view class="heritage-product-card__price-wrap">
          <text v-if="item.price > 0" class="heritage-product-card__price">¥{{ item.price }}</text>
          <text v-if="item.purchasableHint" class="heritage-product-card__status">{{ item.purchasableHint }}</text>
        </view>
        <HeritageIcon name="chevron" :size="28" />
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.heritage-product-card {
  overflow: hidden;
  border: 1rpx solid rgba(132, 83, 54, 0.14);
  border-radius: $heritage-radius-card;
  background: $heritage-surface-soft;
  box-shadow: $heritage-shadow-rest;
  @include heritage-pressable(0.985, 0.92);
}

.heritage-product-card.is-compact {
  min-width: 0;
  width: 100%;
}

.heritage-product-card__media {
  position: relative;
  width: 100%;
  height: 224rpx;
  background: $heritage-media-placeholder;
}

.heritage-product-card__image {
  display: block;
  width: 100%;
  height: 100%;
  background: $heritage-media-placeholder;
}

.heritage-product-card__body {
  padding: 16rpx 18rpx 18rpx;
}

.heritage-product-card__name,
.heritage-product-card__source,
.heritage-product-card__price,
.heritage-product-card__status {
  display: block;
}

.heritage-product-card__name {
  min-height: 74rpx;
  color: $heritage-ink;
  font-family: $heritage-font-ui;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 1.32;
  @include heritage-ellipsis(2);
}

.heritage-product-card__source {
  margin-top: 8rpx;
  color: $heritage-text-muted;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  line-height: 1.3;
  @include heritage-ellipsis(1);
}

.heritage-product-card__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 10rpx;
}

.heritage-product-card__price-wrap {
  min-width: 0;
  flex: 1;
}

.heritage-product-card__price {
  color: $heritage-action;
  font-family: $heritage-font-ui;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1.1;
}

.heritage-product-card__status {
  color: $heritage-text-muted;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  line-height: 1.2;
  @include heritage-ellipsis(1);
}

/* #ifdef H5 */
.heritage-product-card:focus-visible {
  outline: 2px solid $heritage-action;
  outline-offset: 2px;
}
/* #endif */
</style>
