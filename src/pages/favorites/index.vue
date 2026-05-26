<script setup lang="ts">
import { ref } from "vue";
import BuildingCard from "@/components/BuildingCard.vue";
import { buildings, posts, products } from "@/data/mock";

const active = ref<"building" | "product" | "post">("building");
</script>

<template>
  <view class="page safe-bottom">
    <view class="segmented">
      <view :class="['segmented-item', active === 'building' && 'active']" @tap="active = 'building'">建筑</view>
      <view :class="['segmented-item', active === 'product' && 'active']" @tap="active = 'product'">商品</view>
      <view :class="['segmented-item', active === 'post' && 'active']" @tap="active = 'post'">留言</view>
    </view>
    <view class="list">
      <BuildingCard v-if="active === 'building'" v-for="item in buildings.filter((b) => b.isFavorited)" :key="item.id" :item="item" />
      <view v-if="active === 'product'" v-for="item in products" :key="item.id" class="simple-card card">{{ item.name }}</view>
      <view v-if="active === 'post'" v-for="item in posts.filter((p) => p.isFavorited)" :key="item.id" class="simple-card card">{{ item.title }}</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.list {
  display: grid;
  gap: 20rpx;
  margin-top: 24rpx;
}

.simple-card {
  padding: 28rpx;
  color: #2b2a27;
  font-size: 28rpx;
}
</style>
