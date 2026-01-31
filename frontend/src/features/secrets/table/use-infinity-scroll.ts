import { useEffect } from "react";
import { useThrottledCallback } from "@/hooks/use-throttled-callback";

const THROTTLE_MS = 1000;
const ROW_HEIGHT = 72;
const ROWS_BEFORE_TRIGGER = 3;

interface UseInfinityScrollProps {
  parentRef: React.RefObject<HTMLDivElement | HTMLTableElement>;
  onInfinityScroll?: () => Promise<void>;
  isFinished?: boolean;
}

export function useInfinityScroll({
  parentRef,
  onInfinityScroll,
  isFinished,
}: UseInfinityScrollProps) {
  const { throttledFn } = useThrottledCallback({
    callbackFn: async () => {
      if (!onInfinityScroll || !parentRef.current || isFinished) return;

      const { scrollTop, scrollHeight, clientHeight } = parentRef.current;

      if (scrollTop + clientHeight >= scrollHeight - ROW_HEIGHT * ROWS_BEFORE_TRIGGER) {
        await onInfinityScroll();
      }
    },
    throttleMs: THROTTLE_MS,
  });

  useEffect(() => {
    const container = parentRef.current;
    if (!container || !onInfinityScroll) return;

    container.addEventListener("scroll", throttledFn);

    // Auto-fill: if content doesn't fill viewport, load more immediately
    const checkForNoScroll = async () => {
      if (container.scrollHeight <= container.clientHeight && !isFinished) {
        await onInfinityScroll();
        setTimeout(checkForNoScroll, THROTTLE_MS);
      }
    };
    checkForNoScroll();

    return () => container.removeEventListener("scroll", throttledFn);
  }, [onInfinityScroll, parentRef, throttledFn, isFinished]);
}
