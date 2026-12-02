<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, ref } from "vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import type { LanternFestivalArticle } from "@/types/domain";

const articles = ref<LanternFestivalArticle[]>([]);
const loading = ref(true);
const load = async () => { loading.value = true; try { articles.value = (await cultureApi.getLanternFestivalArticles()).list; } finally { loading.value = false; } };
const open = (id: number) => uni.navigateTo({ url: `/pages/lantern-festival/detail?id=${id}` });
const date = (value: number) => value ? new Date(value).toLocaleDateString("zh-CN") : "";
onMounted(load);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="非遗灯会" show-back no-tab-bar compact>
    <view class="hero"><text class="copy">一盏灯，照见城市记忆与代代相传的匠心。</text></view>
    <view v-if="loading" class="empty">正在加载灯会故事…</view>
    <view v-else-if="!articles.length" class="empty">非遗灯会内容筹备中，敬请期待。</view>
    <view v-else class="article-list"><view v-for="article in articles" :key="article.id" class="article-card" @tap="open(article.id)"><image :src="article.coverURL" mode="aspectFill" class="cover"/><view class="article-copy"><view><text v-if="article.isPinned" class="pinned">置顶</text><text class="article-title">{{ article.title }}</text></view><text class="summary">{{ article.summary }}</text><text class="date">{{ date(article.publishedAt) }}　阅读全文 →</text></view></view></view>
  </HeritageShell>
</template>
<style scoped lang="scss">
.hero {
  margin: 24rpx 28rpx 30rpx;
  padding: 42rpx 34rpx;
  border-radius: 18rpx;
  background: linear-gradient(125deg,#6a1d13,#b34425 58%,#e2a650);
  color: #fff6e5;
}

.eyebrow {
  display: block;
  font-size: 24rpx;
  letter-spacing: 2rpx;
  opacity: .72;
}

.title {
  display: block;
  margin-top: 14rpx;
  font-family: "FengYaSong","STKaiti","KaiTi","Songti SC",serif;
  font-size: 52rpx;
  font-weight: 700;
}

.copy {
  display: block;
  margin-top: 12rpx;
  font-size: 25rpx;
  line-height: 1.7;
  opacity: .9;
}

.article-list {
  padding: 0 28rpx 42rpx;
}

.article-card {
  display: flex;
  gap: 22rpx;
  margin-bottom: 20rpx;
  padding: 18rpx;
  border-radius: 14rpx;
  background: #fffaf2;
  box-shadow: 0 8rpx 25rpx rgba(77,42,19,.08);
}

.cover {
  width: 212rpx;
  height: 158rpx;
  flex: 0 0 auto;
  border-radius: 10rpx;
  background: #ead8bf;
}

.article-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.article-title {
  color: #4d1c15;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.4;
}

.pinned {
  margin-right: 10rpx;
  padding: 3rpx 8rpx;
  border-radius: 5rpx;
  color: #b53622;
  background: #ffe2d9;
  font-size: 24rpx;
}

.summary {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 8rpx;
  color: #79655a;
  font-size: 24rpx;
  line-height: 1.5;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.date {
  margin-top: auto;
  padding-top: 9rpx;
  color: #8a6a50;
  font-size: 24rpx;
}

.empty {
  padding: 120rpx 32rpx;
  color: $heritage-text-muted;
  font-size: 27rpx;
  text-align: center;
}
</style>
