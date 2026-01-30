# Infinite Scroll Standard

Two patterns exist in the codebase. Choose based on context.

---

## Pattern Selection

| Context | Pattern | Why |
|---------|---------|-----|
| **Feed / Grid** (cards, content) | IntersectionObserver sentinel | No scroll math, browser-optimized, works in any scrollable ancestor |
| **Virtualized Table** | Scroll event + throttle | Virtualizer already owns the scroll container; sentinel elements conflict with virtual rows |

---

## Pattern 1: IntersectionObserver Sentinel (Preferred)

A hidden `<div>` sits at the bottom of the list. When it enters the viewport, load more.

### Implementation

```tsx
import { useEffect, useRef } from 'react';
import { Spinner } from '@/components/ui/spinner';

type InfiniteListProps = {
  items: Item[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
};

function InfiniteList({ items, isLoading, isLoadingMore, hasMore, loadMore }: InfiniteListProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          loadMore();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.unobserve(sentinel);
  }, [hasMore, isLoadingMore, loadMore]);

  if (isLoading && items.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(222px,1fr))] gap-3 sm:gap-4 lg:gap-6">
        {items.map((item) => (
          <Card key={item.id} item={item} />
        ))}
      </div>

      {/* Sentinel — triggers next page load when visible */}
      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-8">
          {isLoadingMore && <Spinner />}
        </div>
      )}

      {!hasMore && items.length > 0 && (
        <div className="text-center py-8 text-gray-500">
          No more content to load
        </div>
      )}
    </>
  );
}
```

### Why IntersectionObserver

| Advantage | Detail |
|-----------|--------|
| No scroll math | No `scrollTop + clientHeight >= scrollHeight - threshold` calculations |
| Browser-optimized | Runs off main thread; no jank from high-frequency scroll events |
| No throttle needed | Fires only on visibility transitions, not every scroll pixel |
| Container-agnostic | Works regardless of which ancestor is the scroll container |
| Simple cleanup | Single `observe` / `unobserve` pair |

### Rules

1. **Sentinel must render only when `hasMore` is true.** If it stays in DOM after the last page, it re-triggers on layout shifts.
2. **Guard with `!isLoadingMore`.** Prevents concurrent fetches while a page is in-flight.
3. **`threshold: 0.1`** — fires when 10% of the sentinel is visible. Low enough to trigger early, high enough to avoid false positives.
4. **`loadMore` must be stable.** Wrap in `useCallback` or pass from a hook that returns a stable reference.

---

## Pattern 2: Scroll Event + Throttle (Tables Only)

Used inside virtualized tables where `@tanstack/react-virtual` owns the scroll container.

### Implementation

```tsx
import { useEffect } from 'react';
import { useThrottledCallback } from '@/hooks';

const THROTTLE_MS = 1000;
const ROW_HEIGHT = 50;
const ROWS_BEFORE_TRIGGER = 3;

function useInfinityScroll({
  onInfinityScroll,
  parentRef,
  isFinished,
}: {
  parentRef: React.RefObject<HTMLDivElement | HTMLTableElement>;
  onInfinityScroll?: () => Promise<void>;
  isFinished?: boolean;
}) {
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

    container.addEventListener('scroll', throttledFn);

    // Auto-fill: if content doesn't fill viewport, load more immediately
    const checkForNoScroll = async () => {
      if (container.scrollHeight <= container.clientHeight) {
        await onInfinityScroll();
        setTimeout(checkForNoScroll, THROTTLE_MS);
      }
    };
    checkForNoScroll();

    return () => container.removeEventListener('scroll', throttledFn);
  }, [onInfinityScroll, parentRef, throttledFn]);
}
```

### Why scroll events for tables

Virtualized tables render only visible rows. There is no real DOM element at the "bottom" to observe — the virtualizer uses spacer `<tr>` elements with dynamic height. A sentinel would need to live outside the virtual list and track the spacer, which is fragile. Scroll position math is simpler and already aligned with how the virtualizer works.

### Auto-fill behavior

When content is shorter than the container (e.g., first page has 5 rows in a tall viewport), the hook detects `scrollHeight <= clientHeight` and auto-triggers `onInfinityScroll` until the container is full or data is exhausted.

---

## Data Fetching Hook

Both patterns consume the same data shape. A typical hook:

```tsx
function useInfiniteItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Initial fetch
  useEffect(() => {
    fetchItems(1).then((res) => {
      setItems(res.data);
      setHasMore(res.hasMore);
      setIsLoading(false);
    });
  }, []);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    const nextPage = page + 1;
    const res = await fetchItems(nextPage);
    setItems((prev) => [...prev, ...res.data]);
    setPage(nextPage);
    setHasMore(res.hasMore);
    setIsLoadingMore(false);
  }, [page, hasMore, isLoadingMore]);

  return { items, isLoading, isLoadingMore, hasMore, loadMore };
}
```

**`loadMore` must be idempotent for the same page** — guard with `isLoadingMore` to prevent double-fetching.

---

## Props Contract

Both patterns expect this interface from the consumer:

```tsx
type InfiniteScrollProps = {
  isLoading: boolean;      // Initial load — show full skeleton
  isLoadingMore: boolean;  // Subsequent pages — show bottom spinner
  hasMore: boolean;        // false = stop observing / stop scroll checks
  loadMore: () => void;    // Stable callback, triggers next page
};
```

---

## Common Mistakes

| Mistake | Effect | Fix |
|---------|--------|-----|
| `loadMore` recreated every render | Observer fires → new `loadMore` → observer re-registers → fires again → loop | Wrap in `useCallback` with correct deps |
| Sentinel stays in DOM when `!hasMore` | Layout shifts re-trigger the observer | Conditionally render: `{hasMore && <div ref={sentinelRef} />}` |
| No `isLoadingMore` guard | Multiple concurrent fetches for the same page | Check `isLoadingMore` in both observer callback and `loadMore` |
| Scroll container has no constrained height | `scrollHeight === clientHeight` always, scroll events never fire | Parent must have explicit height (see `PAGE_LAYOUT_STANDART.md`) |
| Missing cleanup in `useEffect` | Observer leaks, fires on unmounted component | Return `() => observer.unobserve(sentinel)` |
| `threshold: 1.0` | Sentinel must be 100% visible — triggers too late on short viewports | Use `0.1` |

---

## When to Use Neither

For short, finite lists (< 50 items) that arrive in a single fetch — render all items directly. Infinite scroll adds complexity with no benefit when there is no "next page."
