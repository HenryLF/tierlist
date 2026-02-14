import {
  createContext,
  use,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";

interface CachedObjectURLContextType {
  getURL(file: File | undefined | null): string | undefined;
  revokeURL(file: File | undefined | null): void;
  revokeAll(): void;
}

const noProviderError = () =>
  console.error(
    "No context provider, nest your app inside CachedObjectURLContext",
  );

const cachedObjectURLContext = createContext<CachedObjectURLContextType>({
  getURL() {
    noProviderError();
    return "";
  },
  revokeURL: noProviderError,
  revokeAll: noProviderError,
});

export default function useCachedObjectURL() {
  return use(cachedObjectURLContext);
}

function getFileSignature({ name, type, lastModified }: File) {
  return `${name} - ${type} - ${lastModified}`;
}

/* 
  context that cache the object URL for the session duration, you'll need
  to manually revoke URL.
*/
export function CacheObjectURLContext({ children }: PropsWithChildren) {
  const map = new Map<string, string>();

  const getURL = (file: File | undefined | null) => {
    if (!file) return;
    const signature = getFileSignature(file);
    const cachedURL = map.get(signature);
    if (cachedURL) return cachedURL;
    const objectURL = URL.createObjectURL(file);
    map.set(signature, objectURL);
    return objectURL;
  };

  const revokeURL = (file: File | undefined | null) => {
    if (!file) return;
    const signature = getFileSignature(file);
    map.delete(signature);
  };

  const revokeAll = () => {
    for (const [_, url] of map.entries()) URL.revokeObjectURL(url);
  };
  return (
    <cachedObjectURLContext.Provider value={{ getURL, revokeURL, revokeAll }}>
      {children}
    </cachedObjectURLContext.Provider>
  );
}

/* 
  stand alone hook that create a stable object URL for the provided file
  URL will be revoked on unmounts.
*/
export function useObjectURL(file: File | null | undefined): string | null {
  const [fileURL, setFileURL] = useState<string | null>(null);

  const fileSignature = [file?.name, file?.lastModified, file?.size].join("-");

  useEffect(() => {
    if (!file) {
      setFileURL(null);
      return;
    }
    const oldURL = fileURL;
    setFileURL(URL.createObjectURL(file));
    if (oldURL) URL.revokeObjectURL(oldURL);
    return () => {
      fileURL && URL.revokeObjectURL(fileURL);
    };
  }, [fileSignature]);

  return fileURL;
}
