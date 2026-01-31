import { useCallback } from "react";
import { toast } from "sonner";

export function useCopy() {
  const copy = useCallback((valuePromise: Promise<string>) => {
    const blobPromise = valuePromise.then((value) => new Blob([value], { type: "text/plain" }));

    navigator.clipboard
      .write([new ClipboardItem({ "text/plain": blobPromise })])
      .then(() => toast.success("Copied to clipboard!", { duration: 2000 }))
      .catch(() => toast.error("Failed to copy to clipboard"));
  }, []);

  return copy;
}
