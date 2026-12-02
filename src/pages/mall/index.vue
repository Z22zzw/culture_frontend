<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, ref } from "vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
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
const loading = ref(true);
const error = ref("");
const tabs = [
  { key: "physical", label: "实体商品" },
  { key: "virtual", label: "虚拟商品" },
];
const sortOptions = [
  { key: "default", label: "默认", fullLabel: "默认排序" },
  { key: "priceAsc", label: "价格↑", fullLabel: "价格从低到高" },
  { key: "priceDesc", label: "价格↓", fullLabel: "价格从高到低" },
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

let latestRequest = 0;
const load = async () => {
  const request = ++latestRequest;
  loading.value = true;
  error.value = "";
  try {
    const data = await cultureApi.getProducts(active.value);
    if (request !== latestRequest) return;
    allList.value = data.list;
    applyFilters();
  } catch {
    if (request === latestRequest) error.value = "商城数据暂时无法加载";
  } finally {
    if (request === latestRequest) loading.value = false;
  }
};

const switchType = async (key: string) => {
  if (key === active.value) return;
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
    <HeritageSegmented class="tabs" :items="tabs" :active="active" @change="switchType" />
    <view v-if="!loading && !error && list.length" class="sort-row">
      <text class="sort-row__count">共 {{ list.length }} 件</text>
      <view class="sort-strip">
        <HeritageButton
          v-for="item in sortOptions"
          :key="item.key"
          variant="text"
          :class="['sort-option', sort === item.key && 'is-active']"
          :aria-label="item.fullLabel"
          :aria-pressed="sort === item.key"
          @click="setSort(item.key)"
        >{{ item.label }}</HeritageButton>
      </view>
    </view>

    <HeritageState v-if="loading" type="loading" title="正在加载商品" />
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

.tabs {
  margin-top: $heritage-space-2;
}

.sort-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $heritage-space-1;
  margin-top: 8rpx;
}

.sort-row__count {
  color: $heritage-text-muted;
  font-size: 24rpx;
  font-weight: 500;
  white-space: nowrap;
}

.sort-strip {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4rpx;
}

.sort-strip .sort-option {
  padding: 0 12rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.sort-strip .sort-option.is-active {
  color: $heritage-action;
  text-decoration: underline;
  text-underline-offset: 6rpx;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $heritage-space-2;
}
</style>
