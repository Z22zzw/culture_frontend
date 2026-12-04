<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, onMounted, ref } from "vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { request } from "@/api/request";
import { cultureApi } from "@/api/culture";
import { openPage } from "@/utils/navigation";

interface PanoramaBuilding { id: number; name: string; address: string; coverImage: string; thumbnail: string; panoramaUrl: string }
const loading = ref(true);
const loadError = ref(false);
const list = ref<PanoramaBuilding[]>([]);
const buildingCover = ref("");
const lanternCover = ref("");
const load = async () => {
  loadError.value = false;
  try { list.value = await request<PanoramaBuilding[]>({ url: "/panoramas", method: "GET" }); } catch { list.value = []; loadError.value = true; } finally { loading.value = false; }
  // 暂无已发布全景建筑时，底图先借用建筑列表首建筑的普通封面，后续有全景内容再替换
  try { buildingCover.value = (await cultureApi.getBuildings({ page: 1, pageSize: 1 })).list[0]?.coverImage || ""; } catch { buildingCover.value = ""; }
  try { lanternCover.value = (await cultureApi.getLanternFestivalArticles(1, 1)).list[0]?.coverURL || ""; } catch { lanternCover.value = ""; }
};
const panoramaCover = computed(() => list.value[0]?.thumbnail || list.value[0]?.coverImage || buildingCover.value || "");
const openPanorama = () => {
  openPage(`/pages/panorama/index?id=${list.value[0]?.id || 1}`);
};
onMounted(load);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="3D全景和非遗灯会" active-tab="home" show-back compact>
    <view class="panorama-list-page">
      <view v-if="loadError" class="load-error">
        <text>全景列表暂时没有加载出来</text>
        <HeritageButton variant="text" size="sm" @click="load">重试</HeritageButton>
      </view>
      <view class="entry-grid">
        <button class="entry-card panorama-entry" hover-class="is-pressed" :hover-stay-time="60" @tap="openPanorama">
          <image v-if="panoramaCover" :src="panoramaCover" mode="aspectFill" class="entry-photo" />
          <view v-if="panoramaCover" class="entry-shade" />
          <view class="entry-icon">360°</view>
          <view class="entry-copy">
            <text class="entry-title">3D全景</text>
            <text class="entry-desc">进入建筑空间导览</text>
          </view>
          <HeritageIcon class="entry-arrow" name="chevron" :size="36" />
        </button>
        <button class="entry-card lantern-entry" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage('/pages/lantern-festival/index')">
          <image v-if="lanternCover" :src="lanternCover" mode="aspectFill" class="entry-photo" />
          <view v-if="lanternCover" class="entry-shade" />
          <view class="entry-icon">灯</view>
          <view class="entry-copy">
            <text class="entry-title">非遗灯会</text>
            <text class="entry-desc">阅读灯彩技艺与文化故事</text>
          </view>
          <HeritageIcon class="entry-arrow" name="chevron" :size="36" />
        </button>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
/* 卡片只填充“标题区 + TabBar 预留区”之间的中间区域，不允许滚动。
   标题区高度由 HeritageShell 通过 --shell-compact-hero-top 暴露（状态栏 + 胶囊按钮，动态值），
   94rpx 为 compact 标题区附加高度，132rpx 为内容区为固定 TabBar 预留的 padding-bottom。 */
.panorama-list-page {
  box-sizing: border-box;
  display: block;
  height: calc(100vh - var(--shell-compact-hero-top, 84px) - 94rpx - 132rpx - env(safe-area-inset-bottom));
  min-height: 0;
  overflow: hidden;
}

.entry-grid {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: repeat(2, minmax(0, 1fr));
  height: 100%;
  min-height: 0;
  gap: 16rpx;
  overflow: hidden;
}

.entry-card {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 40rpx;
  border: 0;
  border-radius: 18rpx;
  overflow: hidden;
  color: $heritage-paper;
  text-align: left;
  box-shadow: 0 12rpx 24rpx rgba(67, 30, 20, 0.14);
}

/* 无首图时回退到品牌渐变底 */
.panorama-entry {
  background: linear-gradient(145deg, #214f50, #152e38 72%, #0f2029);
}

.lantern-entry {
  background: linear-gradient(145deg, #9a3422, #641916 72%, #43110e);
}

.entry-photo {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}

/* 首图之上的暗色遮罩，保证白色文案可读；分别沿用蓝/红品牌色调 */
.entry-shade {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}

.panorama-entry .entry-shade {
  background: linear-gradient(180deg, rgba(15, 32, 41, 0.2) 0%, rgba(15, 32, 41, 0.5) 62%, rgba(10, 22, 28, 0.66) 100%);
}

.lantern-entry .entry-shade {
  background: linear-gradient(180deg, rgba(67, 17, 14, 0.2) 0%, rgba(67, 17, 14, 0.48) 62%, rgba(45, 10, 8, 0.66) 100%);
}

.entry-icon {
  position: relative;
  z-index: 1;
  display: grid;
  width: 84rpx;
  height: 84rpx;
  place-items: center;
  margin-bottom: auto;
  border: 1rpx solid rgba($heritage-white, 0.58);
  border-radius: 50%;
  font-family: FengYaSong, "KaiTi", serif;
  font-size: 30rpx;
  font-weight: 700;
}

.entry-copy {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 8rpx;
}

.entry-title {
  font-family: FengYaSong, "KaiTi", serif;
  font-size: 38rpx;
  font-weight: 700;
}

.entry-desc {
  font-size: 24rpx;
  opacity: 0.84;
}

.entry-arrow {
  z-index: 1;
  position: absolute;
  right: 24rpx;
  bottom: 22rpx;
  opacity: 0.9;
  filter: brightness(0) invert(1);
}

.entry-card {
  @include heritage-pressable(0.99, 0.94);
}

.load-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 $heritage-space-2 $heritage-space-1;
  color: $heritage-text-muted;
  font-size: 26rpx;
}
</style>
