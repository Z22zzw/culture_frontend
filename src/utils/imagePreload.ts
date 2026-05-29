export const preloadImage = (src?: string) =>
  new Promise<void>((resolve) => {
    if (!src) {
      resolve();
      return;
    }

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = setTimeout(done, 3000);
    const finish = () => {
      clearTimeout(timer);
      done();
    };
    const ImageCtor = (globalThis as unknown as {
      Image?: new () => { onload: (() => void) | null; onerror: (() => void) | null; src: string };
    }).Image;

    if (ImageCtor) {
      const image = new ImageCtor();
      image.onload = finish;
      image.onerror = finish;
      image.src = src;
      return;
    }

    uni.getImageInfo({
      src,
      success: finish,
      fail: finish,
    });
  });

export const preloadImages = async (sources: Array<string | undefined>) => {
  await Promise.all([...new Set(sources.filter(Boolean) as string[])].map(preloadImage));
};
