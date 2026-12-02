<script setup lang="ts">
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
withDefaults(
  defineProps<{
    modelValue: string;
    placeholder?: string;
    buttonText?: string;
  }>(),
  {
    placeholder: "搜索关键词",
    buttonText: "",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  search: [];
  action: [];
}>();

const updateValue = (event: InputEvent) => {
  const detail = (event as unknown as { detail?: { value?: string | number } }).detail;
  emit("update:modelValue", String(detail?.value || ""));
};
</script>

<template>
  <view class="heritage-search">
    <view class="heritage-search__field">
      <HeritageIcon name="search" :size="36" />
      <input
        :value="modelValue"
        class="heritage-search__input"
        :placeholder="placeholder"
        placeholder-class="heritage-placeholder"
        confirm-type="search"
        @input="updateValue"
        @confirm="emit('search')"
      />
    </view>
    <HeritageButton v-if="buttonText" class="heritage-search__button" @click="emit('action')">{{ buttonText }}</HeritageButton>
  </view>
</template>

<style scoped lang="scss">
.heritage-search {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.heritage-search__field {
  flex: 1;
  min-height: $heritage-tap-min;
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 0 24rpx;
  min-width: 0;
  box-sizing: border-box;
  border: 1rpx solid $heritage-border;
  border-radius: $heritage-radius-control;
  background: $heritage-surface;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

/* #ifdef H5 */
.heritage-search__field:focus-within {
  border-color: rgba(189, 51, 37, 0.36);
  box-shadow: 0 8rpx 20rpx rgba(72, 42, 26, 0.07), 0 0 0 4rpx rgba(189, 51, 37, 0.08);
}
/* #endif */

.heritage-search__input {
  flex: 1;
  min-width: 0;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 26rpx;
}

.heritage-search__button {
  flex: 0 0 auto;
}
</style>
