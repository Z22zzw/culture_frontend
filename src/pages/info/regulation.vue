<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { orders } from "@/data/mock";
import { useAppStore } from "@/stores/app";
import type { AuditRecord } from "@/types/domain";
import { readMockAuditRecords } from "@/utils/mockRuntime";
import { formatDateTime } from "@/utils/format";

const appStore = useAppStore();
const auditRecords = ref<AuditRecord[]>([]);

const loadAudit = () => {
  auditRecords.value = readMockAuditRecords(orders);
};

onShow(loadAudit);

const enabledCount = computed(() => items.value.filter((item) => item.enabled).length);

const items = computed(() => [
  { title: "协议版本治理", enabled: Boolean(appStore.agreement), desc: appStore.agreement?.version || "V1.0" },
  { title: "平台服务状态", enabled: Boolean(appStore.features), desc: appStore.features?.shopPurchasable ? "商城服务可用" : "商城服务暂未开放" },
  { title: "服务记录", enabled: auditRecords.value.length > 0, desc: `${auditRecords.value.length} 条记录` },
  { title: "内容安全审核", enabled: true, desc: "发布内容进入审核" },
]);

const metrics = computed(() => [
  { label: "待处理", value: auditRecords.value.filter((item) => item.status === "待处理").length },
  { label: "已记录", value: auditRecords.value.filter((item) => item.status === "已记录").length },
  { label: "已读消息", value: auditRecords.value.filter((item) => item.status === "已读").length },
]);

const refresh = async () => {
  await appStore.bootstrap();
  loadAudit();
  uni.showToast({ title: "服务状态已更新", icon: "none" });
};
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="数字监管" show-back no-tab-bar compact>
    <view class="info-card heritage-card">
      <view class="info-top">
        <text class="kicker">合规能力</text>
        <text :class="['live-badge', enabledCount === 0 && 'is-off']">{{ enabledCount }}/{{ items.length }} 项已开启</text>
      </view>
      <text class="title">守住上线边界</text>
      <text class="body">我们通过隐私保护、内容审核和服务规范，保障你的使用安全。资源预览、下载和商城服务会根据实际开放情况逐步提供。</text>

      <view class="metric-grid">
        <view v-for="metric in metrics" :key="metric.label" class="metric">
          <text class="metric-value">{{ metric.value }}</text>
          <text class="metric-label">{{ metric.label }}</text>
        </view>
      </view>

      <view class="item-list">
        <view v-for="item in items" :key="item.title" class="item">
          <text :class="['item-icon', item.enabled && 'is-on']"><HeritageIcon :name="item.enabled ? 'check' : 'alert'" :size="28" /></text>
          <view>
            <text class="item-title">{{ item.title }}</text>
            <text class="item-desc">{{ item.desc }}</text>
          </view>
        </view>
      </view>
      <HeritageButton class="refresh" block @click="refresh">刷新服务状态</HeritageButton>
    </view>

    <view class="audit-card heritage-card">
      <view class="audit-head">
        <text class="audit-title">最近审计台账</text>
        <text class="audit-count">{{ auditRecords.length }} 条</text>
      </view>
      <HeritageState v-if="!auditRecords.length" type="empty" title="暂无操作留痕" description="发布帖子、登记订单、提交反馈或申请资源授权后会在这里出现。" />
      <view v-else class="audit-list">
        <view v-for="record in auditRecords.slice(0, 12)" :key="record.id" class="audit-item">
          <text class="audit-module">{{ record.module }}</text>
          <view class="audit-main">
            <view class="audit-row">
              <text class="audit-name">{{ record.title }}</text>
              <text :class="['audit-status', record.status === '待处理' && 'is-pending', record.status === '已取消' && 'is-muted']">{{ record.status }}</text>
            </view>
            <text class="audit-desc">{{ record.desc }}</text>
            <text class="audit-time">{{ formatDateTime(record.createdAt) }}</text>
          </view>
        </view>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.info-card,
.audit-card {
  padding: 34rpx;
}

.audit-card {
  margin-top: 18rpx;
}

.kicker,
.title,
.body,
.metric-value,
.metric-label,
.item-title,
.item-desc,
.audit-title,
.audit-count,
.audit-name,
.audit-desc,
.audit-time {
  display: block;
}

.info-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $heritage-space-1;
}

.kicker {
  color: $heritage-teal;
  font-size: 24rpx;
  font-weight: 800;
}

.live-badge {
  padding: 4rpx 16rpx;
  border: 1rpx solid rgba($heritage-teal, 0.24);
  border-radius: $heritage-radius-pill;
  background: $heritage-teal-soft;
  color: $heritage-teal;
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

.metric-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12rpx;
  margin-top: 26rpx;
}

.metric {
  padding: 18rpx 8rpx;
  border: 1rpx solid rgba($heritage-teal, 0.14);
  border-radius: $heritage-radius-control;
  background: rgba(212, 232, 228, 0.35);
  text-align: center;
}

.metric-value {
  color: $heritage-teal;
  font-size: 42rpx;
  font-weight: 800;
  line-height: 1;
}

.metric-label {
  margin-top: 8rpx;
  color: $heritage-ink;
  font-size: 24rpx;
  font-weight: 800;
}

.item-list {
  display: grid;
  gap: 14rpx;
  margin-top: 26rpx;
}

.item {
  display: flex;
  align-items: center;
  gap: 14rpx;
  color: $heritage-ink;
  font-size: 26rpx;
  font-weight: 800;
}

.item-icon {
  flex: none;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: $heritage-gold-soft;
  color: $heritage-brown;
  text-align: center;
  line-height: 40rpx;
  font-size: 24rpx;
}

.item-icon.is-on {
  background: $heritage-teal;
  color: $heritage-cream;
}

.item-title {
  color: $heritage-ink;
  font-size: 26rpx;
}

.item-desc {
  margin-top: 4rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  font-weight: 600;
}

.refresh {
  margin-top: 28rpx;
}

.audit-head,
.audit-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
}

.audit-title {
  color: $heritage-ink;
  font-size: 32rpx;
  font-weight: 800;
}

.audit-count {
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.audit-list {
  display: grid;
  gap: 16rpx;
  margin-top: 20rpx;
}

.audit-item {
  display: grid;
  grid-template-columns: 72rpx minmax(0, 1fr);
  gap: 16rpx;
  padding: 18rpx;
  border-radius: 8rpx;
  background: rgba(255, 250, 242, 0.68);
  box-shadow: inset 0 0 0 1rpx rgba(115, 54, 35, 0.1);
}

.audit-module {
  width: 62rpx;
  height: 62rpx;
  border-radius: 50%;
  background: $heritage-cream;
  color: $heritage-red;
  text-align: center;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 62rpx;
}

.audit-main {
  min-width: 0;
}

.audit-name {
  flex: 1;
  min-width: 0;
  color: $heritage-ink;
  font-size: 26rpx;
  font-weight: 800;
  line-height: 1.3;
}

.audit-status {
  flex: none;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: $heritage-teal-soft;
  color: $heritage-teal;
  font-size: 24rpx;
  font-weight: 800;
}

.audit-status.is-pending {
  background: $heritage-gold-soft;
  color: $heritage-brown;
}

.audit-status.is-muted {
  background: rgba(95, 84, 78, 0.12);
  color: $heritage-text-muted;
}

.audit-desc {
  margin-top: 8rpx;
  color: $heritage-text-body;
  font-size: 24rpx;
  line-height: 1.45;
}

.audit-time {
  margin-top: 10rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.live-badge.is-off {
  border-color: $heritage-gold-border;
  background: $heritage-gold-soft;
  color: $heritage-brown;
}
</style>
