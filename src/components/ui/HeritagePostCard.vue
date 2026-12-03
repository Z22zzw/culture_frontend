<script setup lang="ts">
import HeritageAvatar from "@/components/ui/HeritageAvatar.vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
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
      <HeritageIcon name="chevron" :size="28" />
    </view>

    <view :class="['heritage-post-card__main', compact && item.mediaUrls.length && 'is-row']">
      <view class="heritage-post-card__copy">
        <text class="heritage-post-card__title">{{ item.title }}</text>
        <text class="heritage-post-card__content">{{ item.content }}</text>
      </view>
      <image
        v-if="compact && item.mediaUrls.length"
        :src="item.mediaUrls[0]"
        mode="aspectFill"
        class="heritage-post-card__thumb"
      />
    </view>

    <scroll-view v-if="!compact && item.mediaUrls.length" class="heritage-post-card__media" scroll-x :show-scrollbar="false">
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
      <view class="heritage-post-card__building-wrap">
        <HeritageIcon name="pin" :size="24" />
        <text class="heritage-post-card__building">{{ item.building?.name || '未关联建筑' }}</text>
      </view>
      <view class="heritage-post-card__counts">
        <view class="heritage-post-card__count">
          <HeritageIcon :name="item.isLiked ? 'heart-fill' : 'heart'" :size="26" />
          <text>{{ item.likeCount }}</text>
        </view>
        <view class="heritage-post-card__count">
          <HeritageIcon name="reply" :size="26" />
          <text>{{ item.replyCount }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.heritage-post-card {
  padding: $heritage-space-2;
  border: 1rpx solid rgba(132, 83, 54, 0.14);
  border-radius: $heritage-radius-card;
  background: $heritage-surface-soft;
  box-shadow: $heritage-shadow-rest;
  @include heritage-pressable(0.99, 0.92);
}

.heritage-post-card__author {
  display: flex;
  align-items: center;
  gap: 14rpx;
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
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.heritage-post-card__status {
  border-color: $heritage-gold-border;
  background: $heritage-gold-soft;
  color: $heritage-brown;
}

.heritage-post-card__main {
  margin-top: 18rpx;
}

.heritage-post-card__main.is-row {
  display: flex;
  align-items: flex-start;
  gap: $heritage-space-2;
}

.heritage-post-card__copy {
  flex: 1;
  min-width: 0;
}

.heritage-post-card__title {
  color: $heritage-ink;
  font-family: $heritage-font-ui;
  font-size: 32rpx;
  font-weight: 800;
  line-height: 1.3;
  text-wrap: pretty;
  @include heritage-ellipsis(2);
}

.heritage-post-card__content {
  margin-top: 10rpx;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 25rpx;
  line-height: 1.55;
  @include heritage-ellipsis(3);
}

.heritage-post-card.is-compact .heritage-post-card__content {
  @include heritage-ellipsis(2);
}

.heritage-post-card__thumb {
  flex: 0 0 196rpx;
  width: 196rpx;
  height: 148rpx;
  border-radius: $heritage-radius-control;
  background: $heritage-media-placeholder;
}

.heritage-post-card__media {
  width: 100%;
  margin-top: 20rpx;
  overflow: hidden;
  white-space: nowrap;
}

.heritage-post-card__track {
  display: inline-flex;
  gap: 12rpx;
  padding-right: 8rpx;
}

.heritage-post-card__image {
  width: 196rpx;
  height: 152rpx;
  border-radius: $heritage-radius-control;
  background: $heritage-media-placeholder;
}

.heritage-post-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 18rpx;
  padding-top: 14rpx;
  border-top: 1rpx solid $heritage-line;
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.heritage-post-card__building-wrap {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.heritage-post-card__building-wrap :deep(.heritage-icon) {
  opacity: 0.72;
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

.heritage-post-card__count {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
}
</style>
