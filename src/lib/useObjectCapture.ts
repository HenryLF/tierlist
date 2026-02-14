import domtoimage, { type Options } from "dom-to-image";
import { useCallback, useRef } from "react";
export default function useObjectCapture(
  cb: (pngData: string) => void,
  options?: Options,
) {
  const nodeToCapture = useRef<HTMLDivElement>(null);

  const takeCapture = useCallback(async () => {
    if (!nodeToCapture.current) return;
    const { scrollHeight: height, scrollWidth: width } = nodeToCapture.current;
    const png = await domtoimage.toPng(nodeToCapture.current, {
      height,
      width,
      ...options,
    });
    cb(png);
  }, [nodeToCapture.current]);

  return { nodeToCapture, takeCapture };
}
