import { defineStore } from "pinia";
import { cultureApi } from "@/api/culture";
import type { Agreement, FeatureFlags, UserProfile } from "@/types/domain";

export const useAppStore = defineStore("app", {
  state: () => ({
    agreement: null as Agreement | null,
    features: null as FeatureFlags | null,
    user: null as UserProfile | null,
    agreementVisible: false,
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.user || uni.getStorageSync("token")),
  },
  actions: {
    async bootstrap() {
      const [agreement, features] = await Promise.all([cultureApi.getAgreement(), cultureApi.getFeatures()]);
      this.agreement = agreement;
      this.features = features;
      const acceptedVersion = uni.getStorageSync("acceptedAgreementVersion");
      this.agreementVisible = acceptedVersion !== agreement.version;
    },
    acceptAgreement() {
      if (!this.agreement) return;
      uni.setStorageSync("acceptedAgreementVersion", this.agreement.version);
      this.agreementVisible = false;
    },
    rejectAgreement() {
      this.agreementVisible = false;
      // 微信小程序环境下可退出；H5 调试时退回上一页。
      const runtime = globalThis as unknown as { wx?: { exitMiniProgram?: () => void } };
      if (runtime.wx?.exitMiniProgram) {
        runtime.wx.exitMiniProgram();
      } else {
        uni.navigateBack();
      }
    },
    ensureLogin() {
      if (this.isLoggedIn) return true;
      uni.showToast({ title: "请先登录", icon: "none" });
      return false;
    },
    mockLogin() {
      uni.setStorageSync("token", "mock-token");
      this.user = {
        id: 10086,
        nickname: "建筑爱好者",
        avatar: "https://api.dicebear.com/7.x/initials/svg?seed=WB",
        status: 1,
      };
    },
    logout() {
      uni.removeStorageSync("token");
      this.user = null;
    },
  },
});
