<script setup lang="ts">
import { ref } from "vue";
import { onShareAppMessage, onShareTimeline, onShow } from "@dcloudio/uni-app";
import HomeFeatureGrid from "@/components/home/HomeFeatureGrid.vue";
import HomeHeroBanner from "@/components/home/HomeHeroBanner.vue";
import HeritageBuildingCard from "@/components/ui/HeritageBuildingCard.vue";
import HeritageProductCard from "@/components/ui/HeritageProductCard.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import { homePayload } from "@/data/mock";
import type { HomePayload } from "@/types/domain";
import { preloadImages } from "@/utils/imagePreload";
import { homeFeatureImageSources } from "@/utils/homeAssets";
import { ossAsset } from "@/utils/ossAssets";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";

const payload = ref<HomePayload>(homePayload);
const criticalReady = ref(false);
const loadError = ref("");
const criticalImageKey = ref("");
let preloadToken = 0;

const homeCriticalImages = (data: HomePayload) => [
  ossAsset("psd/home/page-bg-home.jpg"),
  data.banners[0]?.image,
  ...homeFeatureImageSources,
];

const ensureCoreEntries = (data: HomePayload): HomePayload => {
  if (data.entries.some((entry) => entry.key === "trade")) return data;
  return {
    ...data,
    entries: [
      ...data.entries,
      { key: "trade", title: "数据交易", icon: "数", target: "/pages/info/data-trade" },
    ],
  };
};

const loadHome = async () => {
  const token = ++preloadToken;
  loadError.value = "";
  try {
    const data = ensureCoreEntries(await cultureApi.getHome());
    const criticalImages = homeCriticalImages(data);
    const nextKey = criticalImages.join("|");
    if (criticalImageKey.value !== nextKey) criticalReady.value = false;
    payload.value = data;
    await preloadImages(criticalImages);
    if (token === preloadToken) {
      criticalImageKey.value = nextKey;
      criticalReady.value = true;
    }
  } catch (error) {
    // 已有内容时保持展示，仅首屏没有内容时才显示错误态
    if (!criticalReady.value) loadError.value = error instanceof Error ? error.message : "网络开小差了";
  }
};

onShow(loadHome);

onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="文保和优秀历史建筑" subtitle="守护文脉 传承城市记忆" active-tab="home" background-variant="home" home-background defer-background :background-ready="criticalReady">
    <HeritageState v-if="loadError && !criticalReady" type="error" title="首页加载失败" :description="loadError" action-text="重试" @action="loadHome" />

    <view v-else-if="!criticalReady" class="home-page home-page--loading">
      <view class="critical-placeholder">
        <view class="critical-placeholder__banner" />
        <view class="critical-placeholder__grid heritage-card">
          <view v-for="index in 8" :key="index" class="critical-placeholder__icon" />
        </view>
      </view>
    </view>

    <view v-else class="home-page">
      <HomeHeroBanner :banners="payload.banners" />

      <HomeFeatureGrid :entries="payload.entries" />

      <view class="section-head recommend-head">
        <text class="section-title">推荐建筑</text>
        <text class="section-subtitle">从城市地标开始探索</text>
      </view>
      <view class="recommend-list">
        <HeritageBuildingCard v-for="item in payload.recommendBuildings.slice(0, 3)" :key="item.id" :item="item" lazy-images />
      </view>

      <view class="section-head product-head">
        <text class="section-title">推荐商品</text>
        <text class="section-subtitle">文创周边与线下导览先看起来</text>
      </view>
      <view class="product-scroll">
        <view class="product-track">
          <HeritageProductCard v-for="item in payload.recommendProducts" :key="item.id" :item="item" compact lazy-image />
        </view>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.home-page {
  display: grid;
  gap: 22rpx;
  margin-top: -8rpx;
}

.home-page--loading {
  gap: 0;
}

.critical-placeholder {
  display: grid;
  gap: 64rpx;
}

.critical-placeholder__banner,
.critical-placeholder__icon {
  overflow: hidden;
  background: linear-gradient(90deg, rgba(255, 250, 242, 0.72), rgba(236, 218, 194, 0.9), rgba(255, 250, 242, 0.72));
  background-size: 240% 100%;
  animation: home-skeleton 1300ms ease-in-out infinite;
}

.critical-placeholder__banner {
  height: 340rpx;
  border-radius: 10rpx;
  box-shadow: 0 12rpx 28rpx rgba(72, 38, 24, 0.08);
}

.critical-placeholder__grid {
  min-height: 482rpx;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  row-gap: 22rpx;
  padding: 32rpx 12rpx 34rpx;
  border-radius: 14rpx;
  background: rgba(255, 248, 239, 0.93);
}

.critical-placeholder__icon {
  width: 138rpx;
  height: 138rpx;
  justify-self: center;
  border-radius: 12rpx;
}

@keyframes home-skeleton {
  0% {
    background-position: 100% 0;
  }

  100% {
    background-position: 0 0;
  }
}

.section-head {
  margin: 6rpx 4rpx -6rpx;
}

.recommend-head {
  margin-top: 4rpx;
}

.product-head {
  margin-top: 18rpx;
}

.section-title,
.section-subtitle {
  display: block;
}

.section-title {
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 32rpx;
  font-weight: 800;
}

.section-subtitle {
  margin-top: 2rpx;
  color: $heritage-text-muted;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
}

.recommend-list {
  display: grid;
  gap: 18rpx;
}

.product-scroll {
  width: 100%;
}

.product-track {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18rpx;
  width: 100%;
  padding: 2rpx 0 8rpx;
}
</style>
