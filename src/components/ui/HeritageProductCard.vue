<script setup lang="ts">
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
  <view :class="['heritage-product-card', compact && 'is-compact']" @tap="openPage(`/pages/mall/detail?id=${item.id}`)">
    <image :src="item.coverImage" mode="aspectFill" class="heritage-product-card__image" :lazy-load="lazyImage" />
    <view class="heritage-product-card__body">
      <view class="heritage-product-card__type-row">
        <text class="heritage-tag">{{ item.type === 'virtual' ? '虚拟商品' : '实体商品' }}</text>
        <text class="heritage-product-card__status">{{ item.purchasableHint || '可登记' }}</text>
      </view>
      <text class="heritage-product-card__name">{{ item.name }}</text>
      <text class="heritage-product-card__source">{{ item.building?.name || (item.type === 'virtual' ? '数字文创内容' : '文保主题周边') }}</text>
      <view class="heritage-product-card__bottom">
        <text class="heritage-product-card__price">{{ item.price > 0 ? `¥${item.price}` : "查看详情" }}</text>
        <text class="heritage-product-card__more">查看</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.heritage-product-card {
  overflow: hidden;
  border: 1rpx solid rgba(126, 79, 52, 0.14);
  border-radius: 12rpx;
  background: rgba(255, 248, 236, 0.82);
  box-shadow: 0 10rpx 24rpx rgba(73, 42, 27, 0.07);
}

.heritage-product-card.is-compact {
  min-width: 0;
  width: 100%;
}

.heritage-product-card__image {
  width: 100%;
  height: 210rpx;
  background: #69170d;
}

.heritage-product-card__body {
  padding: 18rpx;
}

.heritage-product-card__type-row,
.heritage-product-card__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.heritage-product-card__status {
  color: #8a7566;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 20rpx;
  line-height: 1.2;
}

.heritage-product-card__name,
.heritage-product-card__source,
.heritage-product-card__price,
.heritage-product-card__more {
  display: block;
}

.heritage-product-card__name {
  min-height: 72rpx;
  margin-top: 14rpx;
  color: #5d160c;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 28rpx;
  font-weight: 800;
  line-height: 1.3;
}

.heritage-product-card__source {
  margin-top: 8rpx;
  color: #6c5b50;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 22rpx;
  line-height: 1.3;
}

.heritage-product-card__bottom {
  margin-top: 16rpx;
}

.heritage-product-card__price {
  color: #bd3325;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 34rpx;
  font-weight: 800;
}

.heritage-product-card__more {
  width: 72rpx;
  height: 38rpx;
  border-radius: 999rpx;
  background: rgba(189, 51, 37, 0.1);
  color: #bd3325;
  text-align: center;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 38rpx;
}
</style>
