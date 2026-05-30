const FONT_FAMILY = "FengYaSong";
const REMOTE_FONT_URL = import.meta.env.VITE_FENGYASONG_FONT_URL || "";
const LOCAL_FONT_SOURCE = 'url("/static/fonts/maoken-fengyasong.ttf")';

let loading: Promise<boolean> | null = null;

const fontSource = () => {
  const url = REMOTE_FONT_URL.trim();

  // 微信小程序真机只可靠支持 HTTPS 网络字体，本地 /static 字体保留给 H5/开发预览兜底。
  // #ifdef MP-WEIXIN
  if (!/^https:\/\//i.test(url)) return "";
  return `url("${url}")`;
  // #endif

  // #ifndef MP-WEIXIN
  return url ? `url("${url}")` : LOCAL_FONT_SOURCE;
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
