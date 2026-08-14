<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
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
      <text class="kicker">一期边界</text>
      <text class="title">数字资源仅在线预览</text>
      <text class="body">一期不开展数字资产在线交易。BIM/CAD、高清图等数字资源仅在建筑详情中按权限在线预览；付费、下载与授权通道需等待专项合规评审。</text>
      <view class="grid">
        <view class="item">
          <text class="item-title">可做</text>
          <text class="item-body">建筑详情内预览资料、查看修缮记录、提交授权咨询。</text>
        </view>
        <view class="item">
          <text class="item-title">受控事项</text>
          <text class="item-body">数字资产售卖、直链下载、未授权传播。</text>
        </view>
      </view>
      <view class="actions">
        <button class="heritage-primary-button" @tap="openPage('/pages/building/detail?id=1&tab=archive')">查看数字档案</button>
        <button class="heritage-secondary-button" @tap="consult">授权咨询</button>
      </view>
    </view>

    <view class="record-card heritage-card">
      <view class="record-head">
        <text class="record-title">授权咨询记录</text>
        <text class="record-count">{{ consultations.length }} 条</text>
      </view>
      <HeritageState v-if="!consultations.length" type="empty" title="暂无授权咨询" description="点击授权咨询后，会在这里看到处理记录。" />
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
      <HeritageState v-if="!resourceRequests.length" type="empty" title="暂无资源授权申请" description="在建筑详情的数字档案中申请授权后会出现在这里。" />
      <view v-else class="record-list">
        <view v-for="item in resourceRequests" :key="item.id" class="record-item" @tap="openPage(`/pages/building/detail?id=${item.buildingId}&tab=archive`)">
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
  color: #bd3325;
  font-size: 24rpx;
  font-weight: 800;
}

.title {
  margin-top: 10rpx;
  color: #5d160c;
  font-size: 40rpx;
  font-weight: 800;
}

.body {
  margin-top: 20rpx;
  color: #51453d;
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
  border-radius: 8rpx;
  background: rgba(189, 51, 37, 0.08);
}

.item-title {
  color: #5d160c;
  font-size: 28rpx;
  font-weight: 800;
}

.item-body {
  margin-top: 8rpx;
  color: #5b5048;
  font-size: 25rpx;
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
  color: #5d160c;
  font-size: 32rpx;
  font-weight: 800;
}

.record-count {
  color: #8a7566;
  font-size: 24rpx;
}

.record-list {
  display: grid;
  gap: 16rpx;
  margin-top: 20rpx;
}

.record-item {
  padding: 20rpx;
  border-radius: 8rpx;
  background: rgba(255, 250, 242, 0.64);
  box-shadow: inset 0 0 0 1rpx rgba(115, 54, 35, 0.1);
}

.record-name {
  flex: 1;
  color: #5d160c;
  font-size: 27rpx;
  font-weight: 800;
  line-height: 1.35;
}

.record-status {
  flex: none;
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(189, 51, 37, 0.12);
  color: #bd3325;
  font-size: 22rpx;
  font-weight: 800;
}

.record-body {
  margin-top: 10rpx;
  color: #51453d;
  font-size: 25rpx;
  line-height: 1.5;
}

.record-time {
  margin-top: 12rpx;
  color: #8a8178;
  font-size: 22rpx;
}
</style>
