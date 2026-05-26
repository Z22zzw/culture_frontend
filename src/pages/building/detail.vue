<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { cultureApi } from "@/api/culture";
import type { BuildingDetail, BuildingHistory, BuildingMedia, BuildingSection } from "@/types/domain";

const id = ref(1);
const from = ref("list");
const activeTab = ref<BuildingSection>("display");
const detail = ref<BuildingDetail>();
const media = ref<BuildingMedia[]>([]);
const richText = ref("");
const history = ref<BuildingHistory[]>([]);

const tabs: Array<{ key: BuildingSection; label: string }> = [
  { key: "display", label: "数字展示" },
  { key: "archive", label: "数字档案" },
  { key: "restoration", label: "数智修复" },
];

onLoad((query) => {
  id.value = Number(query?.id || 1);
  from.value = String(query?.from || "list");
  activeTab.value = (query?.tab as BuildingSection) || "display";
});

const loadTab = async () => {
  const [mediaData, richTextData] = await Promise.all([
    cultureApi.getBuildingMedia(id.value, activeTab.value),
    cultureApi.getBuildingRichText(id.value, activeTab.value),
  ]);
  media.value = mediaData;
  richText.value = richTextData.content;
  if (activeTab.value === "archive") {
    history.value = await cultureApi.getBuildingHistory(id.value);
  }
};

onMounted(async () => {
  detail.value = await cultureApi.getBuildingDetail(id.value);
  await loadTab();
});

const heroImage = computed(() => media.value[0]?.thumbnail || detail.value?.coverImage || "");

const switchTab = async (key: BuildingSection) => {
  activeTab.value = key;
  await loadTab();
};

const openPanorama = () => {
  if (!detail.value) return;
  uni.navigateTo({ url: `/pages/panorama/index?id=${detail.value.id}` });
};

const goBack = () => {
  if (from.value === "home") {
    uni.switchTab({ url: "/pages/home/index" });
    return;
  }
  uni.navigateBack();
};
</script>

<template>
  <view class="page safe-bottom">
    <view class="hero">
      <image :src="heroImage" mode="aspectFill" class="hero-image" />
      <view v-if="detail?.panorama?.available" class="panorama-pill" @tap="openPanorama">3D 全景</view>
      <button class="back-btn" @tap="goBack">返回</button>
    </view>

    <view class="summary card">
      <view class="summary-head">
        <text class="name">{{ detail?.name }}</text>
        <button class="fav">♡ 收藏</button>
      </view>
      <text class="meta">{{ detail?.address }} · {{ detail?.era }} · {{ detail?.protectionLevel }}</text>
      <view class="stats">
        <text>{{ detail?.stats?.viewCount || 0 }} 次浏览</text>
        <text>{{ detail?.stats?.favoriteCount || 0 }} 人收藏</text>
      </view>
    </view>

    <view class="segmented detail-tabs">
      <view v-for="tab in tabs" :key="tab.key" :class="['segmented-item', activeTab === tab.key && 'active']" @tap="switchTab(tab.key)">
        {{ tab.label }}
      </view>
    </view>

    <view v-if="activeTab === 'archive'" class="timeline card">
      <view v-for="item in history" :key="item.id" class="timeline-item">
        <text class="timeline-date">{{ item.recordDate }}</text>
        <text class="timeline-title">{{ item.title }}</text>
        <text class="timeline-content">{{ item.content }}</text>
      </view>
    </view>

    <view class="content-card card">
      <text class="content-text">{{ richText }}</text>
      <view v-if="activeTab === 'archive'" class="notice archive-notice">CAD/BIM 资料一期仅在线预览；下载与授权通道后续经合规确认后开放。</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.hero {
  position: relative;
  height: 468rpx;
  overflow: hidden;
  border-radius: 32rpx;
  background: #e8d5cc;
}

.hero-image {
  width: 100%;
  height: 100%;
}

.back-btn,
.panorama-pill {
  position: absolute;
  top: 24rpx;
  height: 60rpx;
  padding: 0 22rpx;
  border-radius: 999rpx;
  color: #fff;
  background: rgba(43, 42, 39, 0.54);
  font-size: 24rpx;
}

.back-btn {
  left: 24rpx;
}

.panorama-pill {
  right: 24rpx;
  display: flex;
  align-items: center;
}

.summary {
  margin-top: 22rpx;
  padding: 28rpx;
}

.summary-head {
  display: flex;
  justify-content: space-between;
  gap: 18rpx;
}

.name {
  color: #2b2a27;
  font-size: 40rpx;
  font-weight: 600;
}

.fav {
  min-width: 128rpx;
  height: 56rpx;
  border: 1rpx solid #a34e2f;
  border-radius: 999rpx;
  color: #a34e2f;
  font-size: 24rpx;
}

.meta,
.stats {
  margin-top: 16rpx;
  color: #6e695f;
  font-size: 26rpx;
}

.stats {
  display: flex;
  gap: 24rpx;
}

.detail-tabs {
  margin-top: 24rpx;
}

.timeline,
.content-card {
  margin-top: 22rpx;
  padding: 26rpx;
}

.timeline-item {
  position: relative;
  padding-left: 26rpx;
  padding-bottom: 24rpx;
  border-left: 2rpx solid #d4e8e4;
}

.timeline-date,
.timeline-title,
.timeline-content,
.content-text {
  display: block;
}

.timeline-date {
  color: #2f6f68;
  font-size: 24rpx;
}

.timeline-title {
  margin-top: 8rpx;
  color: #2b2a27;
  font-size: 30rpx;
  font-weight: 600;
}

.timeline-content,
.content-text {
  margin-top: 10rpx;
  color: #6e695f;
  font-size: 28rpx;
  line-height: 1.65;
}

.archive-notice {
  margin-top: 24rpx;
}
</style>
