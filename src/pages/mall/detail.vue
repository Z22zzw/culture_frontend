<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { onMounted, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { cultureApi } from "@/api/culture";
import type { ProductDetail, ServiceSlot } from "@/types/domain";
import { addMockOrder, setMockFavorite } from "@/utils/mockRuntime";
import { openPage } from "@/utils/navigation";

const id = ref(1);
const product = ref<ProductDetail>();
const slots = ref<ServiceSlot[]>([]);
const selectedSku = ref<number>();
const selectedSlot = ref<number>();
const favorited = ref(false);
const loading = ref(false);
const activeImageIndex = ref(0);

onLoad((query) => {
  id.value = Number(query?.id || 1);
});

onMounted(async () => {
  loading.value = true;
  product.value = await cultureApi.getProductDetail(id.value);
  favorited.value = Boolean(product.value.isFavorited);
  activeImageIndex.value = 0;
  selectedSku.value = product.value.skus?.[0]?.id;
  if (product.value.type === "service") {
    slots.value = await cultureApi.getServiceSlots(id.value);
    selectedSlot.value = slots.value[0]?.id;
  }
  loading.value = false;
});

const toggleFavorite = () => {
  favorited.value = !favorited.value;
  setMockFavorite("product", id.value, favorited.value);
  uni.showToast({ title: favorited.value ? "已收藏商品" : "已取消收藏", icon: "none" });
};

const setActiveImage = (index: number) => {
  activeImageIndex.value = index;
};

const handleImageChange = (event: { detail?: { current?: number } }) => {
  activeImageIndex.value = event.detail?.current || 0;
};

const submit = () => {
  if (!product.value) return;
  if (product.value?.type === "service" && !selectedSlot.value) {
    uni.showToast({ title: "请选择预约时段", icon: "none" });
    return;
  }
  const sku = product.value.skus?.find((item) => item.id === selectedSku.value);
  const slot = slots.value.find((item) => item.id === selectedSlot.value);
  addMockOrder({ product: product.value, skuName: sku?.skuName, serviceSlot: slot });
  uni.showToast({ title: product.value.type === "service" ? "已登记预约" : "已登记提醒", icon: "success" });
  setTimeout(() => openPage("/pages/orders/index"), 500);
};
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="商品详情" show-back no-tab-bar compact>
    <HeritageState v-if="loading" type="loading" title="正在读取商品详情" description="正在加载商品图片、规格和服务时段。" />

    <template v-else>
    <swiper class="media-swiper" circular indicator-dots :current="activeImageIndex" @change="handleImageChange">
      <swiper-item v-for="(image, index) in product?.images" :key="`${image}-${index}`">
        <image :src="image" class="media" mode="aspectFill" />
      </swiper-item>
    </swiper>
    <scroll-view class="thumb-scroll" scroll-x :show-scrollbar="false">
      <view class="thumb-track">
        <image
          v-for="(image, index) in product?.images"
          :key="`thumb-${image}-${index}`"
          :src="image"
          mode="aspectFill"
          :class="['thumb', activeImageIndex === index && 'is-active']"
          @tap.stop="setActiveImage(index)"
        />
      </view>
    </scroll-view>
    <view class="detail heritage-card">
      <view class="title-row">
        <text class="title">{{ product?.name }}</text>
        <button :class="['favorite', favorited && 'is-on']" @tap="toggleFavorite">{{ favorited ? '♥' : '♡' }}</button>
      </view>
      <view class="price-row">
        <text class="price">{{ product && product.price > 0 ? `¥${product.price}` : "商品展示" }}</text>
        <text class="heritage-tag">{{ product?.type === 'service' ? '线下服务' : '实体商品' }}</text>
      </view>
      <text class="desc">{{ product?.description }}</text>
      <view v-if="product?.skus?.length" class="sku-list">
        <text v-for="sku in product.skus" :key="sku.id" :class="['sku', selectedSku === sku.id && 'is-active']" @tap="selectedSku = sku.id">
          {{ sku.skuName }} · 库存 {{ sku.stock }}
        </text>
      </view>
      <view v-if="slots.length" class="slot-list">
        <view v-for="slot in slots" :key="slot.id" :class="['slot', selectedSlot === slot.id && 'is-active']" @tap="selectedSlot = slot.id">
          <text>{{ slot.slotStart }}</text>
          <text>剩余 {{ slot.remaining }}/{{ slot.capacity }}</text>
        </view>
      </view>
    </view>
    <view class="bottom-bar">
      <button class="heritage-primary-button" @tap="submit">{{ product?.type === 'service' ? '登记预约' : '登记提醒' }}</button>
    </view>
    <view class="bottom-spacer" />
    </template>
  </HeritageShell>
</template>

<style scoped lang="scss">
.media-swiper {
  height: 520rpx;
  overflow: hidden;
  border-radius: 10rpx;
}

.media {
  width: 100%;
  height: 100%;
}

.thumb-scroll {
  width: 100%;
  margin-top: 14rpx;
  overflow: hidden;
  white-space: nowrap;
}

.thumb-track {
  display: inline-flex;
  gap: 14rpx;
}

.thumb {
  width: 160rpx;
  height: 96rpx;
  border-radius: 6rpx;
  background: #69170d;
}

.thumb.is-active {
  box-shadow: inset 0 0 0 5rpx #bd3325, 0 6rpx 14rpx rgba(114, 29, 19, 0.2);
}

.detail {
  margin-top: 20rpx;
  padding: 28rpx;
}

.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18rpx;
}

.title,
.price,
.desc {
  display: block;
}

.title {
  flex: 1;
  color: #5d160c;
  font-size: 38rpx;
  font-weight: 800;
}

.favorite {
  width: 58rpx;
  color: #4a231a;
  font-size: 46rpx;
  line-height: 1;
}

.favorite.is-on {
  color: #bd3325;
}

.price-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-top: 14rpx;
}

.price {
  color: #bd3325;
  font-size: 42rpx;
  font-weight: 800;
}

.desc {
  margin-top: 18rpx;
  color: #50443c;
  font-size: 27rpx;
  line-height: 1.65;
}

.sku-list,
.slot-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 22rpx;
}

.sku {
  min-height: 42rpx;
  padding: 4rpx 18rpx;
  border: 1rpx solid rgba(126, 79, 52, 0.2);
  border-radius: 999rpx;
  color: #5d3a2b;
  font-size: 22rpx;
  line-height: 42rpx;
}

.sku.is-active,
.slot.is-active {
  border-color: #bd3325;
  background: rgba(189, 51, 37, 0.1);
  color: #bd3325;
}

.slot {
  width: 100%;
  display: flex;
  justify-content: space-between;
  padding: 18rpx 20rpx;
  border: 1rpx solid transparent;
  border-radius: 8rpx;
  background: rgba(189, 51, 37, 0.08);
  color: #5b5048;
  font-size: 24rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid rgba(95, 54, 38, 0.16);
  background: rgba(255, 250, 242, 0.96);
}

.bottom-spacer {
  height: calc(132rpx + env(safe-area-inset-bottom));
}
</style>
