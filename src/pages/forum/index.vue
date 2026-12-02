<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed } from "vue";
import { onMounted, ref } from "vue";
import { onPullDownRefresh } from "@dcloudio/uni-app";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritagePostCard from "@/components/ui/HeritagePostCard.vue";
import HeritageSearchBar from "@/components/ui/HeritageSearchBar.vue";
import HeritageSegmented from "@/components/ui/HeritageSegmented.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { cultureApi } from "@/api/culture";
import type { PostSummary } from "@/types/domain";
import { openPage } from "@/utils/navigation";

const sort = ref<"latest" | "hot" | "pending">("latest");
const keyword = ref("");
const topic = ref<"all" | "visit" | "restore" | "archive">("all");
const topicOpen = ref(false);
const posts = ref<PostSummary[]>([]);
const loading = ref(false);
const loadingMore = ref(false);
const error = ref("");
const page = ref(1);
const pageSize = 20;
const total = ref(0);
const hasMore = computed(() => posts.value.length < total.value);

const tabs = [
  { key: "latest", label: "最新" },
  { key: "hot", label: "热门" },
  { key: "pending", label: "待审核" },
];

const topics = [
  { key: "all", label: "全部话题", words: [] },
  { key: "visit", label: "探访分享", words: ["去了", "街区", "尺度", "建筑", "导览"] },
  { key: "restore", label: "修缮观察", words: ["修缮", "修复", "构件", "材料", "加固"] },
  { key: "archive", label: "资料纠错", words: ["资料", "档案", "图纸", "补充", "记录"] },
] as const;

const topicButtonText = computed(() => topics.find((item) => item.key === topic.value)?.label || "全部话题");

const matchesTopic = (item: PostSummary) => {
  const current = topics.find((option) => option.key === topic.value);
  if (!current || current.key === "all") return true;
  const target = `${item.title}${item.content}${item.building?.name || ""}`;
  return current.words.some((word) => target.includes(word));
};

const load = async (options: { append?: boolean; refresh?: boolean } = {}) => {
  const append = Boolean(options.append);
  if (append) loadingMore.value = true;
  else loading.value = true;
  error.value = "";
  try {
    const nextPage = append ? page.value + 1 : 1;
    // 公开列表只返回已发布内容；待审核标签只显示当前用户自己的内容。
    const data = await cultureApi.getPosts({
      sort: sort.value === "hot" ? "hot" : "latest",
      mine: sort.value === "pending",
      keyword: keyword.value.trim() || undefined,
      page: nextPage,
      pageSize,
    });
    const statusFiltered = sort.value === "pending" ? data.list.filter((item) => item.status === "pending") : data.list.filter((item) => item.status === "published");
    const filtered = statusFiltered.filter(matchesTopic);
    posts.value = append ? [...posts.value, ...filtered] : filtered;
    page.value = nextPage;
    total.value = data.total;
  } catch {
    error.value = "社区内容暂时无法加载";
  } finally {
    loading.value = false;
    loadingMore.value = false;
    if (options.refresh) uni.stopPullDownRefresh();
  }
};

const loadMore = () => {
  if (!loading.value && !loadingMore.value && hasMore.value) void load({ append: true });
};

onPullDownRefresh(() => { void load({ refresh: true }); });

const switchSort = async (key: string) => {
  sort.value = key as typeof sort.value;
  page.value = 1;
  await load();
};

const switchTopic = async (key: (typeof topics)[number]["key"]) => {
  topic.value = key;
  page.value = 1;
  await load();
};

onMounted(load);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="社区" subtitle="分享建筑见闻，认识同好" active-tab="forum">
    <view class="forum-tools">
      <HeritageSearchBar v-model="keyword" placeholder="搜索帖子、建筑或话题" :button-text="topicButtonText" @search="load" @action="topicOpen = !topicOpen" />
      <scroll-view v-if="topicOpen" class="topic-scroll" scroll-x :show-scrollbar="false">
        <view class="topic-track">
          <view
            v-for="item in topics"
            :key="item.key"
            :class="['topic-chip', topic === item.key && 'is-active']"
            role="button"
            @tap="switchTopic(item.key)"
          >
            {{ item.label }}
          </view>
        </view>
      </scroll-view>
      <HeritageSegmented :items="tabs" :active="sort" @change="switchSort" />
    </view>

    <HeritageState v-if="loading" type="loading" title="正在读取社区内容" description="正在同步帖子、话题和审核状态。" />
    <HeritageState v-else-if="error" type="error" title="加载失败" :description="error" action-text="重试" @action="load" />
    <HeritageState v-else-if="!posts.length" type="empty" title="暂无相关帖子" description="可以换个关键词，或发布第一条建筑见闻。" action-text="去发布" @action="openPage('/pages/forum/create')" />

    <view v-else class="post-list">
      <HeritagePostCard v-for="(item, index) in posts" :key="item.id" :item="item" :compact="index > 0" />
      <HeritageButton v-if="hasMore" class="load-more" variant="secondary" size="md" :loading="loadingMore" @click="loadMore">{{ loadingMore ? '正在加载…' : '加载更多' }}</HeritageButton>
      <text v-else class="list-end">已展示全部社区内容</text>
    </view>

    <view class="publish-button" role="button" aria-label="发布帖子" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage('/pages/forum/create')">
      <HeritageIcon name="plus" :size="44" />
      <text>发布</text>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.forum-tools {
  display: grid;
  gap: $heritage-space-1;
}

.topic-scroll {
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
}

.topic-track {
  display: inline-flex;
  gap: 12rpx;
  padding: 0 6rpx 4rpx;
}

.topic-chip {
  min-height: 64rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  margin: 0;
  padding: 0 $heritage-space-2;
  border: 1rpx solid rgba(95, 54, 38, 0.2);
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.72);
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 26rpx;
  font-weight: 800;
  line-height: 1;
  white-space: nowrap;
}

.topic-chip.is-active {
  border-color: $heritage-red;
  background: $heritage-red;
  color: $heritage-cream;
}

.post-list {
  display: grid;
  gap: $heritage-space-2;
  margin-top: $heritage-space-2;
}

.load-more {
  justify-self: center;
  min-width: 280rpx;
}

.list-end {
  display: block;
  padding: 4rpx 0 20rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  text-align: center;
}

.publish-button {
  position: fixed;
  right: $heritage-space-2;
  bottom: calc(148rpx + env(safe-area-inset-bottom));
  z-index: 45;
  width: 120rpx;
  height: 120rpx;
  gap: 2rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 4rpx solid $heritage-cream;
  border-radius: 50%;
  background: linear-gradient(180deg, #cf3c2f 0%, #a82419 100%);
  color: $heritage-cream;
  box-shadow: $heritage-shadow-primary;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  font-weight: 700;
  @include heritage-pressable(0.94, 0.9);
}
</style>
