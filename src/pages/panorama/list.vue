<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, ref } from "vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { request } from "@/api/request";
import { openPage } from "@/utils/navigation";

interface PanoramaBuilding { id: number; name: string; address: string; coverImage: string; thumbnail: string; panoramaUrl: string }
const loading = ref(true);
const list = ref<PanoramaBuilding[]>([]);
const load = async () => { try { list.value = await request<PanoramaBuilding[]>({ url: "/panoramas", method: "GET" }); } finally { loading.value = false; } };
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
      <view class="entry-grid">
        <button class="entry-card panorama-entry" @tap="openPanorama"><view class="entry-icon">360°</view><view class="entry-copy"><text class="entry-title">3D全景</text><text class="entry-desc">进入建筑空间导览</text></view><text class="entry-arrow">›</text></button>
        <button class="entry-card lantern-entry" @tap="openPage('/pages/lantern-festival/index')"><view class="entry-icon">灯</view><view class="entry-copy"><text class="entry-title">非遗灯会</text><text class="entry-desc">阅读灯彩技艺与文化故事</text></view><text class="entry-arrow">›</text></button>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.panorama-list-page{display:grid;gap:24rpx}.entry-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18rpx}.entry-card{display:flex;min-height:300rpx;flex-direction:column;align-items:flex-start;justify-content:flex-end;position:relative;width:100%;padding:28rpx;border:0;border-radius:18rpx;overflow:hidden;color:#fff8e8;text-align:left;box-shadow:0 12rpx 24rpx rgba(67,30,20,.14)}.panorama-entry{background:linear-gradient(145deg,#214f50,#152e38 72%,#0f2029)}.lantern-entry{background:linear-gradient(145deg,#9a3422,#641916 72%,#43110e)}.entry-icon{display:grid;width:84rpx;height:84rpx;place-items:center;margin-bottom:auto;border:1rpx solid rgba(255,255,255,.58);border-radius:50%;font-family:FengYaSong,"KaiTi",serif;font-size:30rpx;font-weight:700}.entry-copy{display:grid;gap:8rpx}.entry-title{font-family:FengYaSong,"KaiTi",serif;font-size:38rpx;font-weight:700}.entry-desc{font-size:22rpx;opacity:.84}.entry-arrow{position:absolute;right:24rpx;bottom:22rpx;font-size:52rpx;font-weight:200;opacity:.82}
</style>
<style scoped lang="scss">/* 标题区与底部 TabBar 占用固定空间，卡片只填充中间区域 */.panorama-list-page{box-sizing:border-box;display:block;height:calc(100vh - 180rpx - 132rpx - env(safe-area-inset-bottom));min-height:0;overflow:hidden}.entry-grid{box-sizing:border-box;display:grid;grid-template-columns:1fr;grid-template-rows:repeat(2,minmax(0,1fr));height:100%;min-height:0;gap:20rpx;overflow:hidden}.entry-card{box-sizing:border-box;width:100%;height:100%;min-height:0;padding:40rpx}</style>
<style scoped lang="scss">.panorama-list-page{box-sizing:border-box;display:block;height:calc(100vh - 170rpx);min-height:0;overflow:hidden}.entry-grid{box-sizing:border-box;height:100%;min-height:0;gap:16rpx;overflow:hidden}.entry-card{box-sizing:border-box;height:100%;min-height:0}</style>
