<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, ref } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { useAppStore } from "@/stores/app";
import type { FeedbackItem } from "@/types/domain";
import { cultureApi } from "@/api/culture";
import { readMockFeedbacks } from "@/utils/mockRuntime";
import { formatDateTime } from "@/utils/format";

const appStore = useAppStore();
const content = ref("");
const category = ref("体验问题");
const images = ref<string[]>([]);
const records = ref<FeedbackItem[]>([]);
const categories = ["体验问题", "资料纠错", "建筑线索", "合作咨询"];
const aiFeedback = ref(false);
const aiTraceId = ref("");
// Keep the trace outside the editable text so a user's edits cannot lose it.
const feedbackPrefix = computed(() => aiFeedback.value
  ? `[AI反馈]\n${aiTraceId.value ? `关联编号：${aiTraceId.value}\n` : ""}`
  : "");
const contentLimit = computed(() => 500 - feedbackPrefix.value.length);

onLoad((query) => {
  aiFeedback.value = query?.source === "ai";
  const traceId = String(query?.traceId || "");
  aiTraceId.value = aiFeedback.value && /^[A-Za-z0-9_-]{1,64}$/.test(traceId) ? traceId : "";
  if (aiFeedback.value) category.value = "资料纠错";
});

const loadRecords = () => {
  records.value = readMockFeedbacks();
};

onShow(loadRecords);

const submitting = ref(false);
const submit = async () => {
  if (submitting.value) return;
  if (!appStore.ensureLogin()) return;
  if (!content.value.trim()) {
    uni.showToast({ title: "请填写反馈内容", icon: "none" });
    return;
  }
  if (images.value.length) {
    uni.showToast({ title: "图片审核功能升级中，请先提交文字反馈", icon: "none" });
    return;
  }
  const feedbackContent = feedbackPrefix.value + content.value.trim();
  if (feedbackContent.length > 500) {
    uni.showToast({ title: `反馈内容最多${contentLimit.value}字`, icon: "none" });
    return;
  }
  try {
    submitting.value = true;
    await cultureApi.createFeedback({ content: feedbackContent, contact: category.value });
    uni.showToast({ title: "已收到，我们会尽快处理", icon: "none" });
    content.value = "";
    images.value = [];
  } catch (error) {
    uni.showToast({ title: error instanceof Error ? error.message : "提交失败，请重试", icon: "none" });
  } finally { submitting.value = false; }
};

const addImage = () => {
  uni.showToast({ title: "图片审核升级中，暂不支持提交图片", icon: "none" });
};

const removeImage = (index: number) => {
  images.value.splice(index, 1);
};
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="意见反馈" show-back no-tab-bar compact>
    <view class="form heritage-card">
      <view v-if="aiFeedback" class="ai-context">
        <text>AI回答反馈</text>
        <text v-if="aiTraceId" class="ai-context__trace" selectable>关联编号：{{ aiTraceId }}</text>
        <text>请描述需要核实的问题，避免填写敏感个人信息。</text>
      </view>
      <view class="category-row">
        <text v-for="item in categories" :key="item" :class="['category-chip', category === item && 'is-active']" @tap="category = item">{{ item }}</text>
      </view>
      <textarea v-model="content" class="textarea" placeholder="请描述你遇到的问题或建议" :maxlength="contentLimit" />
      <text class="count">{{ content.length }}/{{ contentLimit }}</text>
      <view class="upload-grid">
        <view v-for="(image, index) in images" :key="`${image}-${index}`" class="upload-thumb">
          <image :src="image" mode="aspectFill" />
          <text @tap.stop="removeImage(index)">×</text>
        </view>
        <view class="upload" hover-class="is-pressed" :hover-stay-time="60" @tap="addImage"><text class="upload__plus">＋</text><text>添加示意图</text></view>
      </view>
      <button class="heritage-primary-button submit" :disabled="submitting" @tap="submit">{{ submitting ? "正在提交…" : "提交" }}</button>
    </view>

    <view class="records heritage-card">
      <view class="records-head">
        <text class="records-title">反馈记录</text>
        <text class="records-count">{{ records.length }} 条</text>
      </view>
      <HeritageState v-if="!records.length" type="empty" title="暂无反馈记录" description="提交问题或建议后，会在这里看到处理状态。" />
      <view v-else class="record-list">
        <view v-for="record in records" :key="record.id" class="record-item">
          <view class="record-top">
            <text class="record-category">{{ record.category }}</text>
            <text class="record-status">已收到</text>
          </view>
          <text class="record-content">{{ record.content }}</text>
          <view class="record-meta">
            <text>{{ formatDateTime(record.createdAt) }}</text>
            <text v-if="record.imageCount">{{ record.imageCount }} 张示意图</text>
          </view>
        </view>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.form,
.records {
  position: relative;
  padding: 28rpx;
}

.records {
  margin-top: 18rpx;
}

.ai-context {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-bottom: 20rpx;
  color: #7c695f;
  font-size: 24rpx;
  line-height: 1.5;
}

.ai-context__trace {
  overflow-wrap: anywhere;
}

.category-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-bottom: 20rpx;
}

.category-chip {
  height: 48rpx;
  padding: 0 18rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.22);
  border-radius: 999rpx;
  color: #5d160c;
  font-size: 24rpx;
  line-height: 48rpx;
}

.category-chip.is-active {
  border-color: #bd3325;
  background: rgba(189, 51, 37, 0.1);
  color: #bd3325;
  font-weight: 800;
}

.textarea {
  width: 100%;
  height: 360rpx;
  padding: 24rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.18);
  border-radius: 8rpx;
  background: rgba(255, 250, 242, 0.48);
  color: #4a231a;
  font-family: $heritage-font-ui;
  font-size: 28rpx;
  line-height: 1.6;
}

.count {
  display: block;
  margin-top: 8rpx;
  color: #766a60;
  text-align: right;
  font-size: 22rpx;
}

.upload-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14rpx;
  margin-top: 20rpx;
}

.upload {
  height: 136rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  padding: 0 8rpx;
  box-sizing: border-box;
  @include heritage-pressable(0.97, 0.9);
  border: 1rpx dashed rgba(95, 54, 38, 0.24);
  border-radius: 8rpx;
  color: #7c695f;
  text-align: center;
  font-size: 22rpx;
}

.upload__plus {
  font-size: 40rpx;
  line-height: 1;
}

.upload-thumb {
  position: relative;
  height: 136rpx;
  overflow: hidden;
  border-radius: 8rpx;
  background: #69170d;
}

.upload-thumb image {
  width: 100%;
  height: 100%;
}

.upload-thumb text {
  position: absolute;
  right: 8rpx;
  top: 8rpx;
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: #fff8ef;
  color: #4a231a;
  text-align: center;
  font-size: 24rpx;
  line-height: 32rpx;
}

.submit {
  margin-top: 28rpx;
}

.records-head,
.record-top,
.record-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.records-title {
  color: #5d160c;
  font-size: 32rpx;
  font-weight: 800;
}

.records-count {
  color: #7d6a5e;
  font-size: 24rpx;
}

.records-head {
  margin-bottom: 20rpx;
}

.record-list {
  display: grid;
  gap: 16rpx;
}

.record-item {
  padding: 20rpx;
  border-radius: 8rpx;
  background: rgba(189, 51, 37, 0.07);
}

.record-category,
.record-status,
.record-content,
.record-meta {
  display: block;
}

.record-category {
  color: #5d160c;
  font-size: 28rpx;
  font-weight: 800;
}

.record-status {
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(189, 51, 37, 0.12);
  color: #bd3325;
  font-size: 22rpx;
  font-weight: 800;
}

.record-content {
  margin-top: 12rpx;
  color: #51453d;
  font-family: $heritage-font-ui;
  font-size: 26rpx;
  line-height: 1.5;
}

.record-meta {
  margin-top: 12rpx;
  color: #766a60;
  font-size: 22rpx;
}
</style>
