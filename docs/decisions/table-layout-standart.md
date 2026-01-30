# Table Layout Standard

Tables use a **Fixed Layout** (viewport-locked). The table card fills available space and scrolls internally via virtualization.

---

## Architecture

Two implementations, always used together:

| Component | Platform | Scroll | Base |
|-----------|----------|--------|------|
| `Table` (desktop) | `md:` and up | Virtualized rows in `<table>` | `@tanstack/react-table` + `@tanstack/react-virtual` |
| `TableMobile` | Below `md:` | Virtualized list with render props | `@tanstack/react-virtual` |

Both share `useInfinityScroll` for paginated loading.

---

## Directory Structure

```
src/features/[feature]/
├── table/
│   ├── index.tsx              # Desktop Table component
│   ├── types.ts               # TableProps, ActionItem
│   ├── use-table.ts           # useReactTable + useVirtualizer
│   ├── use-infinity-scroll.ts # Infinite scroll hook
│   └── cells/
│       ├── index.ts           # Re-exports
│       ├── person-cell.tsx    # Avatar + name + email
│       ├── date-cell.tsx      # Formatted date
│       ├── number-cell.tsx    # Numeric value
│       └── actions-cell.tsx   # Dropdown menu
├── table-mobile/
│   └── index.tsx              # Mobile virtualized list
└── [item]-mobile.tsx          # Mobile list item component
```

---

## Page Integration

Tables live inside a **Fixed Layout** page (see `PAGE_LAYOUT_STANDART.md`):

```tsx
function TablePage() {
  const isMobile = useIsMobile();
  const { isTrialing } = useSubscription();
  const height = getNormalizedPageHeight({ isMobile, isTrialing });

  if (isMobile) return <MobileView height={height} />;
  return <DesktopView height={height} />;
}
```

### Desktop

```tsx
function DesktopView({ height }: { height: string }) {
  return (
    <div className={`flex flex-col overflow-hidden`} style={{ height }}>
      {/* Fixed header */}
      <header className="flex-shrink-0 min-h-[52px] border-b flex items-center px-6
                         overflow-hidden">
        <h1>Page Title</h1>
      </header>

      {/* Scrollable content — table fills remaining space */}
      <div className="p-6 flex-1 min-h-0 flex flex-col gap-6 overflow-y-auto">
        <Table
          columns={columns}
          data={items}
          isLoading={isLoading}
          isFinished={!hasMore}
          onInfinityScroll={loadMore}
          cardClassName="flex-1"
          title={<CardTitle>Items</CardTitle>}
          action={<SearchInput />}
          emptyState={<EmptyState />}
        />
      </div>
    </div>
  );
}
```

### Mobile

```tsx
function MobileView({ height }: { height: string }) {
  return (
    <div className="flex flex-col bg-white overflow-hidden" style={{ height }}>
      <header className="flex-shrink-0 h-[52px] border-b flex items-center px-4">
        <h1>Page Title</h1>
      </header>

      <div className="flex-1 flex flex-col gap-6 p-4 overflow-hidden min-h-0">
        <TableMobile
          data={items}
          renderItem={(item, actions) => (
            <ItemMobile item={item} actions={actions} />
          )}
          getActions={getActions}
          getItemKey={(item) => item.id}
          isLoading={isLoading}
          isFinished={!hasMore}
          onInfinityScroll={loadMore}
          cardClassName="flex-1"
          title={<CardTitle>Items</CardTitle>}
          headerAction={<SearchInput />}
          emptyState={<EmptyState />}
        />
      </div>
    </div>
  );
}
```

---

## Column Definitions

### Width Configuration

Define explicit widths for consistent layout:

```tsx
const COLUMN_WIDTHS = {
  content:   'w-[25%]',
  type:      'w-[12%]',
  creator:   'w-[18%]',
  status:    'w-[18%]',
  submitted: 'w-[15%]',
  actions:   'w-[12%]',
};
```

### Standard Columns

```tsx
const columns: ColumnDef<MyItem>[] = useMemo(() => [
  {
    id: 'person',
    header: '',
    cell: PersonCell<MyItem>(),
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: DateCell<MyItem>('createdAt'),
  },
  {
    accessorKey: 'count',
    header: 'Count',
    cell: NumberCell<MyItem>('count'),
  },
  {
    id: 'actions',
    header: '',
    cell: createActionsCell<MyItem>(getActions),
  },
], [getActions]);
```

### Cell Types

| Cell | Purpose | Usage |
|------|---------|-------|
| `PersonCell<T>()` | Avatar + name + email | `cell: PersonCell<T>()` |
| `DateCell<T>(key, label?)` | Formatted date, optional label | `cell: DateCell<T>('createdAt', 'Date:')` |
| `NumberCell<T>(key, opts?)` | Numeric value with label | `cell: NumberCell<T>('count', { label: 'Total:' })` |
| `createActionsCell<T>(fn)` | Dropdown with actions | `cell: createActionsCell<T>(getActions)` |

---

## Actions

Always wrap in `useCallback`:

```tsx
const getActions = useCallback((item: MyItem): ActionItem[] => [
  {
    label: 'View',
    icon: <Eye className="h-4 w-4" />,
    onClick: () => router.push(`/items/${item.id}`),
  },
  {
    label: 'Delete',
    icon: <Trash2 className="h-4 w-4" />,
    onClick: () => deleteItem(item.id),
    variant: 'destructive',
  },
], [router, deleteItem]);
```

---

## Virtualization

| Parameter | Desktop | Mobile | Notes |
|-----------|---------|--------|-------|
| `estimateSize` | `72px` | `89px` | Must match actual row height for smooth scroll |
| `overscan` | `5` | `5` | Extra rows rendered above/below viewport |

Spacer rows maintain correct scroll height:

```tsx
<tr style={{ height: `${virtualItems[0]?.start ?? 0}px` }} />
{/* ...virtual rows... */}
<tr style={{ height: `${totalSize - (virtualItems.at(-1)?.end ?? 0)}px` }} />
```

---

## Infinite Scroll

`useInfinityScroll` triggers `onInfinityScroll` when user is within 150px (3 rows) of the bottom. It throttles calls to 1 per second.

Props required on `Table` / `TableMobile`:

```tsx
isLoading={isLoading}       // shows skeleton/spinner
isFinished={!hasMore}       // stops triggering scroll
onInfinityScroll={loadMore} // async fetch function
```

If content doesn't fill the viewport, the hook auto-triggers to fill the screen.

---

## Optional Features

### Sorting

```tsx
const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

const sorted = useMemo(() =>
  [...data].sort((a, b) => {
    const diff = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    return sortDirection === 'asc' ? diff : -diff;
  }),
[data, sortDirection]);

// Column header:
{
  id: 'submitted',
  header: () => (
    <Button onClick={() => setSortDirection(d => d === 'asc' ? 'desc' : 'asc')} variant="ghost">
      Submitted {sortDirection === 'asc' ? <ArrowUp /> : <ArrowDown />}
    </Button>
  ),
  cell: ({ row }) => <DatetimeCell dateString={row.original.updatedAt} />,
}
```

### Filters

```tsx
<TableFilters
  title={title} onTitleChange={setTitle}
  contentType={contentType} onContentTypeChange={setContentType}
  time={time} onTimeChange={setTime}
  onSearch={handleSearch}
/>
```

### Tabs

```tsx
<TableTabs activeTab={activeTab} onTabChange={setActiveTab} stats={stats} />
```

---

## Styling Reference

### Card container
```tsx
<Card className="py-0 flex flex-col gap-0 bg-[var(--arsenic-50)]
                 border-[var(--arsenic-200)] shadow-sm rounded-[14px]" />
```

### Row
```tsx
<TableRow className="border-b border-gray-100 transition-colors hover:bg-gray-50
                     last:border-b-0" />
```

### Cell
```tsx
<TableCell className="px-4 py-4 align-middle" />
// Last cell: add text-right
```

### Header
```tsx
<TableHead className="px-6 py-3 text-xs font-medium uppercase tracking-wider
                      text-[var(--arsenic-500)]" />
```

---

## Common Issues

| Issue | Cause | Fix |
|-------|-------|-----|
| Flickering on scroll | `estimateSize` doesn't match actual row height | Measure real row height, update value |
| Infinite scroll not firing | `isFinished` stuck `true` or scroll container has no constrained height | Check prop + ensure parent has `min-h-0` |
| Actions stale after data change | `getActions` recreated without deps | Wrap in `useCallback` with correct dependencies |
| Mobile scroll broken | Missing height constraint in flex chain | Add `min-h-0` + `overflow-hidden` to every flex parent |
| Table overflows horizontally | Wide columns on small screens | Wrap in `overflow-x-auto` container with `min-w-0` on parent |

---

## New Table Checklist

- [ ] Types defined (`types.ts`)
- [ ] Column definitions with reusable cells
- [ ] Actions with `useCallback`
- [ ] Desktop `Table` component
- [ ] Mobile `TableMobile` + item component
- [ ] `useIsMobile()` conditional rendering
- [ ] `cardClassName="flex-1"` on table for height fill
- [ ] Loading state (`isLoading`)
- [ ] Empty state (`emptyState`)
- [ ] Infinite scroll (`onInfinityScroll`, `isFinished`)
- [ ] Page uses Fixed Layout pattern (see `PAGE_LAYOUT_STANDART.md`)
- [ ] Explicit column widths defined
- [ ] Sorting (if needed)
- [ ] Filtering (if needed)
- [ ] Tabs (if needed)
