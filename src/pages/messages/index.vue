<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, ref } from "vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { cultureApi } from "@/api/culture";
import type { MessageItem } from "@/types/domain";
import { markAllMockMessagesRead, markMockMessageRead } from "@/utils/mockRuntime";
import { openPage } from "@/utils/navigation";
import { formatDateTime } from "@/utils/format";

const list = ref<MessageItem[]>([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  list.value = (await cultureApi.getMessages()).list;
  loading.value = false;
});

const markRead = (item: MessageItem) => {
  markMockMessageRead(item.id);
  // 后端消息的已读状态存数据库，必须同步服务端；mock 消息 id
  // （毫秒时间戳）不命中任何数据库行，一并发送也无副作用。
  if (!item.isRead) {
    item.isRead = true;
    void cultureApi.markMessagesRead({ ids: [item.id] }).catch(() => undefined);
  }
  // 无业务指向的系统通知（如审核通知）没有可跳转的目标，只标记已读。
  if (!item.source || !item.source.id) return;
  if (item.source.type === "post") {
    openPage(`/pages/forum/detail?id=${item.source.id}`);
  } else if (item.source.type === "building") {
    openPage(`/pages/building/detail?id=${item.source.id}&tab=archive`);
  } else if (item.source.type === "order") {
    openPage("/pages/orders/index");
  } else if (item.source.type === "feedback") {
    openPage("/pages/feedback/index");
  } else if (item.source.type === "consult") {
    openPage("/pages/info/data-trade");
  }
};

const markAllRead = async () => {
  markAllMockMessagesRead(list.value.map((item) => item.id));
  list.value = list.value.map((item) => ({ ...item, isRead: true }));
  try {
    await cultureApi.markMessagesRead({ all: true });
    uni.showToast({ title: "已全部标记为已读", icon: "none" });
  } catch {
    uni.showToast({ title: "操作失败，请重试", icon: "none" });
  }
};
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="消息中心" show-back no-tab-bar compact>
    <view class="message-toolbar">
      <text>未读 {{ list.filter((item) => !item.isRead).length }}</text>
      <button class="read-all" hover-class="is-pressed" :hover-stay-time="60" @tap="markAllRead">全部已读</button>
    </view>
    <HeritageState v-if="loading" type="loading" title="正在读取消息" description="系统消息和本地消息正在合并。" />
    <HeritageState v-else-if="!list.length" type="empty" title="暂无消息" description="发布、回复或反馈后会在这里看到通知。" />

    <view v-else class="message-list">
      <view v-for="item in list" :key="item.id" class="message heritage-card" hover-class="is-pressed" :hover-stay-time="60" @tap="markRead(item)">
        <view v-if="!item.isRead" class="dot" />
        <text class="title">{{ item.title }}</text>
        <text class="content">{{ item.content }}</text>
        <text class="time">{{ formatDateTime(item.createdAt) }}</text>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.message-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 4rpx 18rpx;
  color: #5d160c;
  font-size: 28rpx;
  font-weight: 800;
}

.read-all {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  width: 156rpx;
  height: 54rpx;
  margin: 0;
  background: transparent;
  @include heritage-pressable(0.96, 0.85);
  border: 1rpx solid rgba(189, 51, 37, 0.32);
  border-radius: 999rpx;
  color: #bd3325;
  font-size: 24rpx;
  font-weight: 800;
}

.message-list {
  display: grid;
  gap: 18rpx;
}

.message {
  position: relative;
  padding: 28rpx;
  @include heritage-pressable(0.99, 0.94);
}

.dot {
  position: absolute;
  top: 30rpx;
  right: 30rpx;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #bd3325;
}

.title,
.content,
.time {
  display: block;
}

.title {
  color: #5d160c;
  font-size: 30rpx;
  font-weight: 800;
}

.content {
  margin-top: 12rpx;
  color: #5b5048;
  font-size: 26rpx;
  line-height: 1.5;
}

.time {
  margin-top: 14rpx;
  color: #766a60;
  font-size: 22rpx;
}
</style>
