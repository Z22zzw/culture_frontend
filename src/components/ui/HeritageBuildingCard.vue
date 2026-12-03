<script setup lang="ts">
import { computed } from "vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import { displayType } from "@/data/mock";
import type { BuildingSection, BuildingSummary } from "@/types/domain";
import { openPage } from "@/utils/navigation";

const props = withDefaults(
  defineProps<{
    item: BuildingSummary;
    compact?: boolean;
    section?: BuildingSection;
    lazyImages?: boolean;
  }>(),
  {
    compact: false,
    section: "display",
    lazyImages: true,
  },
);

const coverImage = computed(() => props.item.coverImage || props.item.galleryImages?.find(Boolean) || "");
const region = computed(() => [props.item.province, props.item.city, props.item.district].filter(Boolean).join(" · "));
const locationText = computed(() => props.item.address || region.value || "位置信息待补充");
const levelLabel = computed(() => {
  const map: Record<string, string> = {
    national: "国家级",
    province: "省级",
    city: "市级",
    district: "区级",
  };
  return map[props.item.protectionLevel] || "";
});

const openDetail = () => {
  openPage(`/pages/building/detail?id=${props.item.id}&tab=${props.section}&from=list`);
};
</script>

<template>
  <view :class="['heritage-building-card', compact && 'is-compact']" hover-class="is-pressed" :hover-stay-time="60" @tap="openDetail">
    <view class="heritage-building-card__media">
      <image v-if="coverImage" :src="coverImage" mode="aspectFill" class="heritage-building-card__image" :lazy-load="lazyImages" />
    </view>
    <view class="heritage-building-card__body">
      <view class="heritage-building-card__top">
        <text class="heritage-building-card__title">{{ item.name }}</text>
        <HeritageIcon v-if="item.isFavorited" name="heart-fill" :size="30" class="heritage-building-card__fav" />
      </view>
      <view class="heritage-building-card__tags">
        <text v-for="type in item.types" :key="type" class="heritage-tag">{{ displayType(type) }}</text>
        <text v-if="item.eraTag" class="heritage-tag heritage-tag--era">{{ item.eraTag }}</text>
      </view>
      <view class="heritage-building-card__loc">
        <HeritageIcon name="pin" :size="26" />
        <text class="heritage-building-card__meta">{{ locationText }}</text>
      </view>
      <view v-if="(item.year && item.year > 0) || levelLabel" class="heritage-building-card__foot">
        <view v-if="item.year && item.year > 0" class="heritage-building-card__year-wrap">
          <HeritageIcon name="calendar" :size="24" />
          <text class="heritage-building-card__year">建于{{ item.year }}年</text>
        </view>
        <text v-if="levelLabel" class="heritage-building-card__level">{{ levelLabel }}</text>
      </view>
      <text v-if="item.description" class="heritage-building-card__desc">{{ item.description }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.heritage-building-card {
  position: relative;
  display: grid;
  grid-template-columns: 244rpx minmax(0, 1fr);
  gap: $heritage-space-2;
  padding: 20rpx;
  border: 1rpx solid rgba(132, 83, 54, 0.14);
  border-radius: $heritage-radius-card;
  background: $heritage-surface-soft;
  box-shadow: $heritage-shadow-rest;
  @include heritage-pressable(0.99, 0.92);
}

.heritage-building-card.is-compact {
  grid-template-columns: 236rpx minmax(0, 1fr);
}

.heritage-building-card__media {
  width: 100%;
  aspect-ratio: 4 / 3;
  align-self: start;
  border-radius: $heritage-radius-control;
  background: $heritage-media-placeholder;
  overflow: hidden;
  white-space: nowrap;
}

.heritage-building-card__image {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: $heritage-radius-control;
  background: $heritage-media-placeholder;
}

.heritage-building-card__body {
  min-width: 0;
}

.heritage-building-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12rpx;
}

.heritage-building-card__title {
  color: $heritage-ink;
  font-family: $heritage-font-display;
  min-width: 0;
  font-size: 36rpx;
  font-weight: 700;
  line-height: 1.22;
  @include heritage-ellipsis(2);
}

.heritage-building-card__fav {
  margin-top: 4rpx;
}

.heritage-building-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 12rpx;
}

.heritage-tag--era {
  border-color: $heritage-gold-border;
  background: $heritage-gold-soft;
  color: $heritage-brown;
}

.heritage-building-card__loc {
  display: flex;
  align-items: flex-start;
  gap: 8rpx;
  margin-top: 12rpx;
}

.heritage-building-card__loc :deep(.heritage-icon) {
  margin-top: 4rpx;
  opacity: 0.72;
}

.heritage-building-card__meta,
.heritage-building-card__year,
.heritage-building-card__desc {
  display: block;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  line-height: 1.42;
}

.heritage-building-card__meta {
  flex: 1;
  min-width: 0;
  color: $heritage-text-muted;
  @include heritage-ellipsis(2);
}

.heritage-building-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 10rpx;
}

.heritage-building-card__year-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
}

.heritage-building-card__year-wrap :deep(.heritage-icon) {
  opacity: 0.72;
}

.heritage-building-card__year {
  color: $heritage-text-muted;
}

.heritage-building-card__level {
  flex: 0 0 auto;
  padding: 2rpx 12rpx;
  border-radius: $heritage-radius-pill;
  background: $heritage-teal-soft;
  color: $heritage-teal;
  font-size: 24rpx;
  font-weight: 700;
  line-height: 1.4;
}

.heritage-building-card__desc {
  margin-top: 8rpx;
  color: $heritage-text-muted;
  @include heritage-ellipsis(2);
}
</style>
