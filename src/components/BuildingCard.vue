<script setup lang="ts">
import { displayType } from "@/data/mock";
import type { BuildingSummary } from "@/types/domain";

defineProps<{ item: BuildingSummary }>();

const openDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/building/detail?id=${id}&from=list` });
};
</script>

<template>
  <view class="building-card" @tap="openDetail(item.id)">
    <image :src="item.coverImage" mode="aspectFill" class="thumb" />
    <view class="content">
      <view class="title-row">
        <text class="card-title">{{ item.name }}</text>
        <text v-if="item.isFavorited" class="heart">♥</text>
      </view>
      <text class="meta">{{ item.address }}</text>
      <view class="tags">
        <text class="tag" v-for="type in item.types" :key="type">{{ displayType(type) }}</text>
        <text class="tag accent">{{ item.protectionLevel }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.building-card {
  display: flex;
  gap: 24rpx;
  padding: 20rpx;
  border: 1rpx solid #e6dfd4;
  border-radius: 24rpx;
  background: #fffbf5;
  box-shadow: 0 4rpx 24rpx rgba(43, 42, 39, 0.06);
}

.thumb {
  width: 196rpx;
  height: 148rpx;
  border-radius: 20rpx;
  background: #e8d5cc;
}

.content {
  flex: 1;
  min-width: 0;
}

.title-row {
  display: flex;
  justify-content: space-between;
  gap: 12rpx;
}

.card-title {
  color: #2b2a27;
  font-size: 32rpx;
  font-weight: 600;
}

.heart {
  color: #c49a5c;
  font-size: 30rpx;
}

.meta {
  display: block;
  margin-top: 10rpx;
  color: #6e695f;
  font-size: 24rpx;
  line-height: 1.4;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 18rpx;
}

.accent {
  color: #2f6f68;
  background: #d4e8e4;
  border-color: #d4e8e4;
}
</style>
