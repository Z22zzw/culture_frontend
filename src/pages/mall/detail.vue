<script setup lang="ts">
import { onMounted, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { cultureApi } from "@/api/culture";
import type { ProductDetail, ServiceSlot } from "@/types/domain";

const id = ref(1);
const product = ref<ProductDetail>();
const slots = ref<ServiceSlot[]>([]);

onLoad((query) => {
  id.value = Number(query?.id || 1);
});

onMounted(async () => {
  product.value = await cultureApi.getProductDetail(id.value);
  if (product.value.type === "service") {
    slots.value = await cultureApi.getServiceSlots(id.value);
  }
});
</script>

<template>
  <view class="page safe-bottom">
    <swiper class="media-swiper" circular indicator-dots>
      <swiper-item v-for="image in product?.images" :key="image">
        <image :src="image" class="media" mode="aspectFill" />
      </swiper-item>
    </swiper>
    <view class="detail card">
      <text class="title">{{ product?.name }}</text>
      <text class="price">¥{{ product?.price }}</text>
      <text class="desc">{{ product?.description }}</text>
      <view v-if="product?.skus?.length" class="sku-list">
        <text v-for="sku in product.skus" :key="sku.id" class="tag">{{ sku.skuName }} · 库存 {{ sku.stock }}</text>
      </view>
      <view v-if="slots.length" class="slot-list">
        <view v-for="slot in slots" :key="slot.id" class="slot">
          <text>{{ slot.slotStart }}</text>
          <text>剩余 {{ slot.remaining }}/{{ slot.capacity }}</text>
        </view>
      </view>
    </view>
    <view class="bottom-bar">
      <button class="btn disabled">{{ product?.purchasableHint || '即将开放购买' }}</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.media-swiper {
  height: 520rpx;
  border-radius: 32rpx;
  overflow: hidden;
}

.media {
  width: 100%;
  height: 100%;
}

.detail {
  margin-top: 24rpx;
  padding: 28rpx;
}

.title,
.price,
.desc {
  display: block;
}

.title {
  color: #2b2a27;
  font-size: 38rpx;
  font-weight: 600;
}

.price {
  margin-top: 16rpx;
  color: #a34e2f;
  font-size: 42rpx;
  font-weight: 700;
}

.desc {
  margin-top: 20rpx;
  color: #6e695f;
  font-size: 28rpx;
  line-height: 1.65;
}

.sku-list,
.slot-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 24rpx;
}

.slot {
  width: 100%;
  display: flex;
  justify-content: space-between;
  padding: 18rpx 20rpx;
  border-radius: 18rpx;
  background: #f4ede3;
  color: #6e695f;
  font-size: 24rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #fffbf5;
  border-top: 1rpx solid #e6dfd4;
}
</style>
