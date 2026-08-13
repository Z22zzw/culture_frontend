// 小程序主包不携带图片、音频及展示字体；后端仅为受控静态前缀签名，随后直连私有 OSS。
const OSS_STATIC_BASE = "https://www.hanjiakeji.cn/api/v1/static-assets/admin/2026/08/miniapp/static";

export const ossAsset = (path: string) => `${OSS_STATIC_BASE}/${path.replace(/^\/+/, "")}`;
