<script setup lang="ts">
import { ref } from "vue";
import { useAppStore } from "@/stores/app";

const appStore = useAppStore();
const title = ref("");
const content = ref("");
const lastPostAt = ref(Number(uni.getStorageSync("lastPostAt") || 0));

const remaining = () => Math.max(0, 60 - Math.floor((Date.now() - lastPostAt.value) / 1000));

const submit = () => {
  if (!appStore.ensureLogin()) return;
  if (remaining() > 0) {
    uni.showToast({ title: `距下次发帖还有 ${remaining()} 秒`, icon: "none" });
    return;
  }
  if (!title.value.trim() || !content.value.trim()) {
    uni.showToast({ title: "请填写标题和正文", icon: "none" });
    return;
  }
  lastPostAt.value = Date.now();
  uni.setStorageSync("lastPostAt", lastPostAt.value);
  uni.showToast({ title: "已提交审核", icon: "success" });
  setTimeout(() => uni.navigateBack(), 600);
};
</script>

<template>
  <view class="page safe-bottom">
    <input v-model="title" class="input" placeholder="帖子标题" maxlength="40" />
    <textarea v-model="content" class="textarea" placeholder="分享建筑见闻、保护建议或问题" maxlength="1000" />
    <view class="upload card">图片/视频上传将走 CM-01 / CM-02 OSS 直传与内容安全检测</view>
    <button class="btn primary submit" @tap="submit">发布</button>
  </view>
</template>

<style scoped lang="scss">
.input,
.textarea {
  width: 100%;
  padding: 24rpx;
  border-radius: 24rpx;
  background: #fffbf5;
  color: #2b2a27;
  font-size: 28rpx;
}

.input {
  height: 88rpx;
}

.textarea {
  height: 360rpx;
  margin-top: 20rpx;
  line-height: 1.6;
}

.upload {
  margin-top: 20rpx;
  padding: 32rpx;
  color: #6e695f;
  font-size: 26rpx;
  line-height: 1.5;
}

.submit {
  margin-top: 28rpx;
}
</style>
