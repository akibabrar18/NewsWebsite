export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--tt-bg)]">
      {/* Subtle top loading bar for instant click feedback */}
      <div className="fixed inset-x-0 top-0 z-50 h-1 overflow-hidden bg-[var(--tt-surface-muted)]">
        <div className="h-full w-1/2 animate-pulse bg-[#D62027]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="aspect-[16/9] w-full animate-pulse rounded-sm bg-[var(--tt-surface-muted)]" />
            <div className="h-8 w-3/4 animate-pulse rounded bg-[var(--tt-surface-muted)]" />
            <div className="h-4 w-full animate-pulse rounded bg-[var(--tt-surface-muted)]" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--tt-surface-muted)]" />
          </div>
          <div className="space-y-3 lg:col-span-4">
            <div className="h-12 w-full animate-pulse rounded bg-[var(--tt-surface-muted)]" />
            <div className="h-20 w-full animate-pulse rounded bg-[var(--tt-surface-muted)]" />
            <div className="h-20 w-full animate-pulse rounded bg-[var(--tt-surface-muted)]" />
            <div className="h-20 w-full animate-pulse rounded bg-[var(--tt-surface-muted)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
