import { defineStore } from "pinia";
import { cultureApi } from "@/api/culture";
import type { Agreement, FeatureFlags, UserProfile } from "@/types/domain";

const USER_KEY = "mockUserProfile";

const defaultUser = (): UserProfile => ({
  id: 10086,
  nickname: "建筑爱好者",
  avatar: "",
  status: 1,
  phone: "",
  phoneAuthorized: false,
});

const readStoredUser = (): UserProfile | null => {
  try {
    const raw = uni.getStorageSync(USER_KEY);
    return raw ? ({ ...defaultUser(), ...(JSON.parse(raw) as UserProfile) } as UserProfile) : null;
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
      this.agreementVisible = acceptedVersion !== agreement.version;

      if (uni.getStorageSync("token")) {
        this.user = readStoredUser() || defaultUser();
        writeStoredUser(this.user);
      }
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
      if (this.isLoggedIn) {
        if (!this.user) this.mockLogin();
        return true;
      }
      this.mockLogin();
      uni.showToast({ title: "已使用本地身份登录", icon: "none" });
      return true;
    },
    mockLogin() {
      uni.setStorageSync("token", "mock-token");
      this.user = readStoredUser() || defaultUser();
      writeStoredUser(this.user);
    },
    updateProfile(input: Partial<Pick<UserProfile, "nickname" | "avatar" | "phone" | "phoneAuthorized">>) {
      if (!this.user) this.mockLogin();
      if (!this.user) return;
      this.user = {
        ...this.user,
        ...input,
        nickname: input.nickname?.trim() || this.user.nickname || defaultUser().nickname,
      };
      writeStoredUser(this.user);
    },
    authorizeMockPhone() {
      if (!this.user) this.mockLogin();
      if (!this.user) return;
      const nextPhone = this.user.phone === "138****5688" ? "136****2026" : "138****5688";
      this.updateProfile({ phone: nextPhone, phoneAuthorized: true });
    },
    clearMockPhone() {
      if (!this.user) return;
      this.updateProfile({ phone: "", phoneAuthorized: false });
    },
    logout() {
      uni.removeStorageSync("token");
      this.user = null;
    },
  },
});
