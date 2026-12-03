<script setup lang="ts">
import { onLoad, onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { computed, onMounted, ref } from "vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import type { LanternFestivalArticle } from "@/types/domain";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
const article = ref<LanternFestivalArticle>(); const failed = ref(false); let id=0;
const previewImageIndex = ref(-1); const previewImageScale = ref(1);
const galleryImages = computed(() => {
  const content = String(article.value?.content || "");
  const images = Array.from(content.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)).map((m) => m[1]);
  return [...new Set([article.value?.coverURL, ...images].filter(Boolean) as string[])];
});
const renderedContent = computed(() => String(article.value?.content || "").replace(/<img\b([^>]*)>/gi, (_match, attrs) => {
  const cleanAttrs = String(attrs).replace(/\sstyle\s*=\s*("[^"]*"|'[^']*')/i, "");
  return `<img${cleanAttrs} style="display:block;max-width:100%;width:auto;height:auto;object-fit:contain;">`;
}));
onLoad(q=>{id=Number(q?.id||0)}); onMounted(async()=>{try{article.value=await cultureApi.getLanternFestivalArticle(id)}catch(_){failed.value=true}});
const previewImage = (index: number) => { previewImageIndex.value = index; previewImageScale.value = 1; };
const previewCover = () => { if (article.value?.coverURL) previewImage(0); };
const handleRichTextTap = (event: any) => {
  const src = event?.target?.attrs?.src || event?.detail?.attrs?.src || event?.target?.dataset?.src;
  if (!src) return;
  const index = galleryImages.value.indexOf(src);
  if (index >= 0) previewImage(index);
};
const closeImagePreview = () => { previewImageIndex.value = -1; previewImageScale.value = 1; };
const togglePreviewImageScale = () => { previewImageScale.value = previewImageScale.value === 1 ? 2 : 1; };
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
    <view v-else class="empty">{{ failed ? "文章不存在或暂未发布" : "正在打开文章…" }}</view>
    <view v-if="previewImageIndex >= 0" class="image-preview-modal">
      <view class="image-preview-modal__backdrop" @tap="closeImagePreview" />
      <view class="image-preview-modal__content" @tap.stop>
        <movable-area class="image-preview-modal__zoom-area">
          <movable-view class="image-preview-modal__zoom-view" direction="all" scale :scale-min="1" :scale-max="4" :scale-value="previewImageScale">
            <image :src="galleryImages[previewImageIndex]" mode="aspectFit" class="image-preview-modal__image" @dbltap.stop="togglePreviewImageScale" @dblclick.stop="togglePreviewImageScale" />
          </movable-view>
        </movable-area>
      </view>
      <view class="image-preview-modal__close" role="button" aria-label="关闭图片预览" @tap.stop="closeImagePreview">
        <HeritageIcon name="close-white" :size="36" />
      </view>
      <text class="image-preview-modal__count">{{ previewImageIndex + 1 }} / {{ galleryImages.length }}</text>
    </view>
  </HeritageShell>
</template>
<style scoped lang="scss">
.article {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  padding: 42rpx 38rpx 78rpx;
  background: #fffdf8;
}

.kicker {
  color: #b44428;
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 3rpx;
}

.title {
  display: block;
  margin: 15rpx 0;
  color: #3e201a;
  font-family: "FengYaSong","STKaiti","KaiTi","Songti SC",serif;
  font-size: 46rpx;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.date {
  display: block;
  padding-bottom: 28rpx;
  color: #a59080;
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
  color: #523b30;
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

.image-preview-modal {
  position: fixed;
  z-index: 1000;
  inset: 0;
}

.image-preview-modal__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(5,10,8,.78);
  backdrop-filter: blur(8px);
}

.image-preview-modal__content {
  position: absolute;
  inset: 90rpx 0 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-preview-modal__zoom-area,
.image-preview-modal__zoom-view,
.image-preview-modal__image {
  width: 100%;
  height: 100%;
}

.image-preview-modal__zoom-area,
.image-preview-modal__zoom-view {
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-preview-modal__image {
  max-width: 100%;
  max-height: 100%;
}

.image-preview-modal__close {
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: 36rpx;
  right: 30rpx;
  width: 88rpx;
  height: 88rpx;
  border: 1rpx solid rgba(255,255,255,.55);
  border-radius: 50%;
  color: #fff;
}

.image-preview-modal__count {
  position: absolute;
  bottom: 52rpx;
  left: 0;
  width: 100%;
  color: rgba(255,255,255,.85);
  font-size: 24rpx;
  text-align: center;
}
</style>
