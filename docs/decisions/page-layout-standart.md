# Page Layout Standard

Two layout types are used across the application. Every page must follow one of them.

---

## 1. Fixed Layout (Viewport-Locked)

The page fills exactly `100vh`. Content that exceeds the available space scrolls **inside** a designated scroll container. The page itself never scrolls.

**Use when:** tables, data grids, admin panels, dashboards — anything where the UI frame must stay fixed and only the data area scrolls.

### Structure

```
┌──────────────────────────────┐  ← 100vh
│  Header (fixed height)       │  ← flex-shrink-0
├──────────────────────────────┤
│  Toolbar / Filters (fixed)   │  ← flex-shrink-0
├──────────────────────────────┤
│                              │
│  Scrollable Content Area     │  ← flex-1, min-h-0, overflow-y-auto
│  (table, list, cards)        │
│                              │
└──────────────────────────────┘
```

### React + Tailwind Implementation

```tsx
function FixedPage() {
  return (
    // 1. Root — lock to viewport minus global header
    <div className="flex h-[calc(100vh-56px)] flex-col overflow-hidden">

      {/* 2. Page header — never shrinks, never scrolls */}
      <header className="flex-shrink-0 h-[52px] border-b flex items-center px-6">
        <h1>Page Title</h1>
      </header>

      {/* 3. Scrollable area — takes remaining space */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6">
        <Table />
      </div>
    </div>
  );
}
```

### Why it works

| Class | Role |
|-------|------|
| `h-[calc(100vh-56px)]` | Locks outer container to viewport minus the app header (56px). |
| `overflow-hidden` | Prevents any scroll leak from the root container. |
| `flex-shrink-0` | Keeps header/toolbar at their declared height. |
| `flex-1` | Fills whatever space remains after fixed-height siblings. |
| `min-h-0` | **Critical.** Without it, a flex child's minimum height defaults to its content size and it will refuse to shrink, breaking overflow. |
| `overflow-y-auto` | Enables scrolling only when content overflows. |

### Height Calculation

Use `getNormalizedPageHeight` from `features/shared/utils.ts`:

```ts
const height = getNormalizedPageHeight({ isMobile, isTrialing });
// Desktop:            "calc(100vh - 56px)"
// Mobile + trialing:  "calc(100vh - 104px)"   (56 + 48)
```

For inner content with a toolbar, subtract the toolbar too:

```
calc(100vh - 56px - 52px) = calc(100vh - 108px)
```

---

## 2. Flexible Layout (Content-Driven)

The page height grows with its content. Scroll happens at a wrapper level (not the page body — `body` has `overflow-y-hidden`).

**Use when:** feeds, infinite scroll, forms, profile pages, landing sections — content length is unpredictable and the UI should stretch to fit.

### Structure

```
┌──────────────────────────────┐
│  Header (fixed height)       │  ← flex-shrink-0
├──────────────────────────────┤
│                              │
│  Content wrapper             │  ← flex-1, min-h-0, overflow-y-auto
│  ┌──────────────────────┐   │
│  │  Filters / Search    │   │
│  ├──────────────────────┤   │
│  │  Feed / Cards        │   │  ← natural height, grows with data
│  │  ...                 │   │
│  │  ...                 │   │
│  └──────────────────────┘   │
│                              │
└──────────────────────────────┘
```

### React + Tailwind Implementation

```tsx
function FlexiblePage() {
  return (
    // 1. Outer — still locked to viewport to prevent body scroll
    <div className="flex h-[calc(100vh-56px)] flex-col overflow-hidden">

      {/* 2. Scrollable wrapper — entire content area scrolls */}
      <div className="flex-1 min-h-0 overflow-y-auto">

        {/* 3. Filters — scrolls with content */}
        <div className="p-6 border-b">
          <SearchBar />
          <CategoryTabs />
        </div>

        {/* 4. Feed — height determined by content */}
        <div className="p-6">
          <ContentFeed />
        </div>
      </div>
    </div>
  );
}
```

### Key difference from Fixed

In Fixed layout, only the **data area** scrolls. Headers and toolbars stay pinned.
In Flexible layout, the **entire content area** scrolls as one unit — filters, cards, and feed all move together.

---

## Common Causes of Layout Bugs

### 1. Missing `min-h-0`

The most frequent issue. Flexbox children default to `min-height: auto` (content size). Without `min-h-0`, a child with overflowing content will push its parent taller instead of scrolling.

```tsx
// Broken — table pushes container beyond viewport
<div className="flex-1 overflow-y-auto">
  <Table />
</div>

// Fixed
<div className="flex-1 min-h-0 overflow-y-auto">
  <Table />
</div>
```

### 2. Missing `min-w-0`

Same problem on the horizontal axis. Wide tables or long text will overflow sideways.

```tsx
<div className="flex-1 min-w-0"> {/* prevents horizontal blowout */}
```

### 3. `overflow-y-auto` on wrong element

Scroll must be on the element that has a **constrained height**. Placing it on an unconstrained child does nothing.

```tsx
// Broken — inner div has no height constraint
<div className="flex-1 min-h-0">
  <div className="overflow-y-auto">  {/* no effect */}
    <Table />
  </div>
</div>

// Fixed — scroll on the constrained element
<div className="flex-1 min-h-0 overflow-y-auto">
  <Table />
</div>
```

### 4. Hardcoded `calc()` out of sync

When headers or banners change height, every `calc(100vh - Xpx)` breaks. Always use `getNormalizedPageHeight()` or CSS variables instead of hardcoded pixel values across components.

### 5. Nested flex containers without propagated constraints

Every flex parent in the chain must propagate height constraints down. One missing `flex-1 min-h-0` in the chain breaks the entire layout.

```tsx
// Every level must carry the constraint
<div className="h-[calc(100vh-56px)] flex flex-col">        {/* level 0 */}
  <div className="flex-1 min-h-0 flex flex-col">            {/* level 1 */}
    <div className="flex-1 min-h-0 overflow-y-auto">        {/* level 2 — scroll */}
      <Content />
    </div>
  </div>
</div>
```

---

## Bottlenecks

| Issue | Impact | Mitigation |
|-------|--------|------------|
| Deep flex nesting | Every intermediate wrapper must carry `flex-1 min-h-0`; one miss breaks layout | Keep nesting shallow (max 3 levels from page root to scroll container) |
| Multiple `calc()` values | Header/banner height changes ripple across many files | Centralize in `LAYOUT` constants and `getNormalizedPageHeight()` |
| Mobile trial banner | Adds 48px only on mobile + trialing, easy to forget | Always use `getNormalizedPageHeight()` which handles this |
| Body `overflow-y-hidden` | No fallback scroll — if a page forgets to set up its own scroll container, content is clipped | Every page must have exactly one scroll container |
| Horizontal overflow on tables | Tables with many columns blow out on mobile | Wrap tables in `overflow-x-auto` container with `min-w-0` on parent |

---

## Decision Checklist

**Before creating a page, answer:**

- [ ] Does the page have a fixed frame with a scrollable data area? → **Fixed Layout**
- [ ] Does content length vary and the whole page should scroll? → **Flexible Layout**

**Fixed Layout checklist:**

- [ ] Root has explicit height: `h-[calc(100vh-...)]`
- [ ] Root has `overflow-hidden`
- [ ] Fixed sections (header, toolbar) have `flex-shrink-0`
- [ ] Scroll container has `flex-1 min-h-0 overflow-y-auto`
- [ ] Height uses `getNormalizedPageHeight()` or `LAYOUT` constants
- [ ] Every flex parent between root and scroll container has `min-h-0`

**Flexible Layout checklist:**

- [ ] Outer wrapper has `h-[calc(100vh-56px)] overflow-hidden`
- [ ] Single scroll wrapper has `flex-1 min-h-0 overflow-y-auto`
- [ ] Content sections inside use natural height (no fixed `h-[]`)
- [ ] Every flex parent between root and scroll container has `min-h-0`
