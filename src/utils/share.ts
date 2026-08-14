import { ossAsset } from "@/utils/ossAssets";
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";

export const SHARE_COVER_IMAGE = ossAsset("psd/home/banner-composite.png");
export const APP_SHARE_TITLE = "文保和优秀历史建筑";

export const registerPageShare = (options: { path: string; title?: () => string; query?: () => string }) => {
  onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
  onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
};
