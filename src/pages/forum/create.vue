<script setup lang="ts">
import { displayProtectionLevel } from "@/data/mock";
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, onUnmounted, ref } from "vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import type { BuildingSummary } from "@/types/domain";
import { useAppStore } from "@/stores/app";
import { chooseCommunityMedia, uploadCommunityMedia, type SelectedMedia } from "@/utils/mediaUpload";
import { openPage } from "@/utils/navigation";

const appStore = useAppStore();
const title = ref("");
const content = ref("");
const buildings = ref<BuildingSummary[]>([]);
const mediaItems = ref<SelectedMedia[]>([]);
const selectedBuildingId = ref(0);
const submitting = ref(false);
const lastPostAt = ref(Number(uni.getStorageSync("lastPostAt") || 0));
const nowTick = ref(Date.now());
let cooldownTimer: ReturnType<typeof setInterval> | undefined;

const remaining = () => Math.max(0, 60 - Math.floor((nowTick.value - lastPostAt.value) / 1000));

const submit = async () => {
  if (submitting.value) return;
  if (!appStore.ensureLogin()) return;
  if (remaining() > 0) {
    uni.showToast({ title: `距下次发布还有 ${remaining()} 秒`, icon: "none" });
    return;
  }
  if (!title.value.trim() || !content.value.trim()) {
    uni.showToast({ title: "请填写标题和正文", icon: "none" });
    return;
  }
  if (!selectedBuildingId.value) return uni.showToast({ title: "请选择一个关联建筑后发布", icon: "none" });
  try {
    submitting.value = true;
    uni.showLoading({ title: mediaItems.value.length ? "正在上传素材" : "正在提交" });
    const mediaUrls = await uploadCommunityMedia(mediaItems.value, "post");
    await cultureApi.createPost({ title: title.value.trim(), content: content.value.trim(), buildingId: selectedBuildingId.value, mediaUrls });
    lastPostAt.value = Date.now(); nowTick.value = Date.now(); uni.setStorageSync("lastPostAt", lastPostAt.value);
    title.value = ""; content.value = ""; mediaItems.value = [];
    uni.showToast({ title: "已提交审核", icon: "success" });
    setTimeout(() => openPage("/pages/forum/index"), 600);
  } catch (error) {
    uni.showToast({ title: error instanceof Error ? error.message : "发布失败，请重试", icon: "none" });
  } finally { submitting.value = false; uni.hideLoading(); }
};

const removeMedia = (index: number) => {
  mediaItems.value.splice(index, 1);
};

const addMedia = async () => {
  const remainingCount = 9 - mediaItems.value.length;
  if (remainingCount <= 0) {
    uni.showToast({ title: "最多添加9张图片", icon: "none" });
    return;
  }
  try {
    const selected = await chooseCommunityMedia(remainingCount, ["image"]);
    mediaItems.value.push(...selected.filter((item) => item.type === "image"));
  } catch (error) {
    if (error instanceof Error && error.message !== "未选择文件") {
      uni.showToast({ title: error.message, icon: "none" });
    }
  }
};

const selectBuilding = (id: number) => {
  selectedBuildingId.value = id;
};

onMounted(async () => {
  try { const data = await cultureApi.getBuildings({ page: 1, pageSize: 50 }); buildings.value = data.list; selectedBuildingId.value = data.list[0]?.id || 0; } catch { uni.showToast({ title: "建筑列表加载失败", icon: "none" }); }
  cooldownTimer = setInterval(() => {
    nowTick.value = Date.now();
  }, 1000);
});

onUnmounted(() => {
  if (cooldownTimer) clearInterval(cooldownTimer);
});
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="发布帖子" show-back no-tab-bar compact background-variant="plain">
    <template #hero-extra>
    </template>

    <view class="publish-panel heritage-card">
      <view class="field title-field">
        <HeritageIcon name="edit" :size="36" />
        <input v-model="title" class="title-input" placeholder="添加标题" maxlength="30" />
        <text class="count">{{ title.length }}/30</text>
      </view>

      <view class="building-link">
        <text>关联建筑</text>
        <text :class="['accent', !selectedBuildingId && 'is-empty']">{{ buildings.find((item) => item.id === selectedBuildingId)?.name || '请在下方选择一座建筑（必选）' }}</text>
      </view>
      <scroll-view class="building-selector" scroll-x :show-scrollbar="false">
        <view class="building-track">
          <view
            v-for="item in buildings"
            :key="item.id"
            :class="['building-chip', selectedBuildingId === item.id && 'is-active']"
            @tap="selectBuilding(item.id)"
          >
            <image :src="item.coverImage" mode="aspectFill" class="building-chip__image" />
            <view class="building-chip__copy">
              <text class="building-chip__name">{{ item.name }}</text>
              <text class="building-chip__meta">{{ displayProtectionLevel(item.protectionLevel) }} · {{ item.era }}</text>
            </view>
          </view>
        </view>
      </scroll-view>

      <view class="textarea-wrap">
        <view class="textarea-line" />
        <textarea v-model="content" class="textarea" placeholder="分享你的建筑见闻、修复观察或研学笔记……" maxlength="1000" />
        <text class="textarea-count">{{ content.length }}/1000</text>
      </view>

      <view class="media-head">
        <text class="media-title">图片（{{ mediaItems.length }} / 9）</text>
        <text class="media-hint">支持图片，最多9张</text>
      </view>
      <view class="media-grid">
        <view v-for="(item, index) in mediaItems" :key="`${item.preview}-${index}`" class="media-box">
          <image :src="item.preview" mode="aspectFill" class="media-preview" />
          <view class="media-remove" role="button" aria-label="删除图片" hover-class="is-pressed" :hover-stay-time="60" @tap.stop="removeMedia(index)"><HeritageIcon name="close" :size="28" /></view>
        </view>
        <view v-if="mediaItems.length < 9" class="media-add" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap="addMedia"><HeritageIcon name="image" :size="48" /><text>添加图片</text></view>
      </view>

      <view class="publish-rule">每次发布间隔 60 秒；内容提交后进入审核，审核通过后公开展示。</view>
    </view>

    <view class="submit-bar">
      <HeritageButton block :loading="submitting" :disabled="remaining() > 0" @click="submit">
        {{ submitting ? '正在提交…' : remaining() > 0 ? `${remaining()} 秒后可再次发布` : '发布帖子' }}
      </HeritageButton>
    </view>
    <view class="submit-spacer" />
  </HeritageShell>
</template>

<style scoped lang="scss">
.publish-panel {
  padding: 30rpx 34rpx;
}

.field,
.building-link,
.textarea-wrap {
  border: 1rpx solid rgba($heritage-line-base, 0.22);
  border-radius: 10rpx;
  background: rgba(255, 250, 242, 0.4);
}

.title-field,
.building-link {
  min-height: 88rpx;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 24rpx;
}

.field-icon {
  color: $heritage-text-muted;
  font-size: 32rpx;
}

.title-input {
  flex: 1;
  margin-left: 16rpx;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 30rpx;
}

.count,
.textarea-count,
.media-hint {
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.building-link {
  gap: 16rpx;
  margin-top: $heritage-space-2;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 30rpx;
  font-weight: 700;
}

.accent {
  color: $heritage-red;
}

.accent.is-empty {
  color: $heritage-text-muted;
  font-family: $heritage-font-ui;
  font-size: 26rpx;
  font-weight: 500;
}

.building-selector {
  width: 100%;
  margin-top: 18rpx;
  overflow: hidden;
  white-space: nowrap;
}

.building-track {
  display: inline-flex;
  gap: 16rpx;
  padding-bottom: 4rpx;
}

.building-chip {
  width: 330rpx;
  display: grid;
  grid-template-columns: 96rpx 1fr;
  gap: 14rpx;
  padding: 12rpx;
  border: 1rpx solid rgba($heritage-line-base, 0.18);
  border-radius: $heritage-radius-control;
  background: rgba(255, 250, 242, 0.62);
}

.building-chip.is-active {
  border-color: $heritage-red;
  background: rgba($heritage-red, 0.08);
}

.building-chip__image {
  width: 96rpx;
  height: 78rpx;
  border-radius: 6rpx;
  background: $heritage-media-placeholder;
}

.building-chip__name,
.building-chip__meta {
  display: block;
}

.building-chip__name {
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 1.2;
}

.building-chip__meta {
  margin-top: 8rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.textarea-wrap {
  position: relative;
  height: 320rpx;
  margin-top: 24rpx;
  padding: 60rpx 30rpx 44rpx;
}

.textarea-line {
  position: absolute;
  left: 34rpx;
  right: 34rpx;
  top: 58rpx;
  height: 2rpx;
  background: $heritage-red-brown;
}

.textarea {
  width: 100%;
  height: 100%;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 26rpx;
  line-height: 1.6;
}

.textarea-count {
  position: absolute;
  right: 28rpx;
  bottom: 18rpx;
}

.media-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 34rpx;
}

.media-title {
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 30rpx;
  font-weight: 800;
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
  margin-top: 18rpx;
}

.media-box,
.media-add {
  height: 196rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $heritage-radius-control;
}

.media-box {
  position: relative;
  background: $heritage-media-placeholder;
  color: $heritage-text;
  font-size: 32rpx;
  overflow: hidden;
}

.media-preview {
  width: 100%;
  height: 100%;
}

.media-remove {
  position: absolute;
  top: 0;
  right: 0;
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  box-sizing: border-box;
  padding: 10rpx;
}

.media-remove ::after {
  display: none;
}

.media-add {
  flex-direction: column;
  gap: 10rpx;
  border: 1rpx dashed rgba($heritage-line-base, 0.32);
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.publish-rule {
  margin-top: $heritage-space-3;
  padding: $heritage-space-1 $heritage-space-2;
  border-radius: $heritage-radius-control;
  background: rgba($heritage-red, 0.07);
  color: $heritage-text;
  font-size: 24rpx;
  line-height: 1.6;
}

.submit-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  padding: $heritage-space-1 $heritage-space-3 calc(#{$heritage-space-1} + env(safe-area-inset-bottom));
  border-top: 1rpx solid $heritage-line;
  background: rgba(255, 250, 242, 0.96);
  box-shadow: 0 -8rpx 24rpx rgba(72, 38, 24, 0.08);
}

.submit-spacer {
  height: calc(136rpx + env(safe-area-inset-bottom));
}

.media-remove {
  @include heritage-pressable(0.985, 0.88);
}
</style>
