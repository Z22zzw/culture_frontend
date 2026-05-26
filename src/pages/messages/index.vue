<script setup lang="ts">
import { onMounted, ref } from "vue";
import { cultureApi } from "@/api/culture";
import type { MessageItem } from "@/types/domain";

const list = ref<MessageItem[]>([]);

onMounted(async () => {
  list.value = (await cultureApi.getMessages()).list;
});
</script>

<template>
  <view class="page">
    <view class="message-list">
      <view v-for="item in list" :key="item.id" class="message card">
        <view class="dot" v-if="!item.isRead" />
        <text class="title">{{ item.title }}</text>
        <text class="content">{{ item.content }}</text>
        <text class="time">{{ item.createdAt }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.message-list {
  display: grid;
  gap: 18rpx;
}

.message {
  position: relative;
  padding: 28rpx;
}

.dot {
  position: absolute;
  top: 28rpx;
  right: 28rpx;
  width: 16rpx;
  height: 16rpx;
  border-radius: 999rpx;
  background: #a34e2f;
}

.title,
.content,
.time {
  display: block;
}

.title {
  color: #2b2a27;
  font-size: 30rpx;
  font-weight: 600;
}

.content {
  margin-top: 12rpx;
  color: #6e695f;
  font-size: 26rpx;
}

.time {
  margin-top: 14rpx;
  color: #9a948a;
  font-size: 22rpx;
}
</style>
