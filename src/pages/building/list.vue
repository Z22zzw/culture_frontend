<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import BuildingCard from "@/components/BuildingCard.vue";
import { cultureApi } from "@/api/culture";
import type { BuildingSummary } from "@/types/domain";

const filters = reactive({
  keyword: "",
  types: "",
  protectionLevel: "",
  eraTag: "",
});
const list = ref<BuildingSummary[]>([]);
const filterOpen = ref(false);

const load = async () => {
  const data = await cultureApi.getBuildings({ ...filters, page: 1, pageSize: 20 });
  list.value = data.list;
};

onMounted(load);
</script>

<template>
  <view class="page">
    <view class="search-row">
      <input v-model="filters.keyword" class="search" placeholder="搜索建筑名称或地址" confirm-type="search" @confirm="load" />
      <button class="filter-btn" @tap="filterOpen = !filterOpen">筛选</button>
    </view>

    <view v-if="filterOpen" class="filter-panel card">
      <view class="filter-line">
        <text class="filter-label">类型</text>
        <text :class="['chip', !filters.types && 'active']" @tap="filters.types = ''; load()">全部</text>
        <text :class="['chip', filters.types === 'cultural' && 'active']" @tap="filters.types = 'cultural'; load()">文保建筑</text>
        <text :class="['chip', filters.types === 'historic' && 'active']" @tap="filters.types = 'historic'; load()">优秀历史</text>
      </view>
      <view class="filter-line">
        <text class="filter-label">级别</text>
        <text :class="['chip', !filters.protectionLevel && 'active']" @tap="filters.protectionLevel = ''; load()">全部</text>
        <text :class="['chip', filters.protectionLevel === '全国重点' && 'active']" @tap="filters.protectionLevel = '全国重点'; load()">全国重点</text>
        <text :class="['chip', filters.protectionLevel === '市级' && 'active']" @tap="filters.protectionLevel = '市级'; load()">市级</text>
      </view>
      <view class="filter-line">
        <text class="filter-label">年代</text>
        <text :class="['chip', !filters.eraTag && 'active']" @tap="filters.eraTag = ''; load()">全部</text>
        <text :class="['chip', filters.eraTag === 'republic' && 'active']" @tap="filters.eraTag = 'republic'; load()">民国</text>
        <text :class="['chip', filters.eraTag === 'modern' && 'active']" @tap="filters.eraTag = 'modern'; load()">近代</text>
      </view>
    </view>

    <view class="list">
      <BuildingCard v-for="item in list" :key="item.id" :item="item" />
      <view v-if="!list.length" class="empty card">暂无符合条件的建筑</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.search-row {
  display: flex;
  gap: 16rpx;
}

.search {
  flex: 1;
  height: 76rpx;
  padding: 0 24rpx;
  border-radius: 22rpx;
  color: #2b2a27;
  background: #fffbf5;
  font-size: 28rpx;
}

.filter-btn {
  width: 132rpx;
  height: 76rpx;
  border-radius: 22rpx;
  color: #fff;
  background: #a34e2f;
  font-size: 28rpx;
}

.filter-panel {
  margin-top: 18rpx;
  padding: 22rpx;
}

.filter-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14rpx;
  margin-bottom: 18rpx;
}

.filter-line:last-child {
  margin-bottom: 0;
}

.filter-label {
  min-width: 72rpx;
  color: #6e695f;
  font-size: 26rpx;
}

.chip {
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  color: #6e695f;
  background: #f4ede3;
  font-size: 24rpx;
}

.chip.active {
  color: #a34e2f;
  background: #e8d5cc;
  font-weight: 600;
}

.list {
  display: grid;
  gap: 20rpx;
  margin-top: 24rpx;
}

.empty {
  padding: 72rpx 24rpx;
  color: #9a948a;
  text-align: center;
  font-size: 28rpx;
}
</style>
