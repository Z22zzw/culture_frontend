<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { onLoad, onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageSegmented from "@/components/ui/HeritageSegmented.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { cultureApi } from "@/api/culture";
import type { BuildingDetail, BuildingHistory, BuildingMedia, BuildingResource, BuildingSection, ResourceAccessRequest } from "@/types/domain";
import { normalizeBuildingSection, openPage } from "@/utils/navigation";
import { addMockResourceAccessRequest, readMockResourceAccessRequests } from "@/utils/mockRuntime";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";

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
  uni.previewImage({
    current: url,
    urls: galleryImages.value,
  });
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

onMounted(async () => {
  await load();
});

const shareTitle = () => detail.value?.name || APP_SHARE_TITLE;
const shareQuery = () => `id=${id.value}&tab=${activeTab.value}`;
onShareAppMessage(() => ({ title: shareTitle(), path: `/pages/building/detail?${shareQuery()}`, imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: shareTitle(), query: shareQuery(), imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="建筑详情" active-tab="building" show-back fixed-back compact :overlay-active="previewImageIndex >= 0" :background-variant="activeTab === 'restoration' ? 'sun' : 'plain'">
    <HeritageState v-if="loading" type="loading" title="正在读取建筑详情" description="正在加载建筑资料、图片和数字档案。" />

    <template v-else>
    <swiper class="media-swiper" :style="carouselStyle" circular indicator-dots indicator-color="rgba(255, 248, 239, 0.55)" indicator-active-color="#fff8ef" :current="activeImageIndex" @change="handleImageChange">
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
            object-fit="contain"
            enable-progress-gesture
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
        <button v-for="(mediaItem, index) in carouselMedia" :key="`strip-${index}`" :class="['media-strip__item', activeImageIndex === index && 'is-active']" @tap.stop="setActiveImage(index)">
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
      </view>
      <text v-if="regionAddress" class="summary-meta">{{ regionAddress }}</text>
      <text class="summary-meta">{{ detail?.address || '建筑地址加载中' }}</text>
      <text v-if="detail?.year && detail.year > 0" class="summary-meta">建于{{ detail.year }}年</text>
      <text v-if="detail?.description" class="summary-desc">{{ detail.description }}</text>
      <view :class="['summary-actions', detail?.panorama?.available && 'is-split']">
        <HeritageButton :variant="detail?.panorama?.available ? 'secondary' : 'primary'" @click="toggleFavorite">{{ favorited ? '已收藏' : '收藏建筑' }}</HeritageButton>
        <HeritageButton v-if="detail?.panorama?.available" @click="openPage(`/pages/panorama/index?id=${id}`)">查看 3D 全景</HeritageButton>
      </view>
    </view>

    <HeritageSegmented class="detail-tabs" :items="tabs" :active="activeTab" @change="switchTab" />

    <view v-if="activeTab === 'display'" class="content-card heritage-card">
      <view class="section-head-line">
        <text class="section-title">建筑记录摘要</text>
        <text class="section-pill is-teal">数字展陈</text>
      </view>
      <text class="body">{{ richText }}</text>
      <view v-if="galleryImages.length > 1" class="display-gallery">
        <image
          v-for="(img, idx) in galleryImages.slice(0, 2)"
          :key="`disp-${idx}`"
          :src="img"
          mode="aspectFill"
          class="display-gallery__img"
          @tap="previewImage(img)"
        />
      </view>
    </view>

    <view v-if="activeTab === 'archive'" class="content-card heritage-card">
      <view class="section-head-line">
        <text class="section-title">数字档案资源</text>
        <text class="section-pill is-teal">{{ resources.length }} 项资源</text>
      </view>
      <text class="body">{{ richText }}</text>
      <view class="resource-list">
        <view v-for="resource in resources" :key="resource.id" :class="['resource-card', resource.permission === 'locked' && 'is-locked']">
          <view class="resource-badge">{{ resource.format || resourceKindLabel(resource.kind) }}</view>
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
              <text>{{ resource.size }}</text>
              <text>{{ resource.updatedAt }}</text>
            </view>
            <view class="resource-action">
              <HeritageButton :variant="resource.permission === 'preview' ? 'primary' : 'secondary'" size="md" @click="handleResourceAction(resource)">
                {{ resource.permission === 'preview' ? '在线预览' : hasRequestedResource(resource.id) ? '查看申请状态' : '申请授权' }}
              </HeritageButton>
            </view>
          </view>
        </view>
      </view>

      <view class="section-head-line timeline-heading">
        <text class="section-title">历史权属与修缮时间线</text>
        <text class="section-pill">{{ history.length }} 条记录</text>
      </view>
      <view class="timeline-list">
        <view v-for="item in history" :key="item.id" class="timeline-item">
          <view class="timeline-top">
            <text class="timeline-date">{{ item.recordDate.slice(0, 4) }}</text>
            <text :class="['timeline-kind', item.recordType === 'restoration' && 'is-restore']">
              {{ item.recordType === 'restoration' ? '修缮记录' : '历史沿革' }}
            </text>
          </view>
          <text class="timeline-title">{{ item.title }}</text>
          <text class="body">{{ item.content }}</text>
        </view>
      </view>
      <view class="archive-file">CAD / BIM 资料当前支持在线预览，下载服务暂未开放。</view>
    </view>

    <view v-if="activeTab === 'restoration'" class="content-card heritage-card">
      <view class="section-head-line">
        <text class="section-title">数智修复观察</text>
        <text class="section-pill is-gold">修旧如旧</text>
      </view>
      <view v-if="galleryImages.length >= 2" class="restore-compare">
        <view class="restore-compare__panel" @tap="previewImage(galleryImages[0])">
          <image :src="galleryImages[0]" mode="aspectFill" class="restore-compare__img" />
          <text class="restore-compare__tag">历史风貌</text>
        </view>
        <view class="restore-compare__panel" @tap="previewImage(galleryImages[1])">
          <image :src="galleryImages[1]" mode="aspectFill" class="restore-compare__img" />
          <text class="restore-compare__tag is-teal">现状实录</text>
        </view>
      </view>
      <text class="body">{{ richText }}</text>
      <view class="restore-pillars">
        <view class="restore-pillar">
          <text class="restore-pillar__title">现状勘察</text>
          <text class="restore-pillar__desc">立面影像与构件留痕记录</text>
        </view>
        <view class="restore-pillar">
          <text class="restore-pillar__title">工艺留档</text>
          <text class="restore-pillar__desc">材料与传统工法可追溯</text>
        </view>
        <view class="restore-pillar">
          <text class="restore-pillar__title">动态监测</text>
          <text class="restore-pillar__desc">修缮节点持续归档更新</text>
        </view>
      </view>
    </view>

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
  border-radius: $heritage-radius-card;
  background: $heritage-media-placeholder;
}

.media-image {
  width: 100%;
  height: 100%;
  background: $heritage-media-placeholder;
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
  width: 88rpx;
  height: 88rpx;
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
  border-radius: 10rpx;
  background: $heritage-media-placeholder;
}

.media-strip__image {
  width: 178rpx;
  height: 104rpx;
  border-radius: 10rpx;
  background: $heritage-media-placeholder;
}

.media-strip__item.is-active {
  box-shadow: inset 0 0 0 5rpx $heritage-red, 0 6rpx 14rpx rgba(114, 29, 19, 0.2);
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
  font-size: 24rpx;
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
  min-height: 64rpx;
  padding: 0 24rpx;
  display: inline-flex;
  align-items: center;
  border: 1rpx solid rgba(255, 255, 255, .65);
  border-radius: $heritage-radius-control;
  color: #fff;
  background: rgba(0, 0, 0, .48);
  font-size: 24rpx;
}

.summary,
.content-card {
  margin-top: $heritage-space-2;
  padding: $heritage-space-2;
  border-radius: $heritage-radius-card;
}

.summary-actions {
  display: grid;
  grid-template-columns: 1fr;
  gap: $heritage-space-1;
  margin-top: $heritage-space-2;
}

.summary-actions.is-split {
  grid-template-columns: 1fr 1.5fr;
}

.title-row {
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
}

.name {
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 42rpx;
  font-weight: 800;
  line-height: 1.1;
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
  color: $heritage-text;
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
  margin-top: $heritage-space-2;
}

.section-head-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $heritage-space-1;
}

.section-title {
  display: block;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 32rpx;
  font-weight: 800;
}

.section-pill {
  flex: 0 0 auto;
  padding: 4rpx 14rpx;
  border: 1rpx solid rgba(132, 83, 54, 0.18);
  border-radius: $heritage-radius-pill;
  background: rgba(255, 248, 236, 0.8);
  color: $heritage-text-muted;
  font-size: 22rpx;
  font-weight: 700;
}

.section-pill.is-teal {
  border-color: rgba(47, 111, 104, 0.24);
  background: $heritage-teal-soft;
  color: $heritage-teal;
}

.section-pill.is-gold {
  border-color: $heritage-gold-border;
  background: $heritage-gold-soft;
  color: #7a5c32;
}

.display-gallery {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $heritage-space-1;
  margin-top: $heritage-space-2;
}

.display-gallery__img {
  width: 100%;
  height: 188rpx;
  border-radius: $heritage-radius-control;
  background: $heritage-media-placeholder;
}

.body {
  margin-top: 16rpx;
}

.timeline-list {
  margin-top: $heritage-space-2;
  padding-left: 12rpx;
}

.timeline-item {
  position: relative;
  padding: 6rpx 0 26rpx 36rpx;
  border-left: 2rpx solid rgba(189, 51, 37, 0.26);
}

.timeline-item:last-child {
  padding-bottom: 6rpx;
  border-left-color: transparent;
}

.timeline-item::before {
  content: "";
  position: absolute;
  left: -11rpx;
  top: 10rpx;
  width: 20rpx;
  height: 20rpx;
  box-sizing: border-box;
  border: 4rpx solid $heritage-red;
  border-radius: 50%;
  background: $heritage-surface;
}

.timeline-top {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.timeline-kind {
  padding: 2rpx 12rpx;
  border-radius: $heritage-radius-pill;
  background: $heritage-gold-soft;
  color: #7a5c32;
  font-size: 22rpx;
  font-weight: 700;
}

.timeline-kind.is-restore {
  background: $heritage-teal-soft;
  color: $heritage-teal;
}

.resource-list {
  display: grid;
  gap: 18rpx;
  margin-top: 22rpx;
}

.resource-card {
  display: flex;
  align-items: flex-start;
  gap: $heritage-space-1;
  padding: 20rpx;
  border: 1rpx solid rgba(115, 54, 35, 0.14);
  border-radius: $heritage-radius-control;
  background: rgba(255, 251, 245, 0.9);
  box-shadow: $heritage-shadow-rest;
}

.resource-card.is-locked {
  border-color: $heritage-gold-border;
  background: rgba(250, 242, 228, 0.82);
}

.resource-badge {
  flex: 0 0 auto;
  width: 78rpx;
  height: 78rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(47, 111, 104, 0.22);
  border-radius: $heritage-radius-control;
  background: $heritage-teal-soft;
  color: $heritage-teal;
  font-size: 22rpx;
  font-weight: 800;
}

.resource-card.is-locked .resource-badge {
  border-color: $heritage-gold-border;
  background: $heritage-gold-soft;
  color: #7a5c32;
}

.resource-main {
  flex: 1;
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
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 28rpx;
  font-weight: 800;
  line-height: 1.28;
}

.resource-status {
  flex: none;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 1.3;
}

.resource-status.can-preview {
  background: $heritage-teal-soft;
  color: $heritage-teal;
}

.resource-status.is-auth {
  border: 1rpx solid $heritage-gold-border;
  background: $heritage-gold-soft;
  color: #7a5c32;
}

.resource-desc {
  display: block;
  margin-top: 10rpx;
  color: $heritage-text-muted;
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
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(110, 70, 45, 0.08);
  color: #6a4a38;
  font-size: 22rpx;
  font-weight: 700;
}

.resource-action {
  margin-top: $heritage-space-1;
}

.timeline-heading {
  margin-top: 32rpx;
}

.timeline-date,
.timeline-title {
  display: block;
}

.timeline-date {
  color: $heritage-red;
  font-size: 26rpx;
  font-weight: 800;
}

.timeline-title {
  margin-top: 6rpx;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 28rpx;
  font-weight: 800;
}

.archive-file {
  margin-top: 20rpx;
  padding: 18rpx 20rpx;
  border: 1rpx solid $heritage-gold-border;
  border-radius: $heritage-radius-control;
  background: $heritage-gold-soft;
  color: #7a5c32;
}

.restore-compare {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $heritage-space-1;
  margin-top: $heritage-space-2;
}

.restore-compare__panel {
  position: relative;
  overflow: hidden;
  border-radius: $heritage-radius-control;
  background: $heritage-media-placeholder;
}

.restore-compare__img {
  display: block;
  width: 100%;
  height: 186rpx;
}

.restore-compare__tag {
  position: absolute;
  left: 12rpx;
  top: 12rpx;
  padding: 4rpx 12rpx;
  border-radius: $heritage-radius-pill;
  background: rgba(43, 24, 16, 0.72);
  color: $heritage-cream;
  font-size: 22rpx;
  font-weight: 700;
}

.restore-compare__tag.is-teal {
  background: rgba(47, 111, 104, 0.88);
}

.restore-pillars {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12rpx;
  margin-top: $heritage-space-2;
}

.restore-pillar {
  padding: 16rpx 12rpx;
  border: 1rpx solid rgba(132, 83, 54, 0.12);
  border-radius: $heritage-radius-control;
  background: rgba(255, 251, 245, 0.85);
}

.restore-pillar__title,
.restore-pillar__desc {
  display: block;
}

.restore-pillar__title {
  color: $heritage-ink;
  font-size: 24rpx;
  font-weight: 800;
}

.restore-pillar__desc {
  margin-top: 6rpx;
  color: $heritage-text-muted;
  font-size: 22rpx;
  line-height: 1.35;
}
</style>
