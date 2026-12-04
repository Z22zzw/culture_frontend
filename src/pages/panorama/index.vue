<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, onMounted, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";

interface PanoramaHotspot {
  id: string;
  title: string;
  body: string;
  x: number;
  y: number;
}

interface PanoramaScene {
  key: string;
  title: string;
  subtitle: string;
  image: string;
  hotspots: PanoramaHotspot[];
}

const id = ref(1);
const url = ref("");
const thumbnail = ref("");
const name = ref("");
const gallery = ref<string[]>([]);
const activeSceneIndex = ref(0);
const angle = ref(0);
const zoomed = ref(false);
const viewingExternalPanorama = ref(false);

onLoad((query) => {
  id.value = Number(query?.id || 1);
});

const scenes = computed<PanoramaScene[]>(() => {
  const cover = thumbnail.value || gallery.value[0] || "";
  return [
    {
      key: "street",
      title: "街角视角",
      subtitle: "观察建筑和街巷关系",
      image: cover,
      hotspots: [
        { id: "corner", title: "转角体量", body: "转角弧面强化了街角识别度，也是建筑展示价值最高的位置。", x: 38, y: 42 },
        { id: "balcony", title: "连续阳台", body: "阳台节奏和立面开窗共同形成近代公寓的水平线条。", x: 62, y: 34 },
      ],
    },
    {
      key: "facade",
      title: "立面细部",
      subtitle: "查看材料、窗洞和装饰线脚",
      image: gallery.value[1] || cover,
      hotspots: [
        { id: "window", title: "窗洞比例", body: "窗洞比例和墙面留白决定了立面秩序，修缮时需要保持原有尺度。", x: 48, y: 36 },
        { id: "cornice", title: "檐口线脚", body: "檐口线脚是外立面清洗和局部加固的重点构件。", x: 58, y: 18 },
      ],
    },
    {
      key: "entry",
      title: "入口节点",
      subtitle: "公众导览入口动线",
      image: gallery.value[2] || cover,
      hotspots: [
        { id: "entry", title: "入口界面", body: "入口节点适合承载导览、预约和文创活动的线下触点。", x: 45, y: 58 },
        { id: "sign", title: "保护标识", body: "保护标识需要在不破坏立面秩序的前提下保持清晰可读。", x: 68, y: 48 },
      ],
    },
  ];
});

const activeScene = computed(() => scenes.value[activeSceneIndex.value] || scenes.value[0]);

const viewerImageStyle = computed(() => {
  const offset = Math.round(Math.sin((angle.value / 180) * Math.PI) * -18);
  return {
    transform: `scale(${zoomed.value ? 1.14 : 1.04}) translateX(${offset}rpx)`,
  };
});

const rotate = (step: number) => {
  angle.value = (angle.value + step + 360) % 360;
};

const selectScene = (index: number) => {
  activeSceneIndex.value = index;
  angle.value = index * 45;
  zoomed.value = false;
};

const showHotspot = (hotspot: PanoramaHotspot) => {
  uni.showModal({
    title: hotspot.title,
    content: hotspot.body,
    showCancel: false,
    confirmText: "知道了",
  });
};

const enterExternalPanorama = () => { viewingExternalPanorama.value = true; };

onMounted(async () => {
  const detail = await cultureApi.getBuildingDetail(id.value);
  url.value = detail.panorama?.url || "";
  thumbnail.value = detail.panorama?.thumbnail || detail.coverImage;
  gallery.value = [detail.coverImage, ...(detail.galleryImages || []), detail.panorama?.thumbnail].filter(Boolean) as string[];
  name.value = detail.name;
});
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <view class="panorama-page">
    <web-view v-if="url && viewingExternalPanorama" :src="url" />
    <HeritageShell v-else title="3D全景" show-back no-tab-bar compact>
      <view class="viewer heritage-card">
        <view class="viewer-frame">
          <image :src="activeScene?.image || thumbnail" mode="aspectFill" class="viewer-image" :style="viewerImageStyle" />
          <view class="viewer-vignette" />
          <button
            v-for="hotspot in activeScene?.hotspots || []"
            :key="hotspot.id"
            class="hotspot"
            :style="{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }"
            @tap.stop="showHotspot(hotspot)"
          >
            <text class="hotspot-dot" />
            <text class="hotspot-label">{{ hotspot.title }}</text>
          </button>
          <view class="compass">
            <text>{{ angle }}°</text>
            <text>{{ zoomed ? '近景' : '全景' }}</text>
          </view>
        </view>

        <view class="control-row">
          <button class="control" hover-class="is-pressed" :hover-stay-time="60" @tap="rotate(-30)">左转</button>
          <button class="control" hover-class="is-pressed" :hover-stay-time="60" @tap="zoomed = !zoomed">{{ zoomed ? '还原' : '放大' }}</button>
          <button class="control" hover-class="is-pressed" :hover-stay-time="60" @tap="rotate(30)">右转</button>
        </view>

        <scroll-view class="scene-strip" scroll-x :show-scrollbar="false">
          <view class="scene-track">
            <button
              v-for="(scene, index) in scenes"
              :key="scene.key"
              :class="['scene-pill', index === activeSceneIndex && 'is-active']"
              @tap="selectScene(index)"
            >
              <text>{{ scene.title }}</text>
            </button>
          </view>
        </scroll-view>

        <view class="fallback-copy">
          <text class="title">{{ name || '全景资源' }}全景导览</text>
          <text class="body">{{ activeScene?.subtitle }}。你可以浏览建筑图片、切换视角并查看热点说明，完整沉浸式体验即将开放。</text>
        </view>
      </view>

      <view v-if="url" class="enter-panorama">
        <HeritageButton block @click="enterExternalPanorama">进入 3D 全景体验</HeritageButton>
      </view>

      <view class="hotspot-list heritage-card">
        <text class="list-title">当前视角热点</text>
        <view v-for="hotspot in activeScene?.hotspots || []" :key="`list-${hotspot.id}`" class="hotspot-item" hover-class="is-pressed" :hover-stay-time="60" @tap="showHotspot(hotspot)">
          <text class="hotspot-item__title">{{ hotspot.title }}</text>
          <text class="hotspot-item__body">{{ hotspot.body }}</text>
        </view>
      </view>

    </HeritageShell>
  </view>
</template>

<style scoped lang="scss">
.panorama-page {
  min-height: 100vh;
}

web-view {
  width: 100vw;
  height: 100vh;
}

.viewer {
  overflow: hidden;
}

.viewer-frame {
  position: relative;
  height: 560rpx;
  overflow: hidden;
  border-radius: 10rpx 10rpx 0 0;
  background: #2b2a27;
}

.viewer-image {
  width: 112%;
  height: 100%;
  margin-left: -6%;
  transition: transform 260ms ease;
}

.viewer-vignette {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 50% 38%, rgba(255, 246, 228, 0) 0%, rgba(45, 26, 17, 0.08) 48%, rgba(45, 26, 17, 0.36) 100%),
    linear-gradient(180deg, rgba(41, 24, 17, 0.04), rgba(41, 24, 17, 0.34));
  pointer-events: none;
}

.hotspot {
  position: absolute;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  width: auto;
  height: 72rpx;
  margin: 0;
  padding: 0 18rpx 0 12rpx;
  border: 1rpx solid rgba(255, 247, 232, 0.72);
  border-radius: 999rpx;
  background: rgba(105, 23, 13, 0.72);
  color: $heritage-paper;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 72rpx;
  transform: translate(-18rpx, -18rpx);
  backdrop-filter: blur(8rpx);
}

.hotspot::after,
.control::after,
.scene-pill::after {
  border: 0;
}

.hotspot-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #f9d36c;
  box-shadow: 0 0 0 8rpx rgba(249, 211, 108, 0.18);
}

.hotspot-label {
  white-space: nowrap;
}

.compass {
  position: absolute;
  right: 18rpx;
  bottom: 18rpx;
  z-index: 2;
  display: grid;
  gap: 2rpx;
  min-width: 94rpx;
  padding: 10rpx 12rpx;
  border-radius: 8rpx;
  background: rgba(255, 248, 237, 0.82);
  color: $heritage-red-deep;
  text-align: center;
  font-size: 24rpx;
  font-weight: 800;
}

.control-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14rpx;
  padding: 18rpx 20rpx 0;
}

.control {
  height: $heritage-tap-min;
  border-radius: $heritage-radius-pill;
  background: rgba($heritage-red, 0.1);
  color: $heritage-red-dark;
  font-size: 28rpx;
  font-weight: 800;
  line-height: $heritage-tap-min;
  @include heritage-pressable(0.97, 0.85);
}

.scene-strip {
  width: 100%;
  margin-top: 18rpx;
  overflow: hidden;
  white-space: nowrap;
}

.scene-track {
  display: inline-flex;
  gap: 12rpx;
  padding: 0 20rpx;
}

.scene-pill {
  width: auto;
  height: 72rpx;
  margin: 0;
  padding: 0 $heritage-space-2;
  border: 1rpx solid rgba(119, 69, 41, 0.18);
  border-radius: 999rpx;
  background: rgba(255, 249, 239, 0.66);
  color: $heritage-ink;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 72rpx;
}

.scene-pill.is-active {
  background: linear-gradient(180deg, #c43b2a 0%, #981f18 100%);
  color: $heritage-paper;
}

.fallback-copy {
  padding: 22rpx 24rpx 28rpx;
}

.title,
.body,
.list-title,
.hotspot-item__title,
.hotspot-item__body {
  display: block;
}

.title {
  color: $heritage-ink;
  font-size: 36rpx;
  font-weight: 800;
}

.body {
  margin-top: 14rpx;
  color: $heritage-text-body;
  font-size: 26rpx;
  line-height: 1.6;
}

.hotspot-list {
  display: grid;
  gap: 14rpx;
  margin-top: 18rpx;
  padding: 24rpx;
}

.lantern-card {
  display: flex;
  align-items: center;
  gap: 18rpx;
  margin-top: 20rpx;
  padding: 24rpx;
  background: linear-gradient(120deg,#701f16,#b94728);
  color: $heritage-paper;
}

.lantern-mark {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 82rpx;
  height: 82rpx;
  border: 1rpx solid rgba(255,255,255,.55);
  border-radius: 50%;
  font-family: "FengYaSong","STKaiti","KaiTi","Songti SC",serif;
  font-size: 42rpx;
}

.lantern-copy {
  display: grid;
  gap: 5rpx;
  min-width: 0;
  flex: 1;
}

.lantern-kicker {
  font-size: 24rpx;
  letter-spacing: 1rpx;
  opacity: .72;
}

.lantern-title {
  font-family: "FengYaSong","STKaiti","KaiTi","Songti SC",serif;
  font-size: 32rpx;
  font-weight: 700;
}

.lantern-desc {
  font-size: 24rpx;
  line-height: 1.45;
  opacity: .9;
}

.lantern-arrow {
  font-size: 52rpx;
  font-weight: 200;
}

.enter-panorama {
  width: 100%;
  margin-top: 20rpx;
  border-radius: 12rpx;
  background: $heritage-red-deep;
  color: $heritage-paper;
  font-size: 26rpx;
  font-weight: 700;
}

.list-title {
  color: $heritage-ink;
  font-size: 30rpx;
  font-weight: 800;
}

.hotspot-item {
  padding: 18rpx 0 18rpx 22rpx;
  border-left: 4rpx solid rgba($heritage-red, 0.38);
}

.hotspot-item__title {
  color: $heritage-red-deep;
  font-size: 26rpx;
  font-weight: 800;
}

.hotspot-item__body {
  margin-top: 6rpx;
  color: $heritage-text-body;
  font-size: 24rpx;
  line-height: 1.5;
}
</style>
