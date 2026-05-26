<script setup lang="ts">
import { ref } from "vue";
import { useAppStore } from "@/stores/app";

const appStore = useAppStore();
const nickname = ref(appStore.user?.nickname || "");

const save = () => {
  if (!appStore.user) appStore.mockLogin();
  if (appStore.user) appStore.user.nickname = nickname.value || "建筑爱好者";
  uni.showToast({ title: "已保存", icon: "success" });
};
</script>

<template>
  <view class="page">
    <view class="form card">
      <image :src="appStore.user?.avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=WB'" class="avatar" />
      <input v-model="nickname" class="input" placeholder="请输入昵称" />
      <button class="btn primary" @tap="save">保存</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.form {
  display: grid;
  gap: 24rpx;
  padding: 32rpx;
}

.avatar {
  justify-self: center;
  width: 144rpx;
  height: 144rpx;
  border-radius: 999rpx;
  background: #e8d5cc;
}

.input {
  height: 88rpx;
  padding: 0 24rpx;
  border-radius: 22rpx;
  background: #f4ede3;
  font-size: 28rpx;
}
</style>
