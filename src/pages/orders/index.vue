<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, ref } from "vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageSegmented from "@/components/ui/HeritageSegmented.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { cultureApi } from "@/api/culture";
import type { OrderItem, OrderStatus } from "@/types/domain";
import { cancelMockOrder } from "@/utils/mockRuntime";
import { openPage } from "@/utils/navigation";
import { formatDateTime } from "@/utils/format";

const active = ref<"all" | OrderStatus>("all");
const list = ref<OrderItem[]>([]);
const loading = ref(false);
const loadError = ref("");
const tabs = [
  { key: "all", label: "全部" },
  { key: "reserved", label: "商品提醒" },
  { key: "pending", label: "数字商品" },
  { key: "cancelled", label: "已取消" },
];

const load = async () => {
  loading.value = true;
  loadError.value = "";
  try {
    list.value = (await cultureApi.getOrders(active.value)).list;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : "网络开小差了";
  } finally {
    loading.value = false;
  }
};

const switchTab = async (key: string) => {
  active.value = key as typeof active.value;
  await load();
};

const cancelOrder = (id: number) => {
  uni.showModal({
    title: "取消订单",
    content: "取消后需要重新登记，确定取消吗？",
    confirmText: "取消订单",
    cancelText: "再想想",
    confirmColor: "#8f2b20",
    success: async (res) => {
      if (!res.confirm) return;
      cancelMockOrder(id);
      uni.showToast({ title: "已取消订单", icon: "none" });
      await load();
    },
  });
};

onMounted(load);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="我的订单" active-tab="mine" show-back compact>
    <view class="summary heritage-card">
      <text class="summary-title">订单与预约</text>
      <text class="summary-body">目前暂未开放在线支付，商品购买和导览预约可先登记，我们会在服务开放后及时通知你。</text>
    </view>

    <HeritageSegmented class="tabs" :items="tabs" :active="active" @change="switchTab" />

    <HeritageState v-if="loading" type="loading" title="正在读取订单" description="正在合并默认订单和本地登记记录。" />
    <HeritageState v-else-if="loadError" type="error" title="订单加载失败" :description="loadError" action-text="重试" @action="load" />
    <HeritageState v-else-if="!list.length" type="empty" title="暂无订单记录" description="在商品详情页登记提醒或预约后会出现在这里。" action-text="去商城" @action="openPage('/pages/mall/index')" />

    <view v-else class="order-list">
      <view v-for="item in list" :key="item.id" class="order-card heritage-card">
        <view class="order-head">
          <text class="order-no">{{ item.orderNo }}</text>
          <text :class="['status', `is-${item.status}`]">{{ item.statusText }}</text>
        </view>
        <view class="product-row" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage(`/pages/mall/detail?id=${item.product.id}`)">
          <image :src="item.product.coverImage" mode="aspectFill" class="product-image" />
          <view class="product-copy">
            <text class="product-name">{{ item.product.name }}</text>
            <text class="product-meta">{{ item.skuName || (item.product.type === 'virtual' ? '虚拟商品登记' : '实体商品提醒') }}</text>
            <text v-if="item.serviceTime" class="product-meta">预约时段 {{ formatDateTime(item.serviceTime) }}</text>
          </view>
        </view>
        <view class="order-bottom">
          <text class="amount">¥{{ item.amount }}</text>
          <view class="actions">
            <HeritageButton v-if="item.status !== 'cancelled'" variant="danger" size="md" @click="cancelOrder(item.id)">取消订单</HeritageButton>
            <HeritageButton variant="secondary" size="md" @click="openPage(`/pages/mall/detail?id=${item.product.id}`)">查看商品</HeritageButton>
          </view>
        </view>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.summary {
  padding: $heritage-space-2;
  border-radius: $heritage-radius-card;
}

.summary-title,
.summary-body,
.order-no,
.product-name,
.product-meta,
.amount {
  display: block;
}

.summary-title {
  color: $heritage-ink;
  font-size: 30rpx;
  font-weight: 800;
}

.summary-body {
  margin-top: 10rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  line-height: 1.5;
}

.tabs {
  margin-top: $heritage-space-2;
}

.order-list {
  display: grid;
  gap: $heritage-space-2;
  margin-top: $heritage-space-2;
}

.order-card {
  padding: $heritage-space-2;
  border-radius: $heritage-radius-card;
}

.order-head,
.order-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.order-no {
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.status {
  min-height: 44rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: rgba($heritage-red, 0.1);
  color: $heritage-red;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 44rpx;
}

.status.is-cancelled {
  background: rgba(92, 82, 75, 0.1);
  color: $heritage-text-muted;
}

.product-row {
  display: grid;
  grid-template-columns: 176rpx 1fr;
  gap: 20rpx;
  margin-top: 18rpx;
}

.product-image {
  width: 176rpx;
  height: 138rpx;
  border-radius: $heritage-radius-control;
  background: $heritage-media-placeholder;
}

.product-name {
  color: $heritage-ink;
  font-size: 30rpx;
  font-weight: 800;
  line-height: 1.28;
}

.product-meta {
  margin-top: 8rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  line-height: 1.35;
}

.order-bottom {
  margin-top: $heritage-space-2;
  padding-top: $heritage-space-1;
  border-top: 1rpx dashed $heritage-line;
}

.amount {
  color: $heritage-red;
  font-size: 32rpx;
  font-weight: 800;
}

.actions {
  display: flex;
  gap: $heritage-space-1;
}

.product-row {
  @include heritage-pressable(0.985, 0.88);
}
</style>
