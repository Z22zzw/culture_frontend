<script setup lang="ts">
import { onMounted, ref } from "vue";
import AgreementModal from "@/components/AgreementModal.vue";
import BuildingCard from "@/components/BuildingCard.vue";
import SectionTitle from "@/components/SectionTitle.vue";
import { cultureApi } from "@/api/culture";
import type { HomePayload } from "@/types/domain";

const home = ref<HomePayload>();

onMounted(async () => {
  home.value = await cultureApi.getHome();
});

const openBanner = (linkType: string, linkValue: string) => {
  if (linkType === "building") {
    uni.navigateTo({ url: `/pages/building/detail?id=${linkValue}&from=home` });
  }
};

const openEntry = (target: string) => {
  if (target.startsWith("/pages/mall") || target.startsWith("/pages/forum")) {
    uni.switchTab({ url: target });
    return;
  }
  uni.navigateTo({ url: target });
};

const openBuildingList = () => {
  uni.switchTab({ url: "/pages/building/list" });
};
</script>

<template>
  <view class="page safe-bottom">
    <swiper class="banner-swiper" circular autoplay indicator-dots indicator-color="rgba(255,255,255,.45)" indicator-active-color="#fff">
      <swiper-item v-for="banner in home?.banners" :key="banner.id">
        <view class="banner-card" @tap="openBanner(banner.linkType, banner.linkValue)">
          <image :src="banner.image" class="banner-image" mode="aspectFill" />
          <view class="banner-overlay" />
          <view class="banner-copy">
            <text class="banner-badge">精选建筑</text>
            <text class="banner-title">{{ banner.title }}</text>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <view class="entry-grid">
      <view v-for="entry in home?.entries" :key="entry.key" class="entry-item" @tap="openEntry(entry.target)">
        <view class="entry-icon">{{ entry.icon }}</view>
        <text class="entry-title">{{ entry.title }}</text>
      </view>
    </view>

    <SectionTitle title="推荐建筑" action="查看全部" @action="openBuildingList" />
    <view class="list">
      <BuildingCard v-for="item in home?.recommendBuildings" :key="item.id" :item="item" />
    </view>
    <AgreementModal />
  </view>
</template>

<style scoped lang="scss">
.banner-swiper {
  height: 432rpx;
}

.banner-card {
  position: relative;
  height: 400rpx;
  overflow: hidden;
  border-radius: 32rpx;
  background: #e8d5cc;
}

.banner-image,
.banner-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.banner-overlay {
  background: linear-gradient(180deg, rgba(43, 42, 39, 0) 32%, rgba(43, 42, 39, 0.78) 100%);
}

.banner-copy {
  position: absolute;
  left: 28rpx;
  right: 28rpx;
  bottom: 28rpx;
}

.banner-badge {
  display: inline-flex;
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  color: #fff;
  background: rgba(255, 255, 255, 0.22);
  font-size: 22rpx;
}

.banner-title {
  display: block;
  margin-top: 14rpx;
  color: #fff;
  font-size: 38rpx;
  font-weight: 600;
  line-height: 1.25;
}

.entry-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18rpx;
  margin-top: 20rpx;
}

.entry-item {
  min-height: 144rpx;
  padding: 18rpx 8rpx;
  border-radius: 24rpx;
  background: #fffbf5;
  box-shadow: 0 4rpx 24rpx rgba(43, 42, 39, 0.06);
  text-align: center;
}

.entry-icon {
  width: 58rpx;
  height: 58rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  color: #a34e2f;
  background: #e8d5cc;
  font-size: 24rpx;
  font-weight: 600;
}

.entry-title {
  display: block;
  margin-top: 12rpx;
  color: #2b2a27;
  font-size: 22rpx;
  font-weight: 500;
}

.list {
  display: grid;
  gap: 20rpx;
}
</style>
