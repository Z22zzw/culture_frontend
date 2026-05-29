<script setup lang="ts">
import { computed, getCurrentInstance, onMounted, ref } from "vue";
import HeritageTabBar from "@/components/ui/HeritageTabBar.vue";
import { goBackOrHome, type MainTabKey } from "@/utils/navigation";

withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    activeTab?: MainTabKey;
    showBack?: boolean;
    noTabBar?: boolean;
    compact?: boolean;
    homeBackground?: boolean;
    deferBackground?: boolean;
    backgroundReady?: boolean;
  }>(),
  {
    subtitle: "",
    activeTab: "home",
    showBack: false,
    noTabBar: false,
    compact: false,
    homeBackground: false,
    deferBackground: false,
    backgroundReady: true,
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

const readNavMetrics = () => {
  try {
    const info = uni.getSystemInfoSync();
    const statusTop = info.statusBarHeight || 24;
    const menu = uni.getMenuButtonBoundingClientRect?.();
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
  <view :class="['heritage-shell', compact && 'is-compact', homeBackground && 'is-home-bg', (!deferBackground || backgroundReady) && 'is-bg-ready']" :style="shellStyle">
    <image v-if="!deferBackground || backgroundReady" class="heritage-shell__bg" src="/static/psd/home/page-bg.jpg" mode="widthFix" />
    <view class="heritage-shell__tone" />
    <view class="heritage-shell__hero">
      <button v-if="showBack" class="heritage-shell__back" @tap="handleBack">
        <text class="heritage-shell__back-icon">‹</text>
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
  background-color: #ead9c5;
  color: #4a231a;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", "PingFang SC", system-ui, sans-serif;
}

.heritage-shell__bg {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 0;
  width: 100%;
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

.heritage-shell.is-home-bg {
  background-color: #ead9c5;
}

.heritage-shell__hero {
  position: relative;
  z-index: 1;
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
  color: #5d160c;
  font-size: 64rpx;
  font-weight: 700;
  line-height: 1.05;
}

.heritage-shell.is-compact .heritage-shell__title {
  text-align: center;
  font-size: 46rpx;
}

.heritage-shell__subtitle {
  display: block;
  margin-top: 16rpx;
  color: #4f2a1e;
  font-size: 26rpx;
  font-weight: 600;
}

.heritage-shell__back {
  position: absolute;
  left: 28rpx;
  top: var(--shell-back-top, 44px);
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  min-width: 110rpx;
  height: var(--shell-back-height, 32px);
  min-height: 54rpx;
  padding: 0 18rpx 0 12rpx;
  border: 1rpx solid rgba(122, 65, 44, 0.22);
  border-radius: 999rpx;
  background: rgba(255, 248, 239, 0.78);
  color: #6a1d13;
  box-shadow: 0 8rpx 18rpx rgba(79, 43, 29, 0.1);
  backdrop-filter: blur(8rpx);
}

.heritage-shell__back-icon {
  position: relative;
  top: -1rpx;
  font-size: 44rpx;
  font-weight: 800;
  line-height: 1;
}

.heritage-shell__back-text {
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
  padding-bottom: calc(132rpx + env(safe-area-inset-bottom));
}
</style>
