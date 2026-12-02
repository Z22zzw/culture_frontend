<script setup lang="ts">
import HeritageAvatar from "@/components/ui/HeritageAvatar.vue";
import type { PostSummary } from "@/types/domain";
import { formatDateTime } from "@/utils/format";
import { openPage } from "@/utils/navigation";

withDefaults(
  defineProps<{
    item: PostSummary;
    compact?: boolean;
  }>(),
  {
    compact: false,
  },
);
</script>

<template>
  <view :class="['heritage-post-card', compact && 'is-compact']" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage(`/pages/forum/detail?id=${item.id}`)">
    <view class="heritage-post-card__author">
      <HeritageAvatar :src="item.user.avatar" :name="item.user.nickname" size="small" />
      <view class="heritage-post-card__author-text">
        <text class="heritage-post-card__name">{{ item.user.nickname }}</text>
        <text class="heritage-post-card__time">{{ formatDateTime(item.createdAt) }}</text>
      </view>
      <text v-if="item.status === 'pending'" class="heritage-tag heritage-post-card__status">待审核</text>
      <text class="heritage-post-card__more">•••</text>
    </view>
    <text class="heritage-post-card__title">{{ item.title }}</text>
    <text class="heritage-post-card__content">{{ item.content }}</text>
    <scroll-view v-if="item.mediaUrls.length" :class="['heritage-post-card__media', compact && 'is-compact-media']" scroll-x :show-scrollbar="false">
      <view class="heritage-post-card__track">
        <image
          v-for="(url, index) in item.mediaUrls"
          :key="`${url}-${index}`"
          :src="url"
          mode="aspectFill"
          class="heritage-post-card__image"
        />
      </view>
    </scroll-view>
    <view class="heritage-post-card__meta">
      <text class="heritage-post-card__building">⌖ {{ item.building?.name || '未关联建筑' }}</text>
      <view class="heritage-post-card__counts">
        <text>♡ {{ item.likeCount }}</text>
        <text>☵ {{ item.replyCount }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.heritage-post-card {
  padding: 26rpx 24rpx 20rpx;
  border: 1rpx solid rgba(126, 79, 52, 0.14);
  border-radius: 12rpx;
  background: rgba(255, 248, 236, 0.8);
  box-shadow: 0 10rpx 24rpx rgba(73, 42, 27, 0.07);
  @include heritage-pressable(0.99, 0.92);
}

.heritage-post-card__author {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.heritage-post-card__author-text {
  flex: 1;
  min-width: 0;
}

.heritage-post-card__name,
.heritage-post-card__time,
.heritage-post-card__title,
.heritage-post-card__content {
  display: block;
}

.heritage-post-card__name {
  color: $heritage-ink;
  font-size: 28rpx;
  font-weight: 700;
  @include heritage-ellipsis(1);
}

.heritage-post-card__time {
  margin-top: 2rpx;
  color: #7a6a5e;
  font-size: 24rpx;
}

.heritage-post-card__status {
  background: #ead8c1;
}

.heritage-post-card__more {
  color: #4f463d;
  font-size: 32rpx;
}

.heritage-post-card__title {
  margin-top: 20rpx;
  color: $heritage-ink;
  font-family: $heritage-font-ui;
  font-size: 34rpx;
  font-weight: 800;
  line-height: 1.25;
  text-wrap: pretty;
  @include heritage-ellipsis(2);
}

.heritage-post-card__content {
  margin-top: 14rpx;
  color: #44352e;
  font-family: $heritage-font-ui;
  font-size: 25rpx;
  line-height: 1.55;
  @include heritage-ellipsis(3);
}

.heritage-post-card__media {
  width: 100%;
  margin-top: 22rpx;
  overflow: hidden;
  white-space: nowrap;
}

.heritage-post-card__track {
  display: inline-flex;
  gap: 12rpx;
  padding-right: 8rpx;
}

.heritage-post-card__image {
  width: 190rpx;
  height: 152rpx;
  border-radius: 6rpx;
  background: #69170d;
}

.heritage-post-card.is-compact .heritage-post-card__media {
  position: absolute;
  right: 22rpx;
  top: 56rpx;
  width: 198rpx;
}

.heritage-post-card.is-compact .heritage-post-card__image {
  width: 198rpx;
}

.heritage-post-card.is-compact .heritage-post-card__more {
  position: absolute;
  top: 26rpx;
  right: 24rpx;
}

.heritage-post-card.is-compact {
  position: relative;
  min-height: 250rpx;
  padding-right: 244rpx;
}

.heritage-post-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 18rpx;
  color: #76695f;
  font-size: 24rpx;
}

.heritage-post-card__building {
  flex: 1 1 auto;
  min-width: 0;
  @include heritage-ellipsis(1);
}

.heritage-post-card__counts {
  display: flex;
  flex: 0 0 auto;
  gap: 20rpx;
}
</style>
