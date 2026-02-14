import { useCallback, useEffect } from "react";

export default function useFileInput(
  cb: (files: FileList | null | undefined) => void,
  accept: string = "*",
) {
  const input = document.createElement("input");
  input.type = "file";
  input.hidden = true;
  input.accept = accept;

  input.onchange = useCallback(() => {
    cb(input.files);
  }, [input, cb]);

  useEffect(() => {
    document.body.appendChild(input);
    return () => {
      document.body.removeChild(input);
    };
  }, []);

  return function () {
    input.click();
  };
}
