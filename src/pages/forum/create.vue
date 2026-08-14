<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, onUnmounted, ref } from "vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import type { BuildingSummary } from "@/types/domain";
import { useAppStore } from "@/stores/app";
import { uploadCommunityMedia, type SelectedMedia } from "@/utils/mediaUpload";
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
  if (!selectedBuildingId.value) return uni.showToast({ title: "请选择关联建筑", icon: "none" });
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
  uni.showToast({ title: "图片和视频审核升级中，暂不支持发布素材", icon: "none" });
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
      <button class="top-submit" :disabled="submitting" @tap="submit">发布</button>
    </template>

    <view class="publish-panel heritage-card">
      <view class="field title-field">
        <text class="field-icon">✎</text>
        <input v-model="title" class="title-input" placeholder="添加标题" maxlength="30" />
        <text class="count">{{ title.length }}/30</text>
      </view>

      <view class="building-link" @tap="openPage('/pages/building/list')">
        <text>关联建筑：</text>
        <text class="accent">{{ buildings.find((item) => item.id === selectedBuildingId)?.name || '选择建筑' }}</text>
        <text class="arrow">›</text>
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
              <text class="building-chip__meta">{{ item.protectionLevel }} · {{ item.era }}</text>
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
        <text class="media-title">图片 / 视频（{{ mediaItems.length }} / 9）</text>
        <text class="media-hint">支持图片或视频，最多9个</text>
      </view>
      <view class="media-grid">
        <view v-for="(item, index) in mediaItems" :key="`${item.preview}-${index}`" class="media-box">
          <video v-if="item.type === 'video'" :src="item.preview" class="media-preview" muted />
          <image v-else :src="item.preview" mode="aspectFill" class="media-preview" />
          <text @tap.stop="removeMedia(index)">×</text>
        </view>
        <view class="media-add" @tap="addMedia"><text class="plus">＋</text><text>添加图片 / 视频</text></view>
      </view>

      <view class="publish-rule">◷ 发布间隔超过60秒，内容提交后进入审核</view>
      <button :class="[remaining() > 0 ? 'heritage-ghost-button' : 'heritage-primary-button', 'bottom-submit']" :disabled="submitting" @tap="submit">
        {{ submitting ? '正在提交…' : remaining() > 0 ? `${remaining()}S 后可再次发布` : '发布' }}
      </button>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.top-submit {
  position: absolute;
  right: 190rpx;
  top: var(--shell-back-top, 44px);
  z-index: 3;
  width: 112rpx;
  height: var(--shell-back-height, 32px);
  min-height: 54rpx;
  border-radius: 999rpx;
  background: #bd3325;
  color: #fff8ef;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 28rpx;
  font-weight: 700;
}

.publish-panel {
  padding: 30rpx 34rpx;
}

.field,
.building-link,
.textarea-wrap {
  border: 1rpx solid rgba(95, 54, 38, 0.22);
  border-radius: 10rpx;
  background: rgba(255, 250, 242, 0.4);
}

.title-field,
.building-link {
  height: 82rpx;
  display: flex;
  align-items: center;
  padding: 0 24rpx;
}

.field-icon {
  color: #8a8178;
  font-size: 34rpx;
}

.title-input {
  flex: 1;
  margin-left: 16rpx;
  color: #4a231a;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 31rpx;
}

.count,
.textarea-count,
.media-hint {
  color: #8a8178;
  font-size: 24rpx;
}

.building-link {
  margin-top: 24rpx;
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 30rpx;
  font-weight: 700;
}

.accent {
  color: #bd3325;
}

.arrow {
  margin-left: auto;
  color: #4f463d;
  font-size: 44rpx;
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
  border: 1rpx solid rgba(95, 54, 38, 0.18);
  border-radius: 10rpx;
  background: rgba(255, 250, 242, 0.62);
}

.building-chip.is-active {
  border-color: #bd3325;
  background: rgba(189, 51, 37, 0.08);
}

.building-chip__image {
  width: 96rpx;
  height: 78rpx;
  border-radius: 6rpx;
  background: #69170d;
}

.building-chip__name,
.building-chip__meta {
  display: block;
}

.building-chip__name {
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 25rpx;
  font-weight: 800;
  line-height: 1.2;
}

.building-chip__meta {
  margin-top: 8rpx;
  color: #7c695f;
  font-size: 21rpx;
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
  background: #8a3125;
}

.textarea {
  width: 100%;
  height: 100%;
  color: #4a231a;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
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
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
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
  border-radius: 8rpx;
}

.media-box {
  position: relative;
  background: #69170d;
  color: #4a231a;
  font-size: 32rpx;
  overflow: hidden;
}

.media-preview {
  width: 100%;
  height: 100%;
}

.media-box text {
  position: absolute;
  right: 14rpx;
  top: 14rpx;
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  background: #fff8ef;
  text-align: center;
  line-height: 32rpx;
}

.media-add {
  flex-direction: column;
  gap: 10rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.22);
  color: #8a8178;
  font-size: 22rpx;
}

.plus {
  font-size: 64rpx;
  line-height: 1;
}

.publish-rule {
  margin-top: 34rpx;
  padding: 18rpx 22rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.18);
  border-radius: 10rpx;
  color: #5d160c;
  font-size: 25rpx;
  font-weight: 700;
}

.bottom-submit {
  width: 430rpx;
  margin: 38rpx auto 0;
}
</style>
