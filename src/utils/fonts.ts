const FONT_FAMILY = "FengYaSong";
const REMOTE_FONT_URL = import.meta.env.VITE_FENGYASONG_FONT_URL || "";
const OSS_FONT_SOURCE = 'url("https://wenbaojianzhu.oss-cn-hangzhou.aliyuncs.com/admin/2026/08/miniapp/static/fonts/maoken-fengyasong.ttf")';

let loading: Promise<boolean> | null = null;

const fontSource = () => {
  const url = REMOTE_FONT_URL.trim();

  // 微信小程序与 H5 均从 OSS 加载展示字体，避免字体进入主包。
  // #ifdef MP-WEIXIN
  if (!/^https:\/\//i.test(url)) return "";
  return `url("${url}")`;
  // #endif

  // #ifndef MP-WEIXIN
  return url ? `url("${url}")` : OSS_FONT_SOURCE;
  // #endif
};

export const loadDisplayFont = () => {
  if (loading) return loading;

  loading = new Promise((resolve) => {
    const source = fontSource();
    if (!source || typeof uni.loadFontFace !== "function") {
      resolve(false);
      return;
    }

    uni.loadFontFace({
      family: FONT_FAMILY,
      source,
      global: true,
      success: () => resolve(true),
      fail: () => resolve(false),
    } as UniApp.LoadFontFaceOptions);
  });

  return loading;
};
