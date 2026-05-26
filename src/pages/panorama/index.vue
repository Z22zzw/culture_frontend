<script setup lang="ts">
import { onMounted, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { cultureApi } from "@/api/culture";

const id = ref(1);
const url = ref("");
const thumbnail = ref("");

onLoad((query) => {
  id.value = Number(query?.id || 1);
});

onMounted(async () => {
  const detail = await cultureApi.getBuildingDetail(id.value);
  url.value = detail.panorama?.url || "";
  thumbnail.value = detail.panorama?.thumbnail || detail.coverImage;
});
</script>

<template>
  <view class="panorama-page">
    <web-view v-if="url" :src="url" />
    <view v-else class="fallback">
      <image :src="thumbnail" mode="aspectFill" class="fallback-image" />
      <view class="fallback-copy">
        <text class="title">全景资源暂未就绪</text>
        <text class="body">业务域名或全景素材配置完成后，将在此页加载 web-view H5 全景。</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.panorama-page,
.fallback,
.fallback-image {
  width: 100vw;
  height: 100vh;
}

.fallback {
  position: relative;
  background: #2b2a27;
}

.fallback-image {
  opacity: 0.78;
}

.fallback-copy {
  position: absolute;
  left: 40rpx;
  right: 40rpx;
  bottom: 80rpx;
  color: #fff;
}

.title,
.body {
  display: block;
}

.title {
  font-size: 40rpx;
  font-weight: 600;
}

.body {
  margin-top: 18rpx;
  font-size: 28rpx;
  line-height: 1.6;
}
</style>
