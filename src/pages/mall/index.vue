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
  { key: "service", label: "线下服务" },
];
const sortOptions = [
  { key: "default", label: "默认" },
  { key: "priceAsc", label: "价格升序" },
  { key: "priceDesc", label: "价格降序" },
] as const;

const searchButtonText = computed(() => {
  const current = sortOptions.find((item) => item.key === sort.value);
  return current?.label || "默认";
});

const applyFilters = () => {
  const value = keyword.value.trim();
  const filtered = allList.value.filter((item) => {
    const target = `${item.name}${item.building?.name || ""}${item.type === "service" ? "导览 服务 预约" : "文创 商品 周边"}`;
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

const cycleSort = () => {
  const index = sortOptions.findIndex((item) => item.key === sort.value);
  sort.value = sortOptions[(index + 1) % sortOptions.length].key;
  applyFilters();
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
  <HeritageShell title="商城" subtitle="文旅融合" active-tab="mall">
    <view class="notice heritage-card">一期商城以登记提醒和线下预约为主，支付与购物车暂不接入；商品与服务流程先用本地登记记录闭环展示。</view>
    <view class="mall-tools">
      <HeritageSearchBar v-model="keyword" placeholder="搜索文创、导览或建筑" :button-text="searchButtonText" @search="applyFilters" @action="cycleSort" />
    </view>
    <HeritageSegmented class="tabs" :items="tabs" :active="active" @change="switchType" />
    <view class="sort-strip">
      <button v-for="item in sortOptions" :key="item.key" :class="['sort-chip', sort === item.key && 'is-active']" @tap="setSort(item.key)">
        {{ item.label }}
      </button>
    </view>

    <HeritageState v-if="loading" type="loading" title="正在读取商城内容" description="正在加载文创商品和线下服务。" />
    <HeritageState v-else-if="error" type="error" title="加载失败" :description="error" action-text="重试" @action="load" />
    <HeritageState v-else-if="!list.length" type="empty" title="暂无可展示商品" description="换个关键词或分类试试。" action-text="清空搜索" @action="keyword = ''; applyFilters()" />

    <view v-else class="product-grid">
      <HeritageProductCard v-for="item in list" :key="item.id" :item="item" />
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.notice {
  padding: 20rpx 24rpx;
  color: #6a4030;
  font-size: 25rpx;
  line-height: 1.55;
}

.mall-tools {
  margin-top: 18rpx;
}

.tabs {
  margin-top: 20rpx;
}

.sort-strip {
  display: flex;
  gap: 12rpx;
  margin-top: 16rpx;
}

.sort-chip {
  width: auto;
  height: 52rpx;
  margin: 0;
  padding: 0 18rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.2);
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.72);
  color: #5d160c;
  font-size: 23rpx;
  font-weight: 800;
  line-height: 52rpx;
}

.sort-chip.is-active {
  border-color: #bd3325;
  background: rgba(189, 51, 37, 0.1);
  color: #bd3325;
}

.sort-chip::after {
  border: 0;
}

.product-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
  margin-top: 22rpx;
}
</style>
