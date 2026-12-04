<script setup lang="ts">
import { onMounted, ref } from "vue";
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { request } from "@/api/request";
import { openPage } from "@/utils/navigation";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";

interface PanoramaBuilding { id: number; name: string; address: string; coverImage: string; thumbnail: string }
const loadError = ref("");
const loading = ref(true); const list = ref<PanoramaBuilding[]>([]);
const load = async () => {
  loading.value = true;
  loadError.value = "";
  try {
    list.value = await request<PanoramaBuilding[]>({ url: "/panoramas", method: "GET" });
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : "网络开小差了";
  } finally {
    loading.value = false;
  }
};
onMounted(load);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/panorama/list", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>
<template>
  <HeritageShell title="3D全景" show-back compact>
    <view class="page">
      <view class="intro heritage-card"><text class="desc">这里汇集已上线的建筑全景导览，带你沉浸式了解建筑空间。</text></view>
      <HeritageState v-if="loading" type="loading" title="正在加载全景建筑" description="请稍候" />
      <HeritageState v-else-if="loadError" type="error" title="全景列表加载失败" :description="loadError" action-text="重试" @action="load" />
      <HeritageState v-else-if="!list.length" type="empty" title="暂时还没有建筑全景" description="全景导览正在准备中，敬请期待。" />
      <view v-else class="list">
        <button v-for="item in list" :key="item.id" class="card heritage-card" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage(`/pages/panorama/index?id=${item.id}`)">
          <image :src="item.thumbnail || item.coverImage" mode="aspectFill" />
          <view class="shade" />
          <view class="copy">
            <text class="play">360°</text>
            <text class="name">{{ item.name }}</text>
            <text class="address">{{ item.address }}</text>
          </view>
        </button>
      </view>
    </view>
  </HeritageShell>
</template>
<style scoped lang="scss">
.page {
  display: grid;
  gap: 20rpx;
}

.intro {
  display: grid;
  gap: 10rpx;
}

.eyebrow {
  color: $heritage-brown;
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: .12em;
}

.title {
  color: $heritage-ink;
  font-family: FengYaSong,"KaiTi",serif;
  font-size: 44rpx;
  font-weight: 700;
}

.desc {
  color: $heritage-text-muted;
  font-size: 24rpx;
  line-height: 1.65;
}

.list {
  display: grid;
  gap: 18rpx;
}

.card {
  position: relative;
  width: 100%;
  height: 360rpx;
  overflow: hidden;
  padding: 0;
  border: 0;
  text-align: left;
  background: $heritage-dark-warm;
}

.card image,
.shade {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.shade {
  background: linear-gradient(0deg,rgba($heritage-black, .72),rgba($heritage-black, .04) 65%);
}

.copy {
  position: absolute;
  right: 24rpx;
  bottom: 22rpx;
  left: 24rpx;
  display: grid;
  gap: 8rpx;
  color: $heritage-white;
}

.play {
  justify-self: start;
  padding: 5rpx 12rpx;
  border: 1rpx solid rgba($heritage-white, .7);
  border-radius: 99rpx;
  font-size: 24rpx;
}

.name {
  font-size: 32rpx;
  font-weight: 700;
}

.address {
  overflow: hidden;
  color: rgba($heritage-white, .8);
  font-size: 24rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card {
  @include heritage-pressable(0.99, 0.94);
}
</style>
