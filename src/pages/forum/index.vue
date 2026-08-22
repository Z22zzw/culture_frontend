<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed } from "vue";
import { onMounted, ref } from "vue";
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
const error = ref("");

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

const load = async () => {
  loading.value = true;
  error.value = "";
  try {
    // 公开列表只返回已发布内容；待审核标签只显示当前用户自己的内容。
    const data = await cultureApi.getPosts(sort.value === "hot" ? "hot" : "latest", sort.value === "pending");
    const statusFiltered = sort.value === "pending" ? data.list.filter((item) => item.status === "pending") : data.list.filter((item) => item.status === "published");
    const value = keyword.value.trim();
    posts.value = statusFiltered.filter((item) => {
      const keywordOk = !value || item.title.includes(value) || item.content.includes(value) || item.building?.name?.includes(value);
      return keywordOk && matchesTopic(item);
    });
  } catch {
    error.value = "社区内容暂时无法加载";
  } finally {
    loading.value = false;
  }
};

const switchSort = async (key: string) => {
  sort.value = key as typeof sort.value;
  await load();
};

const switchTopic = async (key: (typeof topics)[number]["key"]) => {
  topic.value = key;
  await load();
};

onMounted(load);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="社区" subtitle="分享建筑见闻" active-tab="assistant">
    <view class="forum-tools">
      <HeritageSearchBar v-model="keyword" placeholder="搜索帖子、建筑或话题" :button-text="topicButtonText" @search="load" @action="topicOpen = !topicOpen" />
      <scroll-view v-if="topicOpen" class="topic-scroll" scroll-x :show-scrollbar="false">
        <view class="topic-track">
          <button
            v-for="item in topics"
            :key="item.key"
            :class="['topic-chip', topic === item.key && 'is-active']"
            @tap="switchTopic(item.key)"
          >
            {{ item.label }}
          </button>
        </view>
      </scroll-view>
      <HeritageSegmented :items="tabs" :active="sort" @change="switchSort" />
    </view>

    <HeritageState v-if="loading" type="loading" title="正在读取社区内容" description="帖子和本地发布记录正在合并。" />
    <HeritageState v-else-if="error" type="error" title="加载失败" :description="error" action-text="重试" @action="load" />
    <HeritageState v-else-if="!posts.length" type="empty" title="暂无相关帖子" description="可以换个关键词，或发布第一条建筑见闻。" action-text="去发布" @action="openPage('/pages/forum/create')" />

    <view v-else class="post-list">
      <HeritagePostCard v-for="(item, index) in posts" :key="item.id" :item="item" :compact="index > 0" />
    </view>

    <button class="publish-button" @tap="openPage('/pages/forum/create')">
      <text class="publish-icon">✎</text>
      <text>发布</text>
    </button>
  </HeritageShell>
</template>

<style scoped lang="scss">
.forum-tools {
  display: grid;
  gap: 20rpx;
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
  width: auto;
  height: 54rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  margin: 0;
  padding: 4rpx 20rpx 0;
  border: 1rpx solid rgba(95, 54, 38, 0.2);
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.72);
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 1;
}

.topic-chip.is-active {
  border-color: #bd3325;
  background: #bd3325;
  color: #fff8ef;
}

.topic-chip::after {
  border: 0;
}

.post-list {
  display: grid;
  gap: 18rpx;
  margin-top: 24rpx;
}

.publish-button {
  position: fixed;
  right: 18rpx;
  bottom: calc(128rpx + env(safe-area-inset-bottom));
  z-index: 45;
  width: 132rpx;
  height: 132rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 4rpx solid #fff8ef;
  border-radius: 50%;
  background: #bd3325;
  color: #fff8ef;
  box-shadow: 0 10rpx 28rpx rgba(114, 29, 19, 0.22);
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 26rpx;
  font-weight: 700;
}

.publish-icon {
  font-size: 42rpx;
  line-height: 1;
}
</style>
