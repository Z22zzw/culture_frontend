<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, ref } from "vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { request } from "@/api/request";
import { openPage } from "@/utils/navigation";

interface PanoramaBuilding { id: number; name: string; address: string; coverImage: string; thumbnail: string; panoramaUrl: string }
const loading = ref(true);
const list = ref<PanoramaBuilding[]>([]);
const load = async () => { try { list.value = await request<PanoramaBuilding[]>({ url: "/panoramas", method: "GET" }); } finally { loading.value = false; } };
onMounted(load);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="3D 全景" active-tab="home" show-back compact>
    <view class="panorama-list-page">
      <view class="intro heritage-card"><text class="eyebrow">PANORAMA COLLECTION</text><text class="title">建筑 3D 全景</text><text class="desc">仅展示已配置真实全景图的建筑。进入后可沉浸式查看建筑空间。</text></view>
      <HeritageState v-if="loading" type="loading" title="正在加载全景建筑" description="请稍候" />
      <HeritageState v-else-if="!list.length" type="empty" title="暂未发布 3D 全景" description="运营人员上传全景图并启用后，会在这里展示。" />
      <view v-else class="list"><button v-for="item in list" :key="item.id" class="card heritage-card" @tap="openPage(`/pages/panorama/index?id=${item.id}`)"><image :src="item.thumbnail || item.coverImage" mode="aspectFill" /><view class="shade"/><view class="copy"><text class="play">360°</text><text class="name">{{ item.name }}</text><text class="address">{{ item.address }}</text></view></button></view>
      <button class="lantern-entry heritage-card" @tap="openPage('/pages/lantern-festival/index')"><view class="lantern-entry-mark">灯</view><view><text class="lantern-entry-title">非遗灯会</text><text class="lantern-entry-desc">赏灯彩、读故事，了解传统灯会的技艺与习俗</text></view><text class="lantern-entry-arrow">›</text></button>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.panorama-list-page{display:grid;gap:20rpx}.intro{display:grid;gap:10rpx}.eyebrow{color:#967341;font-size:21rpx;font-weight:700;letter-spacing:.12em}.title{color:#5d160c;font-family:FengYaSong,"KaiTi",serif;font-size:44rpx;font-weight:700}.desc{color:#6e6259;font-size:25rpx;line-height:1.65}.list{display:grid;gap:18rpx}.card{position:relative;width:100%;height:360rpx;overflow:hidden;padding:0;border:0;text-align:left;background:#2b211d}.card image,.shade{position:absolute;inset:0;width:100%;height:100%}.shade{background:linear-gradient(0deg,rgba(0,0,0,.72),rgba(0,0,0,.04) 65%)}.copy{position:absolute;right:24rpx;bottom:22rpx;left:24rpx;display:grid;gap:8rpx;color:#fff}.play{justify-self:start;padding:5rpx 12rpx;border:1rpx solid rgba(255,255,255,.7);border-radius:99rpx;font-size:21rpx}.name{font-size:34rpx;font-weight:700}.address{overflow:hidden;color:rgba(255,255,255,.8);font-size:22rpx;text-overflow:ellipsis;white-space:nowrap}
.lantern-entry{display:flex;width:100%;align-items:center;gap:18rpx;padding:24rpx;border:0;border-radius:16rpx;background:linear-gradient(120deg,#701f16,#b94728);color:#fff8e8;text-align:left}.lantern-entry-mark{display:grid;width:76rpx;height:76rpx;flex:0 0 auto;place-items:center;border:1rpx solid rgba(255,255,255,.55);border-radius:50%;font-family:FengYaSong,"KaiTi",serif;font-size:38rpx}.lantern-entry-title,.lantern-entry-desc{display:block}.lantern-entry-title{font-family:FengYaSong,"KaiTi",serif;font-size:31rpx;font-weight:700}.lantern-entry-desc{margin-top:5rpx;font-size:21rpx;opacity:.84}.lantern-entry-arrow{margin-left:auto;font-size:52rpx;font-weight:200}
</style>
