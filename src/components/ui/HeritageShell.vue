<script setup lang="ts">
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import { computed, getCurrentInstance, onMounted, ref } from "vue";
import HeritageTabBar from "@/components/ui/HeritageTabBar.vue";
import { goBackOrHome, type MainTabKey } from "@/utils/navigation";
import { ossAsset } from "@/utils/ossAssets";

const props = withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    activeTab?: MainTabKey;
    showBack?: boolean;
    fixedBack?: boolean;
    noTabBar?: boolean;
    compact?: boolean;
    homeBackground?: boolean;
    deferBackground?: boolean;
    backgroundReady?: boolean;
    backgroundVariant?: "auto" | "home" | "sun" | "plain";
    overlayActive?: boolean;
  }>(),
  {
    subtitle: "",
    activeTab: "home",
    showBack: false,
    fixedBack: false,
    noTabBar: false,
    compact: false,
    homeBackground: false,
    deferBackground: false,
    backgroundReady: true,
    backgroundVariant: "auto",
    overlayActive: false,
  },
);

const emit = defineEmits<{
  back: [];
}>();
const instance = getCurrentInstance();
const navMetrics = ref({
  heroTop: 92,
  compactHeroTop: 84,
  backTop: 44,
  backHeight: 32,
});

const shellStyle = computed(() => ({
  "--shell-hero-top": `${navMetrics.value.heroTop}px`,
  "--shell-compact-hero-top": `${navMetrics.value.compactHeroTop}px`,
  "--shell-back-top": `${navMetrics.value.backTop}px`,
  "--shell-back-height": `${navMetrics.value.backHeight}px`,
}));

const backgroundSrc = computed(() => {
  const variant = props.backgroundVariant === "auto"
    ? props.activeTab === "building" || props.activeTab === "assistant" || props.activeTab === "forum" || props.activeTab === "mall"
      ? "sun"
      : "home"
    : props.backgroundVariant;

  const map = {
    home: ossAsset("psd/home/page-bg-home.jpg"),
    sun: ossAsset("psd/home/page-bg-sun.jpg"),
    plain: ossAsset("psd/home/page-bg-plain.jpg"),
  };

  return map[variant];
});

type WindowInfoLike = {
  statusBarHeight?: number;
};

type MenuButtonRectLike = {
  top?: number;
  bottom?: number;
  height?: number;
};

type UniRuntimeInfo = {
  getWindowInfo?: () => WindowInfoLike;
  getSystemInfoSync?: () => WindowInfoLike;
  getMenuButtonBoundingClientRect?: () => MenuButtonRectLike;
};

const readNavMetrics = () => {
  try {
    const runtime = uni as unknown as UniRuntimeInfo;
    const windowInfo = runtime.getWindowInfo?.();
    let statusTop = windowInfo?.statusBarHeight || 24;

    // #ifndef MP-WEIXIN
    statusTop = runtime.getSystemInfoSync?.().statusBarHeight || statusTop;
    // #endif

    const menu = runtime.getMenuButtonBoundingClientRect?.();
    const menuTop = menu?.top || statusTop + 8;
    const menuBottom = menu?.bottom || menuTop + 32;
    const menuHeight = menu?.height || 32;

    navMetrics.value = {
      heroTop: Math.ceil(menuBottom + 20),
      compactHeroTop: Math.ceil(menuBottom + 16),
      backTop: Math.ceil(menuTop),
      backHeight: Math.ceil(menuHeight),
    };
  } catch {
    navMetrics.value = {
      heroTop: 92,
      compactHeroTop: 84,
      backTop: 44,
      backHeight: 32,
    };
  }
};

const handleBack = () => {
  if (instance?.vnode.props?.onBack) {
    emit("back");
    return;
  }

  goBackOrHome();
};

onMounted(readNavMetrics);
</script>

<template>
  <view :class="['heritage-shell', compact && 'is-compact', homeBackground && 'is-home-bg', overlayActive && 'has-overlay', (!deferBackground || backgroundReady) && 'is-bg-ready']" :style="shellStyle">
    <image v-if="!deferBackground || backgroundReady" class="heritage-shell__bg" :src="backgroundSrc" mode="aspectFill" />
    <view class="heritage-shell__tone" />
    <view class="heritage-shell__hero">
      <button v-if="showBack" :class="['heritage-shell__back', fixedBack && 'is-fixed']" hover-class="is-pressed" :hover-stay-time="60" @tap.stop="handleBack">
        <HeritageIcon class="heritage-shell__back-icon" name="back" :size="32" />
        <text class="heritage-shell__back-text">返回</text>
      </button>
      <view class="heritage-shell__heading">
        <text class="heritage-shell__title">{{ title }}</text>
        <text v-if="subtitle" class="heritage-shell__subtitle">{{ subtitle }}</text>
      </view>
      <slot name="hero-extra" />
    </view>

    <view :class="['heritage-shell__content', !noTabBar && 'has-tabbar']">
      <slot />
    </view>

    <HeritageTabBar v-if="!noTabBar" :active="activeTab" />
  </view>
</template>

<style scoped lang="scss">
.heritage-shell {
  position: relative;
  min-height: 100vh;
  overflow-x: hidden;
  background-color: $heritage-paper-line;
  color: $heritage-text;
  font-family: $heritage-font-ui;
}

.heritage-shell__bg {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 0;
  width: 100%;
  height: 100vh;
  opacity: 0.95;
  pointer-events: none;
}

.heritage-shell__tone {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 0;
  background:
    linear-gradient(180deg, rgba(255, 248, 235, 0.04) 0%, rgba(237, 219, 197, 0.44) 76%, rgba(232, 211, 188, 0.76) 100%),
    rgba(237, 219, 197, 0.36);
  pointer-events: none;
}

/* 底部渐隐，盖住背景图与页面底色之间可能出现的接缝 */
.heritage-shell::after {
  content: "";
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  height: 320rpx;
  background: linear-gradient(180deg, rgba(234, 217, 197, 0), $heritage-paper-line 85%);
  pointer-events: none;
}

.heritage-shell.is-home-bg {
  background-color: $heritage-paper-line;
}

.heritage-shell.is-home-bg .heritage-shell__hero {
  min-height: calc(var(--shell-hero-top, 92px) + 270rpx);
  padding-bottom: 86rpx;
}

.heritage-shell__hero {
  position: relative;
  z-index: 100;
  min-height: calc(var(--shell-hero-top, 92px) + 152rpx);
  padding: var(--shell-hero-top, 92px) 40rpx 28rpx;
}

.heritage-shell.is-compact .heritage-shell__hero {
  min-height: calc(var(--shell-compact-hero-top, 84px) + 94rpx);
  padding-top: var(--shell-compact-hero-top, 84px);
}

.heritage-shell__heading {
  position: relative;
  z-index: 1;
}

.heritage-shell__title {
  display: block;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 64rpx;
  font-weight: 700;
  line-height: 1.05;
  overflow-wrap: anywhere;
}

.heritage-shell.is-compact .heritage-shell__title {
  text-align: center;
  font-size: 46rpx;
}

.heritage-shell__subtitle {
  display: block;
  margin-top: 16rpx;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 26rpx;
  font-weight: 600;
}

.heritage-shell__back {
  position: absolute;
  left: 28rpx;
  top: var(--shell-back-top, 44px);
  z-index: 10000;
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  min-width: 110rpx;
  height: var(--shell-back-height, 32px);
  min-height: 72rpx;
  padding: 0 18rpx 0 12rpx;
  border: 1rpx solid rgba(122, 65, 44, 0.22);
  border-radius: 999rpx;
  background: rgba(255, 248, 239, 0.78);
  color: $heritage-red-deep;
  box-shadow: 0 8rpx 18rpx rgba(79, 43, 29, 0.1);
  backdrop-filter: blur(8rpx);
  box-sizing: border-box;
  pointer-events: auto;
  touch-action: manipulation;
  @include heritage-pressable(0.96, 0.85);
  @include heritage-hit-slop(16rpx, 12rpx);
}

.heritage-shell__back.is-fixed {
  position: fixed;
  top: var(--shell-back-top, 44px);
}

.heritage-shell__back-text {
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 1;
}

.heritage-shell__content {
  position: relative;
  z-index: 1;
  padding: 0 30rpx 42rpx;
}

.heritage-shell__content.has-tabbar {
  padding-bottom: calc(176rpx + env(safe-area-inset-bottom));
}

.heritage-shell.has-overlay .heritage-shell__hero {
  z-index: 0;
  pointer-events: none;
}

.heritage-shell.has-overlay .heritage-shell__content {
  z-index: 200;
}
</style>
