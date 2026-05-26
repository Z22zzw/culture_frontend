<script setup lang="ts">
import { useAppStore } from "@/stores/app";

const appStore = useAppStore();

const menu = [
  { title: "我的收藏", url: "/pages/favorites/index" },
  { title: "消息中心", url: "/pages/messages/index" },
  { title: "意见反馈", url: "/pages/feedback/index" },
  { title: "编辑资料", url: "/pages/profile/edit" },
];

const openPage = (url: string) => {
  uni.navigateTo({ url });
};
</script>

<template>
  <view class="page safe-bottom">
    <view class="profile-head">
      <image :src="appStore.user?.avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=WB'" class="avatar" />
      <view class="profile-copy">
        <text class="nickname">{{ appStore.user?.nickname || '未登录用户' }}</text>
        <text class="hint">建筑展示、论坛互动、收藏与反馈入口</text>
      </view>
      <button v-if="!appStore.isLoggedIn" class="login" @tap="appStore.mockLogin">登录</button>
    </view>

    <view class="menu card">
      <view v-for="item in menu" :key="item.title" class="menu-item" @tap="openPage(item.url)">
        <text>{{ item.title }}</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item danger" @tap="appStore.logout">
        <text>退出登录</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.profile-head {
  min-height: 220rpx;
  display: flex;
  align-items: center;
  gap: 22rpx;
  padding: 32rpx;
  border-radius: 32rpx;
  background: linear-gradient(145deg, #5c3d32 0%, #2f6f68 58%, #1e3d38 100%);
}

.avatar {
  width: 112rpx;
  height: 112rpx;
  border-radius: 999rpx;
  background: #e8d5cc;
}

.profile-copy {
  flex: 1;
  min-width: 0;
}

.nickname,
.hint {
  display: block;
  color: #fff;
}

.nickname {
  font-size: 36rpx;
  font-weight: 600;
}

.hint {
  margin-top: 10rpx;
  opacity: 0.78;
  font-size: 24rpx;
}

.login {
  width: 112rpx;
  height: 60rpx;
  border-radius: 999rpx;
  color: #a34e2f;
  background: #fff;
  font-size: 24rpx;
}

.menu {
  margin-top: 24rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 96rpx;
  padding: 0 28rpx;
  border-bottom: 1rpx solid #e6dfd4;
  color: #2b2a27;
  font-size: 30rpx;
}

.menu-item:last-child {
  border-bottom: 0;
}

.arrow {
  color: #9a948a;
  font-size: 40rpx;
}

.danger {
  color: #a34e2f;
}
</style>
