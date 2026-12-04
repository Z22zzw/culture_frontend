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
  <view :class="['heritage-product-card', compact && 'is-compact']" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage(`/pages/mall/detail?id=${item.id}`)">
    <view class="heritage-product-card__media">
      <image :src="item.coverImage" mode="aspectFill" class="heritage-product-card__image" :lazy-load="lazyImage" />
      <text :class="['heritage-product-card__badge', item.type === 'virtual' && 'is-virtual']">{{ item.type === 'virtual' ? '数字内容' : '文创周边' }}</text>
    </view>
    <view class="heritage-product-card__body">
      <text class="heritage-product-card__name">{{ item.name }}</text>
      <text class="heritage-product-card__source">{{ item.building?.name || (item.type === 'virtual' ? '数字文创内容' : '文保主题周边') }}</text>
      <view class="heritage-product-card__bottom">
        <view class="heritage-product-card__price-wrap">
          <text class="heritage-product-card__price">{{ item.price > 0 ? `¥${item.price}` : "展示款" }}</text>
          <text v-if="item.purchasableHint" class="heritage-product-card__status">{{ item.purchasableHint }}</text>
        </view>
        <view class="heritage-product-card__action">
          <HeritageIcon name="cart" :size="30" />
        </view>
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

.heritage-product-card__badge {
  position: absolute;
  left: 14rpx;
  top: 14rpx;
  padding: 4rpx 14rpx;
  border: 1rpx solid rgba(255, 248, 239, 0.52);
  border-radius: $heritage-radius-pill;
  background: rgba($heritage-surface, 0.9);
  color: $heritage-ink;
  font-size: 24rpx;
  font-weight: 700;
  line-height: 1.3;
}

.heritage-product-card__badge.is-virtual {
  background: rgba(212, 232, 228, 0.92);
  color: $heritage-teal;
}

.heritage-product-card__body {
  padding: 18rpx 18rpx 20rpx;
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
  font-weight: 800;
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
  align-items: flex-end;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 16rpx;
}

.heritage-product-card__price-wrap {
  min-width: 0;
  flex: 1;
}

.heritage-product-card__price {
  color: $heritage-red;
  font-family: $heritage-font-ui;
  font-size: 36rpx;
  font-weight: 800;
  line-height: 1.1;
}

.heritage-product-card__status {
  margin-top: 4rpx;
  color: $heritage-text-muted;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  line-height: 1.2;
  @include heritage-ellipsis(1);
}

.heritage-product-card__action {
  flex: 0 0 auto;
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba($heritage-red, 0.2);
  border-radius: 50%;
  background: rgba($heritage-red, 0.08);
}
</style>
