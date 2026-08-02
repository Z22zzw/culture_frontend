<script setup lang="ts">
import type { BuildingSection, HomeEntry } from "@/types/domain";
import { openBuildingFeatureDetail, openPage } from "@/utils/navigation";

defineProps<{
  entries: HomeEntry[];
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

const buildingIdOf = (target: string) => Number(target.match(/[?&]id=(\d+)/)?.[1] || 1);

const openEntry = (entry: HomeEntry) => {
  const section = featureSections[entry.key];
  if (section) {
    openBuildingFeatureDetail(buildingIdOf(entry.target), section);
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
      <text class="home-feature-grid__hint">{{ featureMeta[entry.key]?.subtitle || '进入查看' }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.home-feature-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  row-gap: 22rpx;
  overflow: hidden;
  min-height: 482rpx;
  margin-top: 64rpx;
  padding: 32rpx 12rpx 34rpx;
  border-radius: 14rpx;
  background: rgba(255, 248, 236, 0.82);
}

.home-feature-grid__item {
  min-width: 0;
  height: 256rpx;
  display: grid;
  grid-template-rows: 138rpx 46rpx 64rpx;
  align-items: center;
  align-content: start;
  padding: 0 4rpx;
}

.home-feature-grid__icon {
  display: block;
  width: 156rpx;
  height: 138rpx;
}

.home-feature-grid__title {
  align-self: start;
  margin-top: 10rpx;
  color: #5d160c;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 31rpx;
  font-weight: 800;
  line-height: 1.14;
  text-align: center;
  white-space: nowrap;
}

.home-feature-grid__hint {
  max-width: 158rpx;
  align-self: start;
  height: 56rpx;
  margin-top: 8rpx;
  color: #6f625a;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 23rpx;
  line-height: 1.18;
  text-align: center;
  white-space: pre-line;
}
</style>
