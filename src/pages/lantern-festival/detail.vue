<script setup lang="ts">
import { onLoad, onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { computed, onMounted, ref } from "vue";
import HeritagePreviewModal from "@/components/ui/HeritagePreviewModal.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import type { LanternFestivalArticle } from "@/types/domain";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
const article = ref<LanternFestivalArticle>(); const failed = ref(false); let id=0;
const previewImageIndex = ref(-1);
const galleryImages = computed(() => {
  const content = String(article.value?.content || "");
  const images = Array.from(content.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)).map((m) => m[1]);
  return [...new Set([article.value?.coverURL, ...images].filter(Boolean) as string[])];
});
const renderedContent = computed(() => String(article.value?.content || "").replace(/<img\b([^>]*)>/gi, (_match, attrs) => {
  const cleanAttrs = String(attrs).replace(/\sstyle\s*=\s*("[^"]*"|'[^']*')/i, "");
  return `<img${cleanAttrs} style="display:block;max-width:100%;width:auto;height:auto;object-fit:contain;">`;
}));
onLoad((q) => { id = Number(q?.id || 0); });
const load = async () => {
  failed.value = false;
  try {
    article.value = await cultureApi.getLanternFestivalArticle(id);
  } catch (_) {
    failed.value = true;
  }
};
onMounted(load);
const previewImage = (index: number) => { previewImageIndex.value = index; };
const previewCover = () => { if (article.value?.coverURL) previewImage(0); };
const handleRichTextTap = (event: any) => {
  const src = event?.target?.attrs?.src || event?.detail?.attrs?.src || event?.target?.dataset?.src;
  if (!src) return;
  const index = galleryImages.value.indexOf(src);
  if (index >= 0) previewImage(index);
};
const date=(v?:number)=>v?new Date(v).toLocaleDateString("zh-CN"):"";
const shareTitle=()=>article.value?.title||APP_SHARE_TITLE;
onShareAppMessage(()=>({title:shareTitle(),path:`/pages/lantern-festival/detail?id=${id}`,imageUrl:SHARE_COVER_IMAGE}));
onShareTimeline(()=>({title:shareTitle(),query:`id=${id}`,imageUrl:SHARE_COVER_IMAGE}));
</script>
<template>
  <HeritageShell title="非遗灯会" show-back no-tab-bar compact :overlay-active="previewImageIndex >= 0">
    <view v-if="article" class="article">
      <text class="kicker">非遗灯会</text>
      <text class="title">{{ article.title }}</text>
      <text class="date">{{ date(article.publishedAt) }}　汉嘉数字文保</text>
      <image v-if="article.coverURL" :src="article.coverURL" mode="widthFix" class="cover" @tap="previewCover" />
      <rich-text class="rich" :nodes="renderedContent" @tap="handleRichTextTap" />
    </view>
    <HeritageState v-else-if="failed" type="error" title="文章暂时打不开" description="文章可能暂未发布，或网络不稳定。" action-text="重试" @action="load" />
    <HeritageState v-else type="loading" title="正在打开文章" description="请稍候" />
    <HeritagePreviewModal v-model:index="previewImageIndex" :images="galleryImages" />
  </HeritageShell>
</template>
<style scoped lang="scss">
.article {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  padding: 42rpx 38rpx 78rpx;
  background: $heritage-paper;
}

.kicker {
  color: $heritage-red;
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 3rpx;
}

.title {
  display: block;
  margin: 15rpx 0;
  color: $heritage-text;
  font-family: "FengYaSong","STKaiti","KaiTi","Songti SC",serif;
  font-size: 46rpx;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.date {
  display: block;
  padding-bottom: 28rpx;
  color: $heritage-text-soft;
  font-size: 24rpx;
}

.cover {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
  margin-bottom: 30rpx;
  border-radius: 10rpx;
}

.rich {
  display: block;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  color: $heritage-text-body;
  font-size: 30rpx;
  line-height: 1.9;
  overflow-wrap: anywhere;
}

.rich :deep(img) {
  display: block!important;
  max-width: 100%!important;
  width: auto!important;
  height: auto!important;
  object-fit: contain;
}

.rich :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
}

.empty {
  padding: 150rpx 30rpx;
  color: $heritage-text-muted;
  text-align: center;
}








</style>
