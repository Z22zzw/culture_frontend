<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import HeritageBuildingCard from "@/components/ui/HeritageBuildingCard.vue";
import HeritagePostCard from "@/components/ui/HeritagePostCard.vue";
import HeritageProductCard from "@/components/ui/HeritageProductCard.vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageSegmented from "@/components/ui/HeritageSegmented.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import type { BuildingSummary, PostSummary, ProductSummary } from "@/types/domain";
import { cultureApi } from "@/api/culture";

type FavoriteTab = "building" | "product" | "post";

const active = ref<FavoriteTab>("building");
const tabs = [
  { key: "building", label: "建筑" },
  { key: "product", label: "商品" },
  { key: "post", label: "留言" },
];

const favoriteBuildings = ref<BuildingSummary[]>([]);
const favoriteProducts = ref<ProductSummary[]>([]);
const favoritePosts = ref<PostSummary[]>([]);

const loading = ref(false);
const loadError = ref("");

const loadFavorites = async () => {
  loading.value = true;
  loadError.value = "";
  try {
    const [buildingRefs, productRefs, postRefs] = await Promise.all([
      cultureApi.getFavorites("building"), cultureApi.getFavorites("product"), cultureApi.getFavorites("post"),
    ]);
    favoriteBuildings.value = (await Promise.all(buildingRefs.list.map((item) => cultureApi.getBuildingDetail(Number(item.targetId)).catch(() => null)))).filter(Boolean).map((item) => ({ ...item!, isFavorited: true }));
    favoriteProducts.value = (await Promise.all(productRefs.list.map((item) => cultureApi.getProductDetail(Number(item.targetId)).catch(() => null)))).filter(Boolean).map((item) => ({ ...item!, isFavorited: true }));
    favoritePosts.value = (await Promise.all(postRefs.list.map((item) => cultureApi.getPostDetail(Number(item.targetId)).catch(() => null)))).filter(Boolean).map((item) => ({ ...item!, isFavorited: true }));
  } catch (error) {
    favoriteBuildings.value = []; favoriteProducts.value = []; favoritePosts.value = [];
    loadError.value = error instanceof Error ? error.message : "收藏加载失败";
  } finally {
    loading.value = false;
  }
};

onShow(loadFavorites);

const removeFavorite = (type: FavoriteTab, id: number) => {
  uni.showModal({
    title: "取消收藏",
    content: "取消后可以在原页面重新收藏，确定取消吗？",
    confirmText: "取消收藏",
    cancelText: "保留",
    confirmColor: "#8f2b20",
    success: (res) => {
      if (res.confirm) void doRemoveFavorite(type, id);
    },
  });
};

const doRemoveFavorite = async (type: FavoriteTab, id: number) => {
  try { await cultureApi.removeFavorite(type, id); await loadFavorites(); uni.showToast({ title: "已取消收藏", icon: "none" }); } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : "操作失败", icon: "none" }); }
};
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="我的收藏" active-tab="mine" show-back compact background-variant="plain">
    <HeritageSegmented :items="tabs" :active="active" @change="active = $event as FavoriteTab" />

    <HeritageState v-if="loading" type="loading" title="正在读取收藏" description="请稍候" />
    <HeritageState v-else-if="loadError" type="error" title="收藏加载失败" :description="loadError" action-text="重试" @action="loadFavorites" />

    <view v-if="!loading && !loadError" class="toolbar">
      <text>共 <text class="toolbar__count">{{ active === 'building' ? favoriteBuildings.length : active === 'product' ? favoriteProducts.length : favoritePosts.length }}</text> 条收藏</text>
    </view>

    <view v-if="!loading && !loadError && active === 'building'" class="favorite-list">
      <view v-for="item in favoriteBuildings" :key="item.id" class="favorite-item">
        <HeritageBuildingCard :item="item" compact />
        <view class="favorite-item__bar"><HeritageButton variant="text" size="sm" @click="removeFavorite('building', item.id)">取消收藏</HeritageButton></view>
      </view>
      <HeritageState v-if="!favoriteBuildings.length" type="empty" title="暂无建筑收藏" description="在建筑详情页点亮收藏后会出现在这里。" />
    </view>

    <view v-if="active === 'product'" class="product-list">
      <view v-for="item in favoriteProducts" :key="item.id" class="favorite-item">
        <HeritageProductCard :item="item" />
        <view class="favorite-item__bar"><HeritageButton variant="text" size="sm" @click="removeFavorite('product', item.id)">取消收藏</HeritageButton></view>
      </view>
      <HeritageState v-if="!favoriteProducts.length" type="empty" title="暂无商品收藏" description="收藏文创商品或导览服务后会出现在这里。" />
    </view>

    <view v-if="active === 'post'" class="favorite-list">
      <view v-for="item in favoritePosts" :key="item.id" class="favorite-item">
        <HeritagePostCard :item="item" compact />
        <view class="favorite-item__bar"><HeritageButton variant="text" size="sm" @click="removeFavorite('post', item.id)">取消收藏</HeritageButton></view>
      </view>
      <HeritageState v-if="!favoritePosts.length" type="empty" title="暂无留言收藏" description="收藏社区内容后会出现在这里。" />
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: $heritage-space-2 8rpx $heritage-space-1;
  color: $heritage-text-muted;
  font-size: 26rpx;
}

.toolbar__count {
  color: $heritage-red;
  font-size: 32rpx;
  font-weight: 800;
}

.favorite-list,
.product-list {
  display: grid;
  gap: $heritage-space-2;
}

.favorite-item {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.favorite-item__bar {
  display: flex;
  justify-content: flex-end;
}
</style>
