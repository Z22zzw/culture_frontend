<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import HeritageBuildingCard from "@/components/ui/HeritageBuildingCard.vue";
import HeritagePostCard from "@/components/ui/HeritagePostCard.vue";
import HeritageProductCard from "@/components/ui/HeritageProductCard.vue";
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

const loadFavorites = async () => {
  try {
    const [buildingRefs, productRefs, postRefs] = await Promise.all([
      cultureApi.getFavorites("building"), cultureApi.getFavorites("product"), cultureApi.getFavorites("post"),
    ]);
    favoriteBuildings.value = (await Promise.all(buildingRefs.list.map((item) => cultureApi.getBuildingDetail(Number(item.targetId)).catch(() => null)))).filter(Boolean).map((item) => ({ ...item!, isFavorited: true }));
    favoriteProducts.value = (await Promise.all(productRefs.list.map((item) => cultureApi.getProductDetail(Number(item.targetId)).catch(() => null)))).filter(Boolean).map((item) => ({ ...item!, isFavorited: true }));
    favoritePosts.value = (await Promise.all(postRefs.list.map((item) => cultureApi.getPostDetail(Number(item.targetId)).catch(() => null)))).filter(Boolean).map((item) => ({ ...item!, isFavorited: true }));
  } catch (error) {
    favoriteBuildings.value = []; favoriteProducts.value = []; favoritePosts.value = [];
    uni.showToast({ title: error instanceof Error ? error.message : "收藏加载失败", icon: "none" });
  }
};

onShow(loadFavorites);

const removeFavorite = async (type: FavoriteTab, id: number) => {
  try { await cultureApi.removeFavorite(type, id); await loadFavorites(); uni.showToast({ title: "已取消收藏", icon: "none" }); } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : "操作失败", icon: "none" }); }
};
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="我的收藏" active-tab="mine" show-back compact background-variant="plain">
    <HeritageSegmented :items="tabs" :active="active" @change="active = $event as FavoriteTab" />

    <view class="toolbar">
      <text>☆ 最近收藏</text>
      <text class="list-icon">☷</text>
    </view>

    <view v-if="active === 'building'" class="favorite-list">
      <view v-for="item in favoriteBuildings" :key="item.id" class="favorite-item">
        <HeritageBuildingCard :item="item" compact />
        <button class="remove" @tap.stop="removeFavorite('building', item.id)">取消收藏</button>
      </view>
      <text class="total">共 {{ favoriteBuildings.length }} 条收藏</text>
      <HeritageState v-if="!favoriteBuildings.length" type="empty" title="暂无建筑收藏" description="在建筑详情页点亮收藏后会出现在这里。" />
    </view>

    <view v-if="active === 'product'" class="product-list">
      <view v-for="item in favoriteProducts" :key="item.id" class="favorite-item">
        <HeritageProductCard :item="item" />
        <button class="remove" @tap.stop="removeFavorite('product', item.id)">取消收藏</button>
      </view>
      <text class="total">共 {{ favoriteProducts.length }} 条收藏</text>
      <HeritageState v-if="!favoriteProducts.length" type="empty" title="暂无商品收藏" description="收藏文创商品或导览服务后会出现在这里。" />
    </view>

    <view v-if="active === 'post'" class="favorite-list">
      <view v-for="item in favoritePosts" :key="item.id" class="favorite-item">
        <HeritagePostCard :item="item" compact />
        <button class="remove" @tap.stop="removeFavorite('post', item.id)">取消收藏</button>
      </view>
      <text class="total">共 {{ favoritePosts.length }} 条收藏</text>
      <HeritageState v-if="!favoritePosts.length" type="empty" title="暂无留言收藏" description="收藏社区内容后会出现在这里。" />
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 24rpx 10rpx 14rpx;
  color: #7c695f;
  font-size: 26rpx;
}

.list-icon {
  color: #4a231a;
  font-size: 42rpx;
}

.favorite-list,
.product-list {
  display: grid;
  gap: 18rpx;
}

.favorite-item {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.remove {
  align-self: flex-end;
  height: 46rpx;
  padding: 0 26rpx;
  border-radius: 999rpx;
  background: rgba(189, 51, 37, 0.1);
  color: #bd3325;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 46rpx;
}

.remove::after {
  border: 0;
}

.total {
  margin: 12rpx 0 0;
  color: #4a231a;
  text-align: center;
  font-size: 26rpx;
}
</style>
