<script setup lang="ts">
import { computed } from "vue";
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
      </view>
      <view class="heritage-building-card__tags">
        <text v-for="type in item.types" :key="type" class="heritage-tag">{{ displayType(type) }}</text>
        <text v-if="item.eraTag" class="heritage-tag">{{ item.eraTag }}</text>
      </view>
      <text v-if="region" class="heritage-building-card__meta">{{ region }}</text>
      <text class="heritage-building-card__meta">{{ item.address }}</text>
      <text v-if="item.year && item.year > 0" class="heritage-building-card__year">建于{{ item.year }}年</text>
      <text v-if="item.description" class="heritage-building-card__desc">{{ item.description }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.heritage-building-card {
  position: relative;
  display: grid;
  grid-template-columns: 252rpx minmax(0, 1fr);
  gap: $heritage-space-2;
  padding: $heritage-space-1;
  border: 1rpx solid rgba(126, 79, 52, 0.14);
  border-radius: $heritage-radius-card;
  background: rgba(255, 248, 236, 0.82);
  box-shadow: $heritage-shadow-rest;
  @include heritage-pressable(0.99, 0.92);
}

.heritage-building-card.is-compact {
  grid-template-columns: 252rpx minmax(0, 1fr);
}

.heritage-building-card__media {
  width: 100%;
  aspect-ratio: 4 / 3;
  align-self: start;
  border-radius: $heritage-radius-control;
  background: #69170d;
  overflow: hidden;
  white-space: nowrap;
}

.heritage-building-card__image {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: $heritage-radius-control;
  background: #69170d;
}

.heritage-building-card.is-compact .heritage-building-card__image {
  width: 100%;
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
  font-size: 38rpx;
  font-weight: 700;
  line-height: 1.2;
  @include heritage-ellipsis(2);
}

.heritage-building-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 14rpx;
}

.heritage-building-card__meta,
.heritage-building-card__year,
.heritage-building-card__desc {
  display: block;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  line-height: 1.45;
}

.heritage-building-card__meta {
  margin-top: 12rpx;
  @include heritage-ellipsis(2);
}

.heritage-building-card__desc {
  margin-top: 10rpx;
  color: $heritage-text-muted;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

</style>
