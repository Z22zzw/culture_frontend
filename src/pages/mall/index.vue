<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, onMounted, ref } from "vue";
import HeritageSegmented from "@/components/ui/HeritageSegmented.vue";
import HeritageProductCard from "@/components/ui/HeritageProductCard.vue";
import HeritageSearchBar from "@/components/ui/HeritageSearchBar.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { cultureApi } from "@/api/culture";
import type { ProductSummary, ProductType } from "@/types/domain";

const active = ref<ProductType>("physical");
const keyword = ref("");
const sort = ref<"default" | "priceAsc" | "priceDesc">("default");
const list = ref<ProductSummary[]>([]);
const allList = ref<ProductSummary[]>([]);
const loading = ref(false);
const error = ref("");
const tabs = [
  { key: "physical", label: "实体商品" },
  { key: "virtual", label: "虚拟商品" },
];
const sortOptions = [
  { key: "default", label: "默认" },
  { key: "priceAsc", label: "价格升序" },
  { key: "priceDesc", label: "价格降序" },
] as const;

const applyFilters = () => {
  const value = keyword.value.trim();
  const filtered = allList.value.filter((item) => {
    const target = `${item.name}${item.building?.name || ""}${item.type === "virtual" ? "数字 虚拟 内容" : "文创 商品 周边"}`;
    return !value || target.includes(value);
  });
  list.value = [...filtered].sort((a, b) => {
    if (sort.value === "priceAsc") return a.price - b.price;
    if (sort.value === "priceDesc") return b.price - a.price;
    return a.id - b.id;
  });
};

const load = async () => {
  loading.value = true;
  error.value = "";
  try {
    const data = await cultureApi.getProducts(active.value);
    allList.value = data.list;
    applyFilters();
  } catch {
    error.value = "商城数据暂时无法加载";
  } finally {
    loading.value = false;
  }
};

const switchType = async (key: string) => {
  active.value = key as ProductType;
  await load();
};

const setSort = (key: (typeof sortOptions)[number]["key"]) => {
  sort.value = key;
  applyFilters();
};

onMounted(load);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="商城" subtitle="文旅融合 · 周边与导览" active-tab="mall">
    <view class="mall-tools">
      <HeritageSearchBar v-model="keyword" placeholder="搜索文创、导览或建筑" button-text="搜索" @search="applyFilters" @action="applyFilters" />
    </view>
    <view class="mall-banner heritage-card">
      <view class="mall-banner__copy">
        <text class="mall-banner__kicker">文保文创展陈</text>
        <text class="mall-banner__title">把城市建筑记忆带回家</text>
        <text class="mall-banner__desc">当前处于展示登记阶段，可先浏览详情并登记心仪好物提醒</text>
      </view>
      <text class="mall-banner__seal">文创</text>
    </view>
    <HeritageSegmented class="tabs" :items="tabs" :active="active" @change="switchType" />
    <view class="sort-row">
      <text class="sort-row__count">共 {{ list.length }} 件</text>
      <view class="sort-strip">
        <view v-for="item in sortOptions" :key="item.key" :class="['sort-chip', sort === item.key && 'is-active']" role="button" @tap="setSort(item.key)">
          {{ item.label }}
        </view>
      </view>
    </view>

    <HeritageState v-if="loading" type="loading" title="正在读取商城内容" description="正在加载商品内容。" />
    <HeritageState v-else-if="error" type="error" title="加载失败" :description="error" action-text="重试" @action="load" />
    <HeritageState v-else-if="!list.length" type="empty" title="暂无可展示商品" description="换个关键词或分类试试。" action-text="清空搜索" @action="keyword = ''; applyFilters()" />

    <view v-else class="product-grid">
      <HeritageProductCard v-for="item in list" :key="item.id" :item="item" />
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.mall-tools {
  margin-top: $heritage-space-1;
}

.mall-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $heritage-space-2;
  margin-top: $heritage-space-2;
  padding: 24rpx;
  border-color: $heritage-gold-border;
  background: linear-gradient(135deg, rgba(255, 251, 245, 0.96) 0%, rgba(253, 244, 228, 0.92) 100%);
}

.mall-banner__copy {
  flex: 1;
  min-width: 0;
}

.mall-banner__kicker,
.mall-banner__title,
.mall-banner__desc {
  display: block;
}

.mall-banner__kicker {
  color: $heritage-teal;
  font-size: 22rpx;
  font-weight: 800;
  letter-spacing: 1rpx;
}

.mall-banner__title {
  margin-top: 6rpx;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 32rpx;
  font-weight: 800;
  line-height: 1.25;
}

.mall-banner__desc {
  margin-top: 8rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  line-height: 1.45;
}

.mall-banner__seal {
  flex: 0 0 auto;
  width: 78rpx;
  height: 78rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid rgba(189, 51, 37, 0.28);
  border-radius: 20rpx;
  background: rgba(189, 51, 37, 0.08);
  color: $heritage-red;
  font-family: $heritage-font-display;
  font-size: 28rpx;
  font-weight: 800;
}

.tabs {
  margin-top: $heritage-space-2;
}

.sort-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $heritage-space-1;
  margin-top: $heritage-space-2;
}

.sort-row__count {
  color: $heritage-text-muted;
  font-size: 24rpx;
  font-weight: 700;
  white-space: nowrap;
}

.sort-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.sort-chip {
  min-height: 58rpx;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 20rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.18);
  border-radius: $heritage-radius-pill;
  background: rgba(255, 251, 245, 0.78);
  color: $heritage-text;
  font-size: 24rpx;
  font-weight: 700;
}

.sort-chip.is-active {
  border-color: $heritage-red;
  background: rgba(189, 51, 37, 0.1);
  color: $heritage-red;
  font-weight: 800;
}

.product-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $heritage-space-2;
  margin-top: $heritage-space-2;
}
</style>
