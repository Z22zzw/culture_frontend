<script setup lang="ts">
import { onMounted, ref } from "vue";
import { cultureApi } from "@/api/culture";
import type { PostSummary } from "@/types/domain";

const sort = ref<"latest" | "hot">("latest");
const posts = ref<PostSummary[]>([]);

const load = async () => {
  const data = await cultureApi.getPosts(sort.value);
  posts.value = data.list;
};

const switchSort = async (value: "latest" | "hot") => {
  sort.value = value;
  await load();
};

onMounted(load);

const openPost = (id: number) => {
  uni.navigateTo({ url: `/pages/forum/detail?id=${id}` });
};

const openCreate = () => {
  uni.navigateTo({ url: "/pages/forum/create" });
};
</script>

<template>
  <view class="page safe-bottom forum-page">
    <view class="segmented">
      <view :class="['segmented-item', sort === 'latest' && 'active']" @tap="switchSort('latest')">最新</view>
      <view :class="['segmented-item', sort === 'hot' && 'active']" @tap="switchSort('hot')">最热</view>
    </view>

    <view class="post-list">
      <view v-for="item in posts" :key="item.id" class="post-card card" @tap="openPost(item.id)">
        <view class="author">
          <image :src="item.user.avatar" class="avatar" />
          <view>
            <text class="nickname">{{ item.user.nickname }}</text>
            <text class="time">{{ item.createdAt }}</text>
          </view>
        </view>
        <text class="post-title">{{ item.title }}</text>
        <text class="post-content">{{ item.content }}</text>
        <image v-if="item.mediaUrls[0]" :src="item.mediaUrls[0]" mode="aspectFill" class="post-image" />
        <view class="post-meta">
          <text>赞 {{ item.likeCount }}</text>
          <text>回复 {{ item.replyCount }}</text>
        </view>
      </view>
    </view>
    <button class="fab" @tap="openCreate">发帖</button>
  </view>
</template>

<style scoped lang="scss">
.forum-page {
  position: relative;
}

.post-list {
  display: grid;
  gap: 20rpx;
  margin-top: 24rpx;
}

.post-card {
  padding: 24rpx;
}

.author {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 999rpx;
  background: #e8d5cc;
}

.nickname,
.time,
.post-title,
.post-content {
  display: block;
}

.nickname {
  color: #2b2a27;
  font-size: 26rpx;
  font-weight: 600;
}

.time {
  margin-top: 6rpx;
  color: #9a948a;
  font-size: 22rpx;
}

.post-title {
  margin-top: 20rpx;
  color: #2b2a27;
  font-size: 32rpx;
  font-weight: 600;
}

.post-content {
  margin-top: 12rpx;
  color: #6e695f;
  font-size: 27rpx;
  line-height: 1.55;
}

.post-image {
  width: 100%;
  height: 300rpx;
  margin-top: 18rpx;
  border-radius: 22rpx;
}

.post-meta {
  display: flex;
  gap: 28rpx;
  margin-top: 18rpx;
  color: #6e695f;
  font-size: 24rpx;
}

.fab {
  position: fixed;
  right: 32rpx;
  bottom: calc(120rpx + env(safe-area-inset-bottom));
  width: 112rpx;
  height: 112rpx;
  border-radius: 999rpx;
  color: #fff;
  background: #a34e2f;
  box-shadow: 0 16rpx 48rpx rgba(43, 42, 39, 0.16);
  font-size: 28rpx;
  font-weight: 600;
}
</style>
