<script setup lang="ts">
import { onMounted, ref } from "vue";
import { cultureApi } from "@/api/culture";
import type { ProductSummary, ProductType } from "@/types/domain";

const active = ref<ProductType>("physical");
const list = ref<ProductSummary[]>([]);

const load = async () => {
  const data = await cultureApi.getProducts(active.value);
  list.value = data.list;
};

const switchType = async (type: ProductType) => {
  active.value = type;
  await load();
};

onMounted(load);

const openDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/mall/detail?id=${id}` });
};
</script>

<template>
  <view class="page safe-bottom">
    <view class="notice">一期商城仅展示实体商品与线下服务，购买、购物车与支付将在二期开放。</view>
    <view class="segmented mall-tabs">
      <view :class="['segmented-item', active === 'physical' && 'active']" @tap="switchType('physical')">实体商品</view>
      <view :class="['segmented-item', active === 'service' && 'active']" @tap="switchType('service')">线下服务</view>
    </view>

    <view class="product-grid">
      <view v-for="item in list" :key="item.id" class="product-card card" @tap="openDetail(item.id)">
        <image :src="item.coverImage" mode="aspectFill" class="product-image" />
        <view class="product-body">
          <text class="product-name">{{ item.name }}</text>
          <view class="price-row">
            <text class="price">¥{{ item.price }}</text>
            <text class="status">{{ item.purchasableHint || '即将开放' }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.mall-tabs {
  margin-top: 24rpx;
}

.product-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
  margin-top: 24rpx;
}

.product-card {
  overflow: hidden;
}

.product-image {
  width: 100%;
  height: 260rpx;
  background: #e8d5cc;
}

.product-body {
  padding: 20rpx;
}

.product-name {
  display: block;
  min-height: 72rpx;
  color: #2b2a27;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 1.3;
}

.price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 16rpx;
}

.price {
  color: #a34e2f;
  font-size: 32rpx;
  font-weight: 700;
}

.status {
  color: #9a948a;
  font-size: 22rpx;
}
</style>
