<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import HeritageSegmented from "@/components/ui/HeritageSegmented.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { cultureApi } from "@/api/culture";
import type { BuildingDetail, BuildingHistory, BuildingMedia, BuildingResource, BuildingSection, ResourceAccessRequest } from "@/types/domain";
import { normalizeBuildingSection, openPage } from "@/utils/navigation";
import { addMockResourceAccessRequest, readMockResourceAccessRequests } from "@/utils/mockRuntime";

const id = ref(1);
const activeTab = ref<BuildingSection>("display");
const detail = ref<BuildingDetail>();
const media = ref<BuildingMedia[]>([]);
const richText = ref("");
const history = ref<BuildingHistory[]>([]);
const resources = ref<BuildingResource[]>([]);
const resourceRequests = ref<ResourceAccessRequest[]>([]);
const favorited = ref(false);
const loading = ref(false);
const activeImageIndex = ref(0);
const playingVideoID = ref<number>();
const activeVideoSize = ref({ width: 0, height: 0 });
const previewImageIndex = ref(-1);
const previewImageScale = ref(1);

const tabs = [
  { key: "display", label: "数字展示" },
  { key: "archive", label: "数字档案" },
  { key: "restoration", label: "数智修复" },
];

onLoad((query) => {
  id.value = Number(query?.id || 1);
  activeTab.value = normalizeBuildingSection(query?.tab);
});

const loadTab = async () => {
  const [mediaData, richTextData] = await Promise.all([
    cultureApi.getBuildingMedia(id.value, activeTab.value),
    cultureApi.getBuildingRichText(id.value, activeTab.value),
  ]);
  media.value = mediaData;
  richText.value = richTextData?.content || "暂无栏目说明，正在持续补充建筑资料。";
  activeImageIndex.value = 0;
  playingVideoID.value = undefined;
  activeVideoSize.value = { width: 0, height: 0 };
  previewImageIndex.value = -1;
  previewImageScale.value = 1;
  if (activeTab.value === "archive") {
    const [historyData, resourceData] = await Promise.all([cultureApi.getBuildingHistory(id.value), cultureApi.getBuildingResources(id.value)]);
    history.value = historyData;
    resources.value = resourceData;
    resourceRequests.value = readMockResourceAccessRequests();
    return;
  }

  history.value = [];
  resources.value = [];
};

const load = async () => {
  loading.value = true;
  try {
    detail.value = await cultureApi.getBuildingDetail(id.value);
    favorited.value = Boolean(detail.value.isFavorited);
    await loadTab();
  } catch (error) {
    richText.value = "建筑资料暂时无法加载，请稍后重试。";
    uni.showToast({ title: error instanceof Error ? error.message : "建筑资料加载失败", icon: "none" });
  } finally {
    loading.value = false;
  }
};

const galleryImages = computed(() => {
  const images = [
    ...media.value.filter((item) => item.type === "image").map((item) => item.thumbnail || item.url),
    ...(detail.value?.galleryImages || []),
    detail.value?.panorama?.thumbnail,
    detail.value?.coverImage,
  ].filter(Boolean) as string[];
  return [...new Set(images)];
});

const videoMedia = computed(() => media.value.filter((item) => item.type === "video"));

const carouselMedia = computed(() => [
  ...galleryImages.value.map((url) => ({ kind: "image" as const, url })),
  ...videoMedia.value.map((item) => ({ kind: "video" as const, item })),
]);

const regionAddress = computed(() => [detail.value?.province, detail.value?.city, detail.value?.district].filter(Boolean).join(" · "));

const switchTab = async (key: string) => {
  activeTab.value = key as BuildingSection;
  await loadTab();
};

const setActiveImage = (index: number) => {
  activeImageIndex.value = index;
};

const previewImage = (url: string) => {
  const index = galleryImages.value.indexOf(url);
  if (index >= 0) {
    previewImageIndex.value = index;
    previewImageScale.value = 1;
  }
};

const closeImagePreview = () => {
  previewImageIndex.value = -1;
  previewImageScale.value = 1;
};

const togglePreviewImageScale = () => {
  previewImageScale.value = previewImageScale.value === 1 ? 2 : 1;
};

const videoPlayerStyle = computed(() => {
  const activeVideo = videoMedia.value.find((item) => item.id === playingVideoID.value);
  const width = activeVideoSize.value.width || activeVideo?.width || 0;
  const height = activeVideoSize.value.height || activeVideo?.height || 0;
  if (width > 0 && height > 0) return { aspectRatio: `${width} / ${height}` };
  return { aspectRatio: activeVideo?.orientation === "portrait" ? "9 / 16" : "16 / 9" };
});

const carouselStyle = computed(() => {
  const activeVideo = videoMedia.value.find((item) => item.id === playingVideoID.value);
  const width = activeVideoSize.value.width || activeVideo?.width || 0;
  const height = activeVideoSize.value.height || activeVideo?.height || 0;
  if (!width || !height) return {};
  return { height: `${Math.max(360, Math.min(1040, Math.round(710 * height / width)))}rpx` };
});

const openVideo = (item: BuildingMedia) => {
  playingVideoID.value = item.id;
  activeVideoSize.value = { width: item.width || 0, height: item.height || 0 };
};

const updateVideoSize = (event: Event) => {
  const detail = (event as unknown as { detail?: { width?: number; height?: number } }).detail;
  const width = Number(detail?.width || 0);
  const height = Number(detail?.height || 0);
  if (width > 0 && height > 0) activeVideoSize.value = { width, height };
};

const requestVideoFullscreen = () => {
  const activeVideo = videoMedia.value.find((item) => item.id === playingVideoID.value);
  if (!activeVideo) return;
  uni.createVideoContext("building-inline-video").requestFullScreen({
    direction: activeVideoSize.value.height > activeVideoSize.value.width || activeVideo.orientation === "portrait" ? 0 : 90,
  });
};

const handleImageChange = (event: { detail?: { current?: number } }) => {
  activeImageIndex.value = event.detail?.current || 0;
};

const toggleFavorite = async () => {
  try {
    if (favorited.value) await cultureApi.removeFavorite("building", id.value); else await cultureApi.addFavorite("building", id.value);
    favorited.value = !favorited.value;
    uni.showToast({ title: favorited.value ? "已收藏建筑" : "已取消收藏", icon: "none" });
  } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : "操作失败", icon: "none" }); }
};

const resourceKindLabel = (kind: BuildingResource["kind"]) => {
  const map: Record<BuildingResource["kind"], string> = {
    cad: "测绘图纸",
    bim: "BIM 模型",
    image: "高清影像",
    report: "研究报告",
  };
  return map[kind];
};

const hasRequestedResource = (resourceId: number) => resourceRequests.value.some((item) => item.resourceId === resourceId);

const previewResource = (resource: BuildingResource) => {
  uni.showModal({
    title: "在线预览",
    content: `${resource.name}\n${resource.description}\n\n当前为平台内在线预览，不提供下载。`,
    showCancel: false,
    confirmText: "知道了",
  });
};

const applyResource = (resource: BuildingResource) => {
  if (hasRequestedResource(resource.id)) {
    uni.showToast({ title: "已提交授权申请", icon: "none" });
    return;
  }

  const request = addMockResourceAccessRequest(resource);
  resourceRequests.value = [request, ...resourceRequests.value];
  uni.showToast({ title: "授权申请已提交", icon: "none" });
};

const handleResourceAction = (resource: BuildingResource) => {
  if (resource.permission === "preview") {
    previewResource(resource);
    return;
  }

  applyResource(resource);
};

onMounted(load);
</script>

<template>
  <HeritageShell title="建筑详情" active-tab="building" show-back fixed-back compact :overlay-active="previewImageIndex >= 0" :background-variant="activeTab === 'restoration' ? 'sun' : 'plain'">
    <HeritageState v-if="loading" type="loading" title="正在读取建筑详情" description="正在加载建筑资料、图片和数字档案。" />

    <template v-else>
    <swiper class="media-swiper" :style="carouselStyle" circular indicator-dots :current="activeImageIndex" @change="handleImageChange">
      <swiper-item v-for="(mediaItem, index) in carouselMedia" :key="mediaItem.kind === 'image' ? `${mediaItem.url}-${index}` : `video-${mediaItem.item.id}`">
        <image v-if="mediaItem.kind === 'image'" :src="mediaItem.url" mode="aspectFill" class="media-image" @tap="previewImage(mediaItem.url)" />
        <view v-else class="carousel-video">
          <video
            v-if="playingVideoID === mediaItem.item.id"
            id="building-inline-video"
            :src="mediaItem.item.url"
            :poster="mediaItem.item.thumbnail || ''"
            :style="videoPlayerStyle"
            class="carousel-video__player"
            controls
            autoplay
            show-fullscreen-btn
            @loadedmetadata="updateVideoSize"
          />
          <button v-else class="carousel-video__cover" @tap="openVideo(mediaItem.item)">
            <image :src="mediaItem.item.thumbnail || mediaItem.item.url" mode="aspectFill" class="carousel-video__image" />
            <view class="carousel-video__shade" />
            <view class="carousel-video__play">▶</view>
          </button>
          <button v-if="playingVideoID === mediaItem.item.id" class="carousel-video__fullscreen" @tap="requestVideoFullscreen">全屏播放</button>
        </view>
      </swiper-item>
    </swiper>
    <scroll-view class="media-strip" scroll-x :show-scrollbar="false">
      <view class="media-strip__track">
        <button v-for="(mediaItem, index) in carouselMedia" :key="`strip-${index}`" :class="['media-strip__item', activeImageIndex === index && 'is-active']" @tap.stop="mediaItem.kind === 'image' ? previewImage(mediaItem.url) : setActiveImage(index)">
          <image :src="mediaItem.kind === 'image' ? mediaItem.url : (mediaItem.item.thumbnail || mediaItem.item.url)" mode="aspectFill" class="media-strip__image" />
          <text v-if="mediaItem.kind === 'video'" class="media-strip__play">▶</text>
        </button>
      </view>
    </scroll-view>

    <view class="summary heritage-card">
      <view class="title-row">
        <view>
          <text class="name">{{ detail?.name || '历史建筑' }}</text>
          <view class="tag-row">
            <text class="heritage-tag" v-for="type in detail?.types || []" :key="type">{{ type === 'cultural' ? '文保和优秀建筑' : '优秀历史建筑' }}</text>
            <text v-if="detail?.eraTag" class="heritage-tag">{{ detail.eraTag }}</text>
          </view>
        </view>
        <text :class="['favorite', favorited && 'is-on']" @tap="toggleFavorite">{{ favorited ? '♥' : '♡' }}</text>
      </view>
      <text v-if="regionAddress" class="summary-meta">{{ regionAddress }}</text>
      <text class="summary-meta">{{ detail?.address || '建筑地址加载中' }}</text>
      <text v-if="detail?.year && detail.year > 0" class="summary-meta">建于{{ detail.year }}年</text>
      <text v-if="detail?.description" class="summary-desc">{{ detail.description }}</text>
    </view>

    <HeritageSegmented class="detail-tabs" :items="tabs" :active="activeTab" @change="switchTab" />

    <view v-if="activeTab === 'display'" class="content-card heritage-card">
      <text class="section-title">建筑记录摘要</text>
      <text class="body">{{ richText }}</text>
    </view>

    <view v-if="activeTab === 'archive'" class="content-card heritage-card">
      <text class="section-title">数字档案资源</text>
      <text class="body">{{ richText }}</text>
      <view class="resource-list">
        <view v-for="resource in resources" :key="resource.id" :class="['resource-card', resource.permission === 'locked' && 'is-locked']">
          <image v-if="resource.thumbnail" :src="resource.thumbnail" mode="aspectFill" class="resource-thumb" />
          <view v-else class="resource-thumb resource-thumb--empty">{{ resource.format }}</view>
          <view class="resource-main">
            <view class="resource-head">
              <text class="resource-name">{{ resource.name }}</text>
              <text :class="['resource-status', resource.permission === 'preview' ? 'can-preview' : 'is-auth']">
                {{ resource.permission === 'preview' ? '可预览' : hasRequestedResource(resource.id) ? '已申请' : '需授权' }}
              </text>
            </view>
            <text class="resource-desc">{{ resource.description }}</text>
            <view class="resource-meta">
              <text>{{ resourceKindLabel(resource.kind) }}</text>
              <text>{{ resource.format }}</text>
              <text>{{ resource.size }}</text>
              <text>{{ resource.updatedAt }}</text>
            </view>
            <button class="resource-action" @tap.stop="handleResourceAction(resource)">
              {{ resource.permission === 'preview' ? '在线预览' : hasRequestedResource(resource.id) ? '查看申请状态' : '申请授权' }}
            </button>
          </view>
        </view>
      </view>

      <text class="section-title timeline-heading">历史权属与修缮时间线</text>
      <view v-for="item in history" :key="item.id" class="timeline-item">
        <text class="timeline-date">{{ item.recordDate.slice(0, 4) }}</text>
        <text class="timeline-title">{{ item.title }}</text>
        <text class="body">{{ item.content }}</text>
      </view>
      <view class="archive-file">CAD / BIM 资料一期仅在线预览，下载入口待合规评审后开放。</view>
    </view>

    <view v-if="activeTab === 'restoration'" class="content-card heritage-card">
      <text class="section-title">修复观察</text>
      <text class="body">{{ richText }}</text>
      <view class="restore-compare">
        <image :src="galleryImages[0]" mode="aspectFill" />
        <image :src="galleryImages[1] || galleryImages[0]" mode="aspectFill" />
      </view>
    </view>

    <button v-if="detail?.panorama?.available" class="heritage-primary-button panorama" @tap="openPage(`/pages/panorama/index?id=${id}`)">查看 3D 全景</button>
    <view v-if="previewImageIndex >= 0" class="image-preview-modal">
      <view class="image-preview-modal__backdrop" @tap="closeImagePreview" @click="closeImagePreview" />
      <view class="image-preview-modal__content" @tap.stop @click.stop>
        <movable-area class="image-preview-modal__zoom-area">
          <movable-view class="image-preview-modal__zoom-view" direction="all" scale :scale-min="1" :scale-max="4" :scale-value="previewImageScale">
            <image :src="galleryImages[previewImageIndex]" mode="aspectFit" class="image-preview-modal__image" @dbltap.stop="togglePreviewImageScale" @dblclick.stop="togglePreviewImageScale" />
          </movable-view>
        </movable-area>
      </view>
      <view class="image-preview-modal__close" role="button" aria-label="关闭图片预览" @tap.stop="closeImagePreview" @click.stop="closeImagePreview">×</view>
      <text class="image-preview-modal__count">{{ previewImageIndex + 1 }} / {{ galleryImages.length }}</text>
    </view>
    </template>
  </HeritageShell>
</template>

<style scoped lang="scss">
.media-swiper {
  height: 430rpx;
  overflow: hidden;
  border-radius: 10rpx;
  background: #69170d;
}

.media-image {
  width: 100%;
  height: 100%;
  background: #69170d;
}

.image-preview-modal {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: grid;
  place-items: center;
}

.image-preview-modal__backdrop {
  position: absolute;
  z-index: 0;
  inset: 0;
  background: rgba(12, 15, 18, .62);
  backdrop-filter: blur(12rpx);
}

.image-preview-modal__content {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 88vw;
  height: 78vh;
  overflow: hidden;
}

.image-preview-modal__zoom-area,
.image-preview-modal__zoom-view,
.image-preview-modal__image {
  width: 100%;
  height: 100%;
}

.image-preview-modal__zoom-area,
.image-preview-modal__zoom-view {
  background: transparent;
}

.image-preview-modal__image {
  transition: transform .22s ease;
}

.image-preview-modal__close {
  position: fixed;
  z-index: 3;
  top: calc(env(safe-area-inset-top) + 22rpx);
  right: 24rpx;
  display: grid;
  place-items: center;
  width: 62rpx;
  height: 62rpx;
  margin: 0;
  padding: 0;
  border: 1rpx solid rgba(255, 255, 255, .55);
  border-radius: 50%;
  color: #fff;
  background: rgba(0, 0, 0, .34);
  font-size: 48rpx;
  line-height: 1;
}

.image-preview-modal__count {
  position: absolute;
  right: 0;
  bottom: calc(env(safe-area-inset-bottom) + 30rpx);
  left: 0;
  color: rgba(255, 255, 255, .82);
  font-size: 25rpx;
  text-align: center;
}

.media-strip {
  width: 100%;
  margin-top: 14rpx;
  overflow: hidden;
  white-space: nowrap;
}

.media-strip__track,
.thumb-track {
  display: inline-flex;
  gap: 14rpx;
  padding-right: 8rpx;
}

.media-strip__item {
  position: relative;
  flex: 0 0 auto;
  width: 178rpx;
  height: 104rpx;
  overflow: hidden;
  padding: 0;
  border: 0;
  border-radius: 6rpx;
  background: #69170d;
}

.media-strip__image {
  width: 178rpx;
  height: 104rpx;
  border-radius: 6rpx;
  background: #69170d;
}

.media-strip__item.is-active {
  box-shadow: inset 0 0 0 5rpx #bd3325, 0 6rpx 14rpx rgba(114, 29, 19, 0.2);
}

.media-strip__play {
  position: relative;
  top: -75rpx;
  display: grid;
  place-items: center;
  width: 34rpx;
  height: 34rpx;
  margin: auto;
  border-radius: 50%;
  color: #fff;
  background: rgba(0, 0, 0, .62);
  font-size: 16rpx;
}

.carousel-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: #000;
}

.carousel-video__cover,
.carousel-video__image,
.carousel-video__shade,
.carousel-video__player {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.carousel-video__cover {
  padding: 0;
  border: 0;
  background: #000;
}

.carousel-video__shade { background: rgba(0, 0, 0, .28); }

.carousel-video__play {
  position: absolute;
  display: grid;
  place-items: center;
  top: 50%;
  left: 50%;
  width: 94rpx;
  height: 94rpx;
  transform: translate(-50%, -50%);
  border: 2rpx solid rgba(255, 255, 255, .9);
  border-radius: 50%;
  color: #fff;
  background: rgba(0, 0, 0, .48);
  font-size: 40rpx;
}

.carousel-video__fullscreen {
  position: absolute;
  right: 18rpx;
  bottom: 18rpx;
  z-index: 2;
  margin: 0;
  padding: 8rpx 15rpx;
  border: 1rpx solid rgba(255, 255, 255, .65);
  border-radius: 7rpx;
  color: #fff;
  background: rgba(0, 0, 0, .48);
  font-size: 22rpx;
}

.summary,
.content-card {
  margin-top: 18rpx;
  padding: 24rpx;
}

.title-row {
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
}

.name {
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 42rpx;
  font-weight: 800;
  line-height: 1.1;
}

.favorite {
  color: #4a231a;
  font-size: 48rpx;
}

.favorite.is-on {
  color: #c73827;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 12rpx;
}

.summary-meta,
.summary-desc,
.body,
.archive-file {
  display: block;
  color: #4d4037;
  font-size: 26rpx;
  line-height: 1.58;
}

.summary-meta {
  margin-top: 10rpx;
}

.summary-desc {
  margin-top: 16rpx;
}

.detail-tabs {
  margin-top: 18rpx;
}

.section-title {
  display: block;
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 32rpx;
  font-weight: 800;
}

.body {
  margin-top: 16rpx;
}

.thumb-row,
.restore-compare {
  margin-top: 20rpx;
}

.thumb-row {
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
}

.thumb,
.restore-compare image {
  height: 112rpx;
  border-radius: 6rpx;
  background: #69170d;
}

.thumb {
  width: 184rpx;
}

.restore-compare {
  display: grid;
  gap: 14rpx;
  grid-template-columns: 1fr 1fr;
}

.restore-compare image {
  width: 100%;
  height: 220rpx;
}

.timeline-item {
  position: relative;
  padding: 18rpx 0 18rpx 34rpx;
  border-left: 2rpx solid #bd3325;
}

.resource-list {
  display: grid;
  gap: 18rpx;
  margin-top: 22rpx;
}

.resource-card {
  display: grid;
  grid-template-columns: 154rpx minmax(0, 1fr);
  gap: 18rpx;
  padding: 18rpx;
  border: 1rpx solid rgba(115, 54, 35, 0.13);
  border-radius: 10rpx;
  background: rgba(255, 250, 241, 0.76);
  box-shadow: 0 10rpx 24rpx rgba(91, 38, 21, 0.08);
}

.resource-card.is-locked {
  background: rgba(245, 234, 219, 0.76);
}

.resource-thumb {
  width: 154rpx;
  height: 154rpx;
  border-radius: 8rpx;
  background: #6b1c12;
}

.resource-thumb--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff6e9;
  font-size: 28rpx;
  font-weight: 800;
}

.resource-main {
  min-width: 0;
}

.resource-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12rpx;
}

.resource-name {
  flex: 1;
  min-width: 0;
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 28rpx;
  font-weight: 800;
  line-height: 1.28;
}

.resource-status {
  flex: none;
  padding: 5rpx 10rpx;
  border-radius: 999rpx;
  font-size: 20rpx;
  font-weight: 800;
  line-height: 1.2;
}

.resource-status.can-preview {
  background: rgba(189, 51, 37, 0.12);
  color: #bd3325;
}

.resource-status.is-auth {
  background: rgba(93, 75, 55, 0.12);
  color: #5d4b37;
}

.resource-desc {
  display: block;
  margin-top: 10rpx;
  color: #5b5048;
  font-size: 24rpx;
  line-height: 1.45;
}

.resource-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 12rpx;
}

.resource-meta text {
  padding: 4rpx 10rpx;
  border-radius: 999rpx;
  background: rgba(110, 70, 45, 0.08);
  color: #6a4a38;
  font-size: 20rpx;
  font-weight: 700;
}

.resource-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: auto;
  height: 48rpx;
  margin: 14rpx 0 0;
  padding: 0 20rpx;
  border: 0;
  border-radius: 999rpx;
  background: linear-gradient(180deg, #c43b2a 0%, #981f18 100%);
  color: #fff8ea;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 48rpx;
}

.resource-action::after {
  border: 0;
}

.timeline-heading {
  margin-top: 28rpx;
}

.timeline-date,
.timeline-title {
  display: block;
}

.timeline-date {
  color: #bd3325;
  font-size: 24rpx;
  font-weight: 800;
}

.timeline-title {
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 28rpx;
  font-weight: 800;
}

.archive-file {
  margin-top: 18rpx;
  padding: 18rpx 20rpx;
  border-radius: 8rpx;
  background: rgba(189, 51, 37, 0.08);
}

.panorama {
  margin-top: 22rpx;
}
</style>
