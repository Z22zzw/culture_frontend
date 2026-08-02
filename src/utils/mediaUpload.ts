import { cultureApi } from "@/api/culture";

export type SelectedMedia = {
  path: string;
  name: string;
  size: number;
  type: "image" | "video";
  preview: string;
  file?: Blob;
};

export async function chooseCommunityMedia(count: number): Promise<SelectedMedia[]> {
  const result = await (uni.chooseMedia({ count, mediaType: ["image", "video"] }) as unknown as Promise<{ tempFiles: Array<Record<string, unknown>> }>);
  return result.tempFiles.map((item, index) => {
    const path = String(item.tempFilePath || "");
    const type = item.fileType === "video" ? "video" : "image";
    const extension = type === "video" ? "mp4" : "jpg";
    return {
      path,
      preview: path,
      name: String(item.name || `社区素材-${Date.now()}-${index}.${extension}`),
      size: Number(item.size || 0),
      type,
      file: item.file instanceof Blob ? item.file : undefined,
    };
  });
}

async function putFile(url: string, item: SelectedMedia) {
  if (item.file && typeof fetch === "function") {
    const response = await fetch(url, { method: "PUT", headers: { "Content-Type": item.file.type || `${item.type}/*` }, body: item.file });
    if (!response.ok) throw new Error(`上传失败（${response.status}）`);
    return;
  }

  const fs = (uni as unknown as { getFileSystemManager?: () => { readFile: (options: Record<string, unknown>) => void } }).getFileSystemManager?.();
  if (!fs) throw new Error("当前环境不支持上传此文件");
  const data = await new Promise<ArrayBuffer>((resolve, reject) => fs.readFile({ filePath: item.path, success: (res: { data: ArrayBuffer }) => resolve(res.data), fail: reject }));
  await uni.request({ url, method: "PUT", data, header: { "Content-Type": `${item.type}/*` } });
}

export async function uploadCommunityMedia(items: SelectedMedia[], scene: "post" | "reply") {
  return Promise.all(items.map(async (item) => {
    const maxSize = item.type === "video" ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    if (item.size > maxSize) throw new Error(item.type === "video" ? "视频不能超过 100MB" : "图片不能超过 10MB");
    const signature = await cultureApi.getUploadSignature(scene, item.type, item.name);
    await putFile(signature.presignedUrl, item);
    const objectURL = new URL(signature.presignedUrl);
    objectURL.search = "";
    const url = objectURL.toString();
    await cultureApi.finishUpload(scene, item.type, url);
    return url;
  }));
}
