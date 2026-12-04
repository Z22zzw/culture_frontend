<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, onMounted, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import HeritageChip from "@/components/ui/HeritageChip.vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritagePreviewModal from "@/components/ui/HeritagePreviewModal.vue";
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
const loadError = ref("");
const activeImageIndex = ref(0);
const previewImageIndex = ref(-1);
const galleryImages = computed(() => product.value?.images || []);
const imageMetrics = ref<Record<number, { width: number; height: number }>>({});
const viewport = (() => {
  try {
    const info = uni.getSystemInfoSync();
    return { width: info.windowWidth || 375, height: info.windowHeight || 667 };
  } catch (_) {
    return { width: 375, height: 667 };
  }
})();
const activeImageMetric = computed(() => imageMetrics.value[activeImageIndex.value]);
const galleryFrameStyle = computed(() => {
  const metric = activeImageMetric.value;
  const contentWidth = Math.max(280, viewport.width - 32);
  const ratio = metric?.width && metric.height ? metric.width / metric.height : 1.45;
  const height = Math.max(220, Math.min(viewport.height * 0.55, contentWidth / ratio));
  return { height: `${Math.round(height)}px` };
});
const previewImageStyle = computed(() => {
  const metric = imageMetrics.value[previewImageIndex.value];
  const ratio = metric?.width && metric.height ? metric.width / metric.height : 1.45;
  const availableWidth = viewport.width;
  const availableHeight = Math.max(200, viewport.height - (viewport.width * 210) / 750);
  let width = availableWidth;
  let height = width / ratio;

  if (height > availableHeight) {
    height = availableHeight;
    width = height * ratio;
  }

  return {
    width: `${Math.round(width)}px`,
    height: `${Math.round(height)}px`,
  };
});

onLoad((query) => {
  id.value = Number(query?.id || 1);
});

const load = async () => {
  loading.value = true;
  loadError.value = "";
  try {
    product.value = await cultureApi.getProductDetail(id.value);
    favorited.value = Boolean(product.value.isFavorited);
    activeImageIndex.value = 0;
    selectedSku.value = product.value.skus?.[0]?.id;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : "网络开小差了";
  } finally {
    loading.value = false;
  }
};

onMounted(load);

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

const handleImageLoad = (index: number, event: any) => {
  const width = Number(event.detail?.width || 0);
  const height = Number(event.detail?.height || 0);
  if (width > 0 && height > 0) imageMetrics.value[index] = { width, height };
};

const previewImage = (index: number) => {
  previewImageIndex.value = index;
};

const submit = () => {
  if (!product.value) return;
  const sku = product.value.skus?.find((item) => item.id === selectedSku.value);
  addMockOrder({ product: product.value, skuName: sku?.skuName });
  uni.showToast({ title: product.value.type === "virtual" ? "已登记数字商品" : "已登记商品提醒", icon: "success" });
  setTimeout(() => openPage("/pages/orders/index"), 500);
};
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="商品详情" show-back no-tab-bar compact :overlay-active="previewImageIndex >= 0">
    <HeritageState v-if="loading" type="loading" title="正在读取商品详情" description="正在加载商品图片、规格和服务时段。" />
    <HeritageState v-else-if="loadError" type="error" title="商品加载失败" :description="loadError" action-text="重试" @action="load" />

    <template v-else>
    <swiper class="media-swiper" :style="galleryFrameStyle" circular indicator-dots indicator-color="rgba(255, 248, 239, 0.55)" indicator-active-color="#fff8ef" :current="activeImageIndex" @change="handleImageChange">
      <swiper-item v-for="(image, index) in product?.images" :key="`${image}-${index}`">
        <view class="media-frame" role="button" aria-label="查看大图" hover-class="is-pressed" :hover-stay-time="60" @tap="previewImage(index)">
          <image :src="image" class="media-frame__blur" mode="aspectFill" aria-hidden="true" />
          <image :src="image" class="media" mode="aspectFit" @load="handleImageLoad(index, $event)" />
        </view>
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
      </view>
      <view class="price-row">
        <text class="price">{{ product && product.price > 0 ? `¥${product.price}` : "商品展示" }}</text>
        <text class="heritage-tag">{{ product?.type === 'virtual' ? '虚拟商品' : '实体商品' }}</text>
      </view>
      <text class="desc">{{ product?.description }}</text>
      <view v-if="product?.skus?.length" class="sku-list">
        <HeritageChip v-for="sku in product.skus" :key="sku.id" :active="selectedSku === sku.id" @click="selectedSku = sku.id">{{ sku.skuName }} · 库存 {{ sku.stock }}</HeritageChip>
      </view>
      <view v-if="slots.length" class="slot-list">
        <view v-for="slot in slots" :key="slot.id" :class="['slot', selectedSlot === slot.id && 'is-active']" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap="selectedSlot = slot.id">
          <text>{{ slot.slotStart }}</text>
          <text>剩余 {{ slot.remaining }}/{{ slot.capacity }}</text>
        </view>
      </view>
    </view>
    <view class="bottom-bar">
      <view class="favorite-btn" role="button" :aria-label="favorited ? '取消收藏' : '收藏'" hover-class="is-pressed" :hover-stay-time="60" @tap="toggleFavorite">
        <HeritageIcon :name="favorited ? 'heart-fill' : 'heart'" :size="44" />
        <text class="favorite-btn__label">{{ favorited ? '已收藏' : '收藏' }}</text>
      </view>
      <HeritageButton class="bottom-bar__main" @click="submit">{{ product?.type === 'virtual' ? '登记数字商品' : '登记商品提醒' }}</HeritageButton>
    </view>
    <view class="bottom-spacer" />
    </template>
    <HeritagePreviewModal v-model:index="previewImageIndex" :images="galleryImages" :image-style="previewImageStyle" />
  </HeritageShell>
</template>

<style scoped lang="scss">
.media-swiper {
  // 内容区宽 690rpx（屏宽 750rpx - 两侧各 30rpx），按原图 8:5 比例展示。
  width: 100%;
  min-height: 220px;
  overflow: hidden;
  border-radius: 10rpx;
  background: $heritage-paper-line;
}

.media-frame {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: $heritage-paper-line;
}

.media-frame__blur {
  position: absolute;
  inset: -8%;
  width: 116%;
  height: 116%;
  opacity: 0.3;
  filter: blur(22px);
  transform: scale(1.08);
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
  height: 104rpx;
  border-radius: $heritage-radius-control;
  background: $heritage-media-placeholder;
}

.thumb.is-active {
  box-shadow: inset 0 0 0 5rpx $heritage-red, 0 6rpx 14rpx rgba(114, 29, 19, 0.2);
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
  color: $heritage-ink;
  font-size: 38rpx;
  font-weight: 800;
}

.price-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-top: 14rpx;
}

.price {
  color: $heritage-red;
  font-size: 42rpx;
  font-weight: 800;
}

.desc {
  margin-top: 18rpx;
  color: $heritage-text-body;
  font-size: 26rpx;
  line-height: 1.65;
}

.sku-list,
.slot-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 22rpx;
}


.sku.is-active,
.slot.is-active {
  border-color: $heritage-red;
  background: rgba($heritage-red, 0.1);
  color: $heritage-red;
}

.slot {
  width: 100%;
  display: flex;
  justify-content: space-between;
  min-height: 88rpx;
  align-items: center;
  box-sizing: border-box;
  padding: 0 $heritage-space-2;
  border: 1rpx solid transparent;
  border-radius: $heritage-radius-control;
  background: rgba($heritage-red, 0.08);
  color: $heritage-text;
  font-size: 26rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: $heritage-space-2;
  padding: $heritage-space-1 $heritage-space-3 calc(#{$heritage-space-1} + env(safe-area-inset-bottom));
  border-top: 1rpx solid rgba($heritage-line-base, 0.16);
  background: rgba(255, 250, 242, 0.96);
  box-shadow: 0 -8rpx 24rpx rgba(72, 38, 24, 0.08);
}

.bottom-bar__main {
  flex: 1;
}

.favorite-btn {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rpx;
  min-width: 96rpx;
  min-height: $heritage-tap-min;
  border-radius: $heritage-radius-control;
  -webkit-tap-highlight-color: transparent;
}

.favorite-btn.is-pressed {
  background-color: rgba($heritage-red, 0.07);
}

.favorite-btn__label {
  color: $heritage-text-muted;
  font-size: 24rpx;
  line-height: 1;
}

.bottom-spacer {
  height: calc(144rpx + env(safe-area-inset-bottom));
}

.media-frame {
  @include heritage-pressable(0.985, 0.88);
}

.slot {
  @include heritage-pressable(0.985, 0.88);
}
</style>
