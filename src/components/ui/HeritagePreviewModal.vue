<script setup lang="ts">
// 通用图片预览：左右滑动切换、双击放大、右上角关闭。index < 0 表示关闭，由页面通过 v-model:index 控制。
import { ref, watch } from "vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";

const props = defineProps<{
  index: number;
  images: string[];
  imageStyle?: Record<string, string>;
}>();
const emit = defineEmits<{ (e: "update:index", value: number): void }>();

const scale = ref(1);
watch(
  () => props.index,
  () => {
    scale.value = 1;
  },
);

const close = () => emit("update:index", -1);
const toggleScale = () => {
  scale.value = scale.value === 1 ? 2 : 1;
};
const onChange = (event: { detail?: { current?: number } }) => {
  scale.value = 1;
  emit("update:index", event.detail?.current || 0);
};
</script>

<template>
  <view v-if="index >= 0" class="heritage-preview" @tap="close">
    <view class="heritage-preview__backdrop" />
    <view class="heritage-preview__content">
      <swiper class="heritage-preview__swiper" :current="index" :duration="240" :disable-touch="scale > 1" @change="onChange">
        <swiper-item v-for="(image, i) in images" :key="`preview-${image}-${i}`">
          <movable-area class="heritage-preview__zoom">
            <movable-view class="heritage-preview__zoom-view" direction="all" scale :scale-min="1" :scale-max="4" :scale-value="scale">
              <image :src="image" mode="aspectFit" class="heritage-preview__image" :style="imageStyle" @tap.stop @dbltap.stop="toggleScale" @dblclick.stop="toggleScale" />
            </movable-view>
          </movable-area>
        </swiper-item>
      </swiper>
    </view>
    <view class="heritage-preview__close" role="button" aria-label="关闭图片预览" hover-class="is-pressed" :hover-stay-time="60" @tap.stop="close">
      <HeritageIcon name="close-white" :size="36" />
    </view>
    <text class="heritage-preview__count">{{ index + 1 }} / {{ images.length }}</text>
  </view>
</template>

<style scoped lang="scss">
.heritage-preview {
  position: fixed;
  z-index: 1000;
  inset: 0;
}

.heritage-preview__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(5, 10, 8, 0.78);
  backdrop-filter: blur(8px);
}

.heritage-preview__content {
  position: absolute;
  inset: 90rpx 0 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.heritage-preview__swiper,
.heritage-preview__swiper swiper-item {
  width: 100%;
  height: 100%;
}

.heritage-preview__zoom,
.heritage-preview__zoom-view {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.heritage-preview__image {
  flex: none;
  max-width: 100%;
  max-height: 100%;
}

.heritage-preview__close {
  position: absolute;
  top: calc(env(safe-area-inset-top) + 112rpx);
  right: 30rpx;
  width: $heritage-tap-min;
  height: $heritage-tap-min;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba($heritage-white, 0.55);
  border-radius: 50%;
  @include heritage-pressable(0.94, 0.8);
}

.heritage-preview__count {
  position: absolute;
  bottom: 52rpx;
  left: 0;
  width: 100%;
  color: rgba($heritage-white, 0.85);
  font-size: 24rpx;
  text-align: center;
}
</style>
