<script setup lang="ts">
import { ref } from "vue";
import { useAppStore } from "@/stores/app";

const appStore = useAppStore();
const content = ref("");

const submit = () => {
  if (!appStore.ensureLogin()) return;
  if (!content.value.trim()) {
    uni.showToast({ title: "请填写反馈内容", icon: "none" });
    return;
  }
  uni.showToast({ title: "已收到，我们会尽快处理", icon: "none" });
  content.value = "";
};
</script>

<template>
  <view class="page">
    <textarea v-model="content" class="textarea" placeholder="请描述你遇到的问题或建议" maxlength="500" />
    <view class="upload card">图片上传将接入 CM-01 / CM-02，当前脚手架保留入口。</view>
    <button class="btn primary submit" @tap="submit">提交</button>
  </view>
</template>

<style scoped lang="scss">
.textarea {
  width: 100%;
  height: 360rpx;
  padding: 24rpx;
  border-radius: 24rpx;
  background: #fffbf5;
  color: #2b2a27;
  font-size: 28rpx;
  line-height: 1.6;
}

.upload {
  margin-top: 20rpx;
  padding: 32rpx;
  color: #6e695f;
  font-size: 26rpx;
}

.submit {
  margin-top: 28rpx;
}
</style>
