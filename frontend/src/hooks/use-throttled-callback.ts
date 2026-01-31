import { useCallback, useRef } from "react";

interface UseThrottledCallbackOptions {
  callbackFn: () => void | Promise<void>;
  throttleMs: number;
}

export function useThrottledCallback({ callbackFn, throttleMs }: UseThrottledCallbackOptions) {
  const lastCallTime = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const throttledFn = useCallback(() => {
    const now = Date.now();
    const timeSinceLastCall = now - lastCallTime.current;

    if (timeSinceLastCall >= throttleMs) {
      lastCallTime.current = now;
      callbackFn();
    } else {
      // Schedule call for later
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        lastCallTime.current = Date.now();
        callbackFn();
      }, throttleMs - timeSinceLastCall);
    }
  }, [callbackFn, throttleMs]);

  return { throttledFn };
}
