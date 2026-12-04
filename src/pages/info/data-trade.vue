<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import type { AuthorizationConsultation, ResourceAccessRequest } from "@/types/domain";
import { addMockDataConsultation, readMockDataConsultations, readMockResourceAccessRequests } from "@/utils/mockRuntime";
import { openPage } from "@/utils/navigation";

const consultations = ref<AuthorizationConsultation[]>([]);
const resourceRequests = ref<ResourceAccessRequest[]>([]);

const load = () => {
  consultations.value = readMockDataConsultations();
  resourceRequests.value = readMockResourceAccessRequests();
};

onShow(load);

const consult = () => {
  addMockDataConsultation();
  load();
  uni.showToast({ title: "已记录授权咨询", icon: "none" });
};
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="数据交易" show-back no-tab-bar compact>
    <view class="info-card heritage-card">
      <text class="kicker">服务范围</text>
      <text class="title">数字资源在线预览</text>
      <text class="body">当前支持在建筑详情中在线预览 BIM/CAD、高清图等数字资源，下载、付费和授权服务将在完善后开放。</text>
      <view class="grid">
        <view class="item is-allow">
          <text class="item-title">可做</text>
          <text class="item-body">建筑详情内预览资料、查看修缮记录、提交授权咨询。</text>
        </view>
        <view class="item is-limit">
          <text class="item-title">受控事项</text>
          <text class="item-body">数字资产售卖、直链下载、未授权传播。</text>
        </view>
      </view>
      <view class="actions">
        <HeritageButton @click="openPage('/pages/building/detail?id=1&tab=archive')">查看数字档案</HeritageButton>
        <HeritageButton variant="secondary" @click="consult">授权咨询</HeritageButton>
      </view>
    </view>

    <view class="record-card heritage-card">
      <view class="record-head">
        <text class="record-title">授权咨询记录</text>
        <text class="record-count">{{ consultations.length }} 条</text>
      </view>
      <text v-if="!consultations.length" class="empty-record">点击授权咨询后，会在这里看到处理记录。</text>
      <view v-else class="record-list">
        <view v-for="item in consultations" :key="item.id" class="record-item">
          <view class="record-top">
            <text class="record-name">{{ item.topic }}</text>
            <text class="record-status">已提交</text>
          </view>
          <text class="record-body">{{ item.content }}</text>
          <text class="record-time">{{ item.createdAt }}</text>
        </view>
      </view>
    </view>

    <view class="record-card heritage-card">
      <view class="record-head">
        <text class="record-title">资源授权申请</text>
        <text class="record-count">{{ resourceRequests.length }} 条</text>
      </view>
      <text v-if="!resourceRequests.length" class="empty-record">在建筑详情的数字档案中申请授权后会出现在这里。</text>
      <view v-else class="record-list">
        <view v-for="item in resourceRequests" :key="item.id" class="record-item" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage(`/pages/building/detail?id=${item.buildingId}&tab=archive`)">
          <view class="record-top">
            <text class="record-name">{{ item.resourceName }}</text>
            <text class="record-status">待审核</text>
          </view>
          <text class="record-body">资源授权申请已进入审核队列，可回到建筑档案页查看资源上下文。</text>
          <text class="record-time">{{ item.createdAt }}</text>
        </view>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.info-card,
.record-card {
  padding: 34rpx;
}

.record-card {
  margin-top: 18rpx;
}

.kicker,
.title,
.body,
.item-title,
.item-body,
.record-title,
.record-count,
.record-name,
.record-body,
.record-time {
  display: block;
}

.kicker {
  color: $heritage-red;
  font-size: 24rpx;
  font-weight: 800;
}

.title {
  margin-top: 10rpx;
  color: $heritage-ink;
  font-size: 40rpx;
  font-weight: 800;
}

.body {
  margin-top: 20rpx;
  color: $heritage-text-body;
  font-size: 28rpx;
  line-height: 1.65;
}

.grid {
  display: grid;
  gap: 16rpx;
  margin-top: 26rpx;
}

.item {
  padding: 20rpx;
  border-radius: $heritage-radius-control;
  background: rgba($heritage-red, 0.08);
}

.item.is-allow {
  border: 1rpx solid rgba($heritage-teal, 0.22);
  background: rgba(212, 232, 228, 0.42);
}

.item.is-allow .item-title {
  color: $heritage-teal;
}

.item.is-limit {
  border: 1rpx solid $heritage-gold-border;
  background: $heritage-gold-soft;
}

.item.is-limit .item-title {
  color: $heritage-brown;
}

.item-title {
  color: $heritage-ink;
  font-size: 28rpx;
  font-weight: 800;
}

.item-body {
  margin-top: 8rpx;
  color: $heritage-text-body;
  font-size: 24rpx;
  line-height: 1.5;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
  margin-top: 28rpx;
}

.record-head,
.record-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.record-title {
  color: $heritage-ink;
  font-size: 32rpx;
  font-weight: 800;
}

.record-count {
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.record-list {
  display: grid;
  gap: 16rpx;
  margin-top: 20rpx;
}

.empty-record {
  display: block;
  padding: 32rpx 0 10rpx;
  color: $heritage-text-soft;
  font-size: 24rpx;
  line-height: 1.5;
}

.record-item {
  padding: 20rpx;
  border-radius: 8rpx;
  background: rgba(255, 250, 242, 0.64);
  box-shadow: inset 0 0 0 1rpx rgba(115, 54, 35, 0.1);
}

.record-name {
  flex: 1;
  color: $heritage-ink;
  font-size: 26rpx;
  font-weight: 800;
  line-height: 1.35;
}

.record-status {
  flex: none;
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: rgba($heritage-red, 0.12);
  color: $heritage-red;
  font-size: 24rpx;
  font-weight: 800;
}

.record-body {
  margin-top: 10rpx;
  color: $heritage-text-body;
  font-size: 24rpx;
  line-height: 1.5;
}

.record-time {
  margin-top: 12rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.record-item {
  @include heritage-pressable(0.985, 0.88);
}
</style>
