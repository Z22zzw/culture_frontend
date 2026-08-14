<script setup lang="ts">
import { onLoad, onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { onMounted, ref } from "vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import type { LanternFestivalArticle } from "@/types/domain";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
const article = ref<LanternFestivalArticle>(); const failed = ref(false); let id=0;
onLoad(q=>{id=Number(q?.id||0)}); onMounted(async()=>{try{article.value=await cultureApi.getLanternFestivalArticle(id)}catch(_){failed.value=true}});
const date=(v?:number)=>v?new Date(v).toLocaleDateString("zh-CN"):"";
const shareTitle=()=>article.value?.title||APP_SHARE_TITLE;
onShareAppMessage(()=>({title:shareTitle(),path:`/pages/lantern-festival/detail?id=${id}`,imageUrl:SHARE_COVER_IMAGE}));
onShareTimeline(()=>({title:shareTitle(),query:`id=${id}`,imageUrl:SHARE_COVER_IMAGE}));
</script>
<template><HeritageShell title="非遗灯会" show-back no-tab-bar compact><view v-if="article" class="article"><text class="kicker">非遗灯会</text><text class="title">{{article.title}}</text><text class="date">{{date(article.publishedAt)}}　汉嘉数字文保</text><image v-if="article.coverURL" :src="article.coverURL" mode="widthFix" class="cover"/><rich-text class="rich" :nodes="article.content"/></view><view v-else class="empty">{{failed?'文章不存在或暂未发布':'正在打开文章…'}}</view></HeritageShell></template>
<style scoped lang="scss">.article{padding:42rpx 38rpx 78rpx;background:#fffdf8}.kicker{color:#b44428;font-size:22rpx;font-weight:700;letter-spacing:3rpx}.title{display:block;margin:15rpx 0;color:#3e201a;font-family:"FengYaSong","STKaiti","KaiTi","Songti SC",serif;font-size:46rpx;font-weight:700;line-height:1.35}.date{display:block;padding-bottom:28rpx;color:#a59080;font-size:22rpx}.cover{width:100%;margin-bottom:30rpx;border-radius:10rpx}.rich{color:#523b30;font-size:30rpx;line-height:1.9}.empty{padding:150rpx 30rpx;color:#927d70;text-align:center}</style>
