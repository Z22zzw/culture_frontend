<script setup lang="ts">
import { computed, ref } from "vue";
import type { HomeBanner } from "@/types/domain";
import { openPage } from "@/utils/navigation";
import { ossAsset } from "@/utils/ossAssets";

const props = withDefaults(
  defineProps<{
    banners?: HomeBanner[];
  }>(),
  {
    banners: () => [],
  },
);

const active = ref(0);

const fallbackBanner: HomeBanner = {
  id: 0,
  image: ossAsset("psd/home/banner-composite.png"),
  linkType: "building",
  linkValue: "1",
  title: "守护历史瑰宝 传承城市文脉",
  sortOrder: 0,
};

const bannerList = computed(() => (props.banners.length ? props.banners : [fallbackBanner]));

const targetOf = (banner: HomeBanner) => {
  const type = String(banner.linkType || "").toLowerCase();
  const value = String(banner.linkValue || "").trim();
  if (type === "building" && value) return `/pages/building/detail?id=${encodeURIComponent(value)}&from=home`;
  if (type === "product" && value) return `/pages/mall/detail?id=${encodeURIComponent(value)}`;
  return "";
};

const ctaOf = (banner: HomeBanner) => (String(banner.linkType || "").toLowerCase() === "product" ? "查看商品详情" : "进入建筑详情");

const openBanner = (banner: HomeBanner) => {
  const target = targetOf(banner);
  if (target) {
    openPage(target);
  } else if (banner.linkType !== "none") {
    uni.showToast({ title: "该内容暂时无法打开，敬请期待", icon: "none" });
  }
};

const handleChange = (event: { detail?: { current?: number } }) => {
  active.value = event.detail?.current || 0;
};
</script>

<template>
  <view class="home-hero-banner">
    <swiper class="home-hero-banner__swiper" circular autoplay :interval="4200" :duration="520" @change="handleChange">
      <swiper-item v-for="(banner, index) in bannerList" :key="banner.id">
        <view class="home-hero-banner__slide" hover-class="is-pressed" :hover-stay-time="60" @tap="openBanner(banner)">
          <image :src="banner.image" mode="aspectFill" class="home-hero-banner__image" :lazy-load="index > 0" />
          <view class="home-hero-banner__shade" />
          <view class="home-hero-banner__copy">
            <text class="home-hero-banner__kicker">文化遗产数字展示</text>
            <text class="home-hero-banner__title">{{ banner.title }}</text>
            <text v-if="targetOf(banner)" class="home-hero-banner__cta">{{ ctaOf(banner) }}</text>
          </view>
        </view>
      </swiper-item>
    </swiper>
    <view class="home-hero-banner__dots">
      <view v-for="(_, index) in bannerList" :key="index" :class="['home-hero-banner__dot', active === index && 'is-active']" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.home-hero-banner {
  position: relative;
  height: 340rpx;
  overflow: hidden;
  border: 1rpx solid rgba(132, 83, 54, 0.14);
  border-radius: $heritage-radius-card;
  background: $heritage-media-placeholder;
  box-shadow: $heritage-shadow-raised;
}

.home-hero-banner__swiper,
.home-hero-banner__slide {
  width: 100%;
  height: 100%;
}

.home-hero-banner__slide {
  position: relative;
  @include heritage-pressable(1, 0.94);
}

.home-hero-banner__image,
.home-hero-banner__shade {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.home-hero-banner__shade {
  background:
    linear-gradient(180deg, rgba(43, 30, 22, 0.04) 28%, rgba(43, 24, 16, 0.72) 100%),
    linear-gradient(90deg, rgba(43, 24, 16, 0.56), rgba(43, 24, 16, 0.08) 62%, rgba(43, 24, 16, 0));
}

.home-hero-banner__copy {
  position: absolute;
  left: 32rpx;
  right: 32rpx;
  bottom: 30rpx;
  color: $heritage-cream;
}

.home-hero-banner__kicker,
.home-hero-banner__title,
.home-hero-banner__cta {
  display: block;
}

.home-hero-banner__kicker {
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  font-weight: 700;
  opacity: 0.86;
}

.home-hero-banner__title {
  width: 420rpx;
  margin-top: 8rpx;
  font-family: $heritage-font-display;
  font-size: 38rpx;
  font-weight: 800;
  line-height: 1.25;
  @include heritage-ellipsis(2);
}

.home-hero-banner__cta {
  width: 180rpx;
  height: 50rpx;
  margin-top: 18rpx;
  border-radius: 999rpx;
  background: $heritage-red;
  text-align: center;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 50rpx;
}

.home-hero-banner__dots {
  position: absolute;
  right: 28rpx;
  bottom: 28rpx;
  z-index: 3;
  display: flex;
  gap: 8rpx;
}

.home-hero-banner__dot {
  display: block;
  width: 10rpx;
  height: 10rpx;
  border-radius: 999rpx;
  background: rgba(255, 248, 239, 0.58);
  transition: width 180ms ease, background 180ms ease;
}

.home-hero-banner__dot.is-active {
  width: 30rpx;
  background: $heritage-cream;
}

/* #ifdef H5 */
@media (max-width: 480px) {
  .home-hero-banner {
    height: 370rpx;
  }

  .home-hero-banner__copy {
    bottom: 26rpx;
  }

  .home-hero-banner__title {
    display: -webkit-box;
    width: min(470rpx, calc(100% - 138rpx));
    max-height: 96rpx;
    overflow: hidden;
    font-size: 36rpx;
    line-height: 1.3;
    text-overflow: ellipsis;
    word-break: break-word;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .home-hero-banner__cta {
    margin-top: 12rpx;
  }
}
/* #endif */
</style>
