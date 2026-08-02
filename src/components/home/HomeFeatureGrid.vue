<script setup lang="ts">
import type { BuildingSection, FeatureFlags, HomeEntry } from "@/types/domain";
import { openBuildingFeatureList, openPage } from "@/utils/navigation";

const props = defineProps<{
  entries: HomeEntry[];
  features?: FeatureFlags | null;
}>();

const featureMeta: Record<string, { subtitle: string; image: string }> = {
  display: {
    subtitle: "建筑数字化展示",
    image: "/static/psd/home/features/display.png",
  },
  archive: {
    subtitle: "档案资料查询",
    image: "/static/psd/home/features/archive.png",
  },
  restore: {
    subtitle: "修复记录追溯",
    image: "/static/psd/home/features/restore.png",
  },
  scene: {
    subtitle: "3D全景体验\n非遗灯会",
    image: "/static/psd/home/features/scene.png",
  },
  trade: {
    subtitle: "数据开放与合作",
    image: "/static/psd/home/features/trade.png",
  },
  tourism: {
    subtitle: "文创周边\n研学服务",
    image: "/static/psd/home/features/tourism.png",
  },
  feedback: {
    subtitle: "社区互动留言",
    image: "/static/psd/home/features/feedback.png",
  },
  regulate: {
    subtitle: "合规说明与保障",
    image: "/static/psd/home/features/regulate.png",
  },
};

const featureSections: Partial<Record<string, BuildingSection>> = {
  display: "display",
  archive: "archive",
  restore: "restoration",
};

const gatedFeatureFlags: Partial<Record<string, keyof FeatureFlags>> = {
  scene: "panorama",
  trade: "shopDigitalGoods",
};

const twoLineHints = new Set(["scene", "tourism"]);

const isEntryUnavailable = (entry: HomeEntry) => {
  const flag = gatedFeatureFlags[entry.key];
  return flag ? props.features?.[flag] === false : false;
};

const openEntry = (entry: HomeEntry) => {
  if (isEntryUnavailable(entry)) {
    uni.showToast({ title: "该功能暂未开放", icon: "none" });
    return;
  }

  const section = featureSections[entry.key];
  if (section) {
    openBuildingFeatureList(section);
    return;
  }

  openPage(entry.target);
};
</script>

<template>
  <view class="home-feature-grid heritage-card">
    <view v-for="entry in entries" :key="entry.key" class="home-feature-grid__item" @tap="openEntry(entry)">
      <image :src="featureMeta[entry.key]?.image" mode="aspectFit" class="home-feature-grid__icon" />
      <text class="home-feature-grid__title">{{ entry.title }}</text>
      <text :class="['home-feature-grid__hint', twoLineHints.has(entry.key) && 'is-two-line']">{{ featureMeta[entry.key]?.subtitle || '进入查看' }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.home-feature-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(2, 218rpx);
  row-gap: 14rpx;
  overflow: hidden;
  min-height: 498rpx;
  margin-top: 54rpx;
  padding: 24rpx 12rpx 24rpx;
  border-radius: 14rpx;
  background: rgba(255, 248, 236, 0.82);
}

.home-feature-grid__item {
  min-width: 0;
  height: 218rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0 4rpx;
}

.home-feature-grid__icon {
  flex: 0 0 124rpx;
  width: 140rpx;
  height: 124rpx;
}

.home-feature-grid__title {
  height: 34rpx;
  margin-top: 6rpx;
  color: #5d160c;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 30rpx;
  font-weight: 800;
  line-height: 34rpx;
  text-align: center;
  white-space: nowrap;
}

.home-feature-grid__hint {
  max-width: 178rpx;
  height: 26rpx;
  margin-top: 4rpx;
  color: #6f625a;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 21rpx;
  line-height: 26rpx;
  text-align: center;
  white-space: nowrap;
}

.home-feature-grid__hint.is-two-line {
  height: 46rpx;
  max-width: 158rpx;
  font-size: 21rpx;
  line-height: 23rpx;
  white-space: pre-line;
}
</style>
