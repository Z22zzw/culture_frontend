<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, ref } from "vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import type { LanternFestivalArticle } from "@/types/domain";

const articles = ref<LanternFestivalArticle[]>([]);
const loading = ref(true);
const loadError = ref("");
const load = async () => {
  loading.value = true;
  loadError.value = "";
  try {
    articles.value = (await cultureApi.getLanternFestivalArticles()).list;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : "网络开小差了";
  } finally {
    loading.value = false;
  }
};
const open = (id: number) => uni.navigateTo({ url: `/pages/lantern-festival/detail?id=${id}` });
const date = (value: number) => value ? new Date(value).toLocaleDateString("zh-CN") : "";
onMounted(load);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="非遗灯会" show-back no-tab-bar compact>
    <view class="hero"><text class="copy">一盏灯，照见城市记忆与代代相传的匠心。</text></view>
    <HeritageState v-if="loading" type="loading" title="正在加载灯会故事" description="请稍候" />
    <HeritageState v-else-if="loadError" type="error" title="灯会内容加载失败" :description="loadError" action-text="重试" @action="load" />
    <HeritageState v-else-if="!articles.length" type="empty" title="灯会内容筹备中" description="非遗灯会内容正在整理，敬请期待。" />
    <view v-else class="article-list">
      <view v-for="article in articles" :key="article.id" class="article-card" hover-class="is-pressed" :hover-stay-time="60" @tap="open(article.id)">
        <image :src="article.coverURL" mode="aspectFill" class="cover" />
        <view class="article-copy">
          <view>
            <text v-if="article.isPinned" class="pinned">置顶</text>
            <text class="article-title">{{ article.title }}</text>
          </view>
          <text class="summary">{{ article.summary }}</text>
          <view class="article-foot">
            <text class="date">{{ date(article.publishedAt) }}</text>
            <text class="article-more">阅读全文</text>
            <HeritageIcon name="chevron" :size="28" />
          </view>
        </view>
      </view>
    </view>
  </HeritageShell>
</template>
<style scoped lang="scss">
.hero {
  margin: 24rpx 28rpx 30rpx;
  padding: 42rpx 34rpx;
  border-radius: 18rpx;
  background: linear-gradient(125deg,$heritage-red-deep,$heritage-red 58%,$heritage-gold);
  color: $heritage-paper;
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
  font-size: 24rpx;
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
  border-radius: $heritage-radius-card;
  background: $heritage-paper;
  box-shadow: $heritage-shadow-rest;
  @include heritage-pressable(0.99, 0.94);
}

.cover {
  width: 212rpx;
  height: 158rpx;
  flex: 0 0 auto;
  border-radius: 10rpx;
  background: $heritage-paper-line;
}

.article-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.article-title {
  color: $heritage-text;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.4;
}

.pinned {
  margin-right: 10rpx;
  padding: 3rpx 8rpx;
  border-radius: 5rpx;
  color: $heritage-red;
  background: rgba($heritage-red, 0.12);
  font-size: 24rpx;
}

.summary {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 8rpx;
  color: $heritage-text-soft;
  font-size: 24rpx;
  line-height: 1.5;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.article-foot {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-top: auto;
  padding-top: 9rpx;
}

.date {
  flex: 1;
  color: $heritage-text-soft;
  font-size: 24rpx;
}

.article-more {
  color: $heritage-red;
  font-size: 24rpx;
  font-weight: 700;
}

.empty {
  padding: 120rpx 32rpx;
  color: $heritage-text-muted;
  font-size: 26rpx;
  text-align: center;
}
</style>
