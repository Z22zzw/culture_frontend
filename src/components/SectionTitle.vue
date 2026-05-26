<script setup lang="ts">
defineProps<{ title: string; action?: string }>();
defineEmits<{ action: [] }>();
</script>

<template>
  <view class="section-title">
    <view class="title-wrap">
      <view class="gold-line" />
      <text>{{ title }}</text>
    </view>
    <text v-if="action" class="action" @tap="$emit('action')">{{ action }}</text>
  </view>
</template>

<style scoped lang="scss">
.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 32rpx 0 20rpx;
}

.title-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  color: #2b2a27;
  font-size: 34rpx;
  font-weight: 600;
}

.gold-line {
  width: 8rpx;
  height: 30rpx;
  border-radius: 999rpx;
  background: #c49a5c;
}

.action {
  color: #a34e2f;
  font-size: 26rpx;
}
</style>
