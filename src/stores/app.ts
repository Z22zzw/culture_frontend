import { defineStore } from "pinia";
import { cultureApi } from "@/api/culture";
import type { Agreement, FeatureFlags, UserProfile } from "@/types/domain";
import { openPage } from "@/utils/navigation";

const USER_KEY = "userProfile";

const readStoredUser = (): UserProfile | null => {
  try {
    const raw = uni.getStorageSync(USER_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
};

const writeStoredUser = (user: UserProfile) => {
  uni.setStorageSync(USER_KEY, JSON.stringify(user));
};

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
      const privacyVersion = agreement.privacyPolicy?.version || "missing";
      this.agreementVisible = acceptedVersion !== `${agreement.version}|${privacyVersion}`;

      const token = uni.getStorageSync("token");
      if (token === "mock-token") {
        this.logout();
      } else if (token) {
        try {
          await this.refreshMe();
        } catch {
          this.logout();
        }
      }
    },
    acceptAgreement() {
      if (!this.agreement) return;
      uni.setStorageSync("acceptedAgreementVersion", `${this.agreement.version}|${this.agreement.privacyPolicy?.version || "missing"}`);
      this.agreementVisible = false;
    },
    rejectAgreement() {
      // 拒绝后保留引导状态。微信小程序支持退出，H5 留在协议页。
      const runtime = globalThis as unknown as { wx?: { exitMiniProgram?: () => void } };
      if (runtime.wx?.exitMiniProgram) {
        runtime.wx.exitMiniProgram();
      } else {
        uni.showToast({ title: "同意协议后才可进入", icon: "none" });
      }
    },
    ensureLogin() {
      if (this.isLoggedIn) return true;
      uni.showToast({ title: "请先登录后再使用助手", icon: "none", duration: 900 });
      setTimeout(() => openPage("/pages/mine/index?from=assistant"), 950);
      return false;
    },
    async loginWithWeChat() {
      if (this.agreementVisible) {
        uni.showToast({ title: "请先阅读并同意用户协议和隐私政策", icon: "none", duration: 900 });
        setTimeout(() => openPage("/pages/privacy/index?from=login"), 950);
        return false;
      }
      if (uni.getSystemInfoSync().uniPlatform !== "mp-weixin") {
        const result = await cultureApi.wxLogin("__h5_test_login__");
        uni.setStorageSync("token", result.token);
        await this.refreshMe();
        return true;
      }
      const code = await new Promise<string>((resolve, reject) => uni.login({ provider: "weixin", success: (res) => res.code ? resolve(res.code) : reject(new Error("未获取登录凭证")), fail: reject }));
      const result = await cultureApi.wxLogin(code);
      uni.setStorageSync("token", result.token);
      await this.refreshMe();
      return true;
    },
    async refreshMe() {
      const user = await cultureApi.getMe();
      this.user = { id: user.id, nickname: user.nickname || "微信用户", avatar: user.avatarUrl || "", phone: user.phone || "", phoneAuthorized: Boolean(user.phone), status: 1 };
      writeStoredUser(this.user);
    },
    async updateProfile(input: Pick<UserProfile, "nickname" | "avatar">) {
      if (this.agreementVisible) {
        uni.showToast({ title: "请先阅读并同意用户协议和隐私政策", icon: "none" });
        return;
      }
      if (!this.user) return;
      await cultureApi.updateMe({ nickname: input.nickname.trim(), avatar: input.avatar });
      await this.refreshMe();
    },
    async bindPhone(code: string) {
      if (!this.user) return;
      await cultureApi.bindPhone(code);
      await this.refreshMe();
    },
    logout() {
      if (uni.getStorageSync("token")) void cultureApi.logout().catch(() => undefined);
      uni.removeStorageSync("token");
      uni.removeStorageSync(USER_KEY);
      this.user = null;
    },
  },
});
