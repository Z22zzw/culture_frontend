<script setup lang="ts">
import { onMounted, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { cultureApi } from "@/api/culture";
import type { PostSummary, Reply } from "@/types/domain";

const id = ref(1001);
const post = ref<PostSummary>();
const replies = ref<Reply[]>([]);

onLoad((query) => {
  id.value = Number(query?.id || 1001);
});

onMounted(async () => {
  post.value = await cultureApi.getPostDetail(id.value);
  replies.value = (await cultureApi.getReplies(id.value)).list;
});
</script>

<template>
  <view class="page safe-bottom">
    <view class="post card">
      <text class="title">{{ post?.title }}</text>
      <text class="content">{{ post?.content }}</text>
      <image v-if="post?.mediaUrls[0]" :src="post.mediaUrls[0]" mode="aspectFill" class="image" />
      <view class="actions">
        <text>赞 {{ post?.likeCount }}</text>
        <text>收藏</text>
        <text>转发</text>
      </view>
    </view>
    <view class="reply-list">
      <view v-for="reply in replies" :key="reply.id" class="reply card">
        <text class="reply-name">{{ reply.user.nickname }}</text>
        <text class="reply-content">{{ reply.content }}</text>
        <view v-for="child in reply.previewChildren" :key="child.id" class="child">
          <text>@{{ child.user.nickname }}：{{ child.content }}</text>
        </view>
      </view>
    </view>
    <view class="comment-bar">
      <input class="comment-input" placeholder="说点什么..." />
      <button class="send">回复</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.post,
.reply {
  padding: 26rpx;
}

.title,
.content,
.reply-name,
.reply-content {
  display: block;
}

.title {
  color: #2b2a27;
  font-size: 36rpx;
  font-weight: 600;
}

.content,
.reply-content {
  margin-top: 18rpx;
  color: #6e695f;
  font-size: 28rpx;
  line-height: 1.65;
}

.image {
  width: 100%;
  height: 360rpx;
  margin-top: 20rpx;
  border-radius: 22rpx;
}

.actions {
  display: flex;
  gap: 32rpx;
  margin-top: 20rpx;
  color: #a34e2f;
  font-size: 26rpx;
}

.reply-list {
  display: grid;
  gap: 18rpx;
  margin-top: 24rpx;
}

.reply-name {
  color: #2b2a27;
  font-size: 26rpx;
  font-weight: 600;
}

.child {
  margin-top: 16rpx;
  padding: 16rpx;
  border-radius: 18rpx;
  color: #6e695f;
  background: #f4ede3;
  font-size: 24rpx;
}

.comment-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 16rpx;
  padding: 18rpx 32rpx calc(18rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid #e6dfd4;
  background: #fffbf5;
}

.comment-input {
  flex: 1;
  height: 72rpx;
  padding: 0 22rpx;
  border-radius: 999rpx;
  background: #f4ede3;
  font-size: 26rpx;
}

.send {
  width: 112rpx;
  height: 72rpx;
  border-radius: 999rpx;
  color: #fff;
  background: #a34e2f;
  font-size: 26rpx;
}
</style>
