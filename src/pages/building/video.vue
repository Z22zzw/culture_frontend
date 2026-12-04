<script setup lang="ts">
import { computed, ref } from "vue";
import { onLoad, onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";

const url = ref("");
const thumbnail = ref("");
const title = ref("建筑视频");
const orientation = ref<"portrait" | "landscape" | "square" | "unknown">("unknown");

onLoad((query) => {
  url.value = decodeURIComponent(String(query?.url || ""));
  thumbnail.value = decodeURIComponent(String(query?.thumbnail || ""));
  title.value = decodeURIComponent(String(query?.title || "建筑视频"));
  const received = String(query?.orientation || "unknown");
  orientation.value = ["portrait", "landscape", "square", "unknown"].includes(received)
    ? received as typeof orientation.value
    : "unknown";
});

const isPortrait = computed(() => orientation.value === "portrait");
const playerMode = computed(() => isPortrait.value ? "portrait" : "landscape");

const requestFullscreen = () => {
  // requestFullScreen 必须由用户手势触发；竖屏保持 0，横屏按常见视频方向 90。
  uni.createVideoContext("building-video").requestFullScreen({ direction: isPortrait.value ? 0 : 90 });
};

onShareAppMessage(() => ({ title: title.value || APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: title.value || APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell :title="title" show-back no-tab-bar compact>
    <view :class="['video-page', `video-page--${playerMode}`]">
      <video
        id="building-video"
        :src="url"
        :poster="thumbnail"
        :direction="isPortrait ? 0 : 90"
        object-fit="contain"
        :class="['building-video', isPortrait && 'building-video--portrait']"
        controls
        autoplay
        show-fullscreen-btn
      />
      <view class="video-hint">
        <text>{{ isPortrait ? '竖屏视频已铺满画面' : '横屏视频以 16:9 黑底播放' }}</text>
        <button class="video-fullscreen" hover-class="is-pressed" :hover-stay-time="60" @tap="requestFullscreen">全屏播放</button>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.video-page { display: grid; gap: 18rpx; min-height: calc(100vh - 160rpx); background: $heritage-black; }
.video-page--portrait { align-items: stretch; }
.building-video { display: block; width: 100%; aspect-ratio: 16 / 9; background: $heritage-black; }
.building-video--portrait { height: calc(100vh - 160rpx); aspect-ratio: auto; }
.video-hint { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; padding: 0 22rpx 22rpx; color: #d9d9d9; font-size: 24rpx; }
.video-fullscreen {
  min-height: $heritage-button-md;
  margin: 0;
  padding: 0 $heritage-space-2;
  display: flex;
  align-items: center;
  border: 1rpx solid rgba($heritage-white, 0.45);
  border-radius: $heritage-radius-pill;
  color: $heritage-white;
  font-size: 26rpx;
  background: transparent;
  @include heritage-pressable(0.97, 0.8);
}
</style>
