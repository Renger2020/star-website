export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
      <span className="sr-only" role="status">
        正在加载内容
      </span>
      <div className="animate-pulse py-12">
        <div className="mx-auto h-4 w-32 rounded-full bg-surface-2" />
        <div className="mx-auto mt-6 h-8 w-3/4 rounded-xl bg-surface-2" />
        <div className="mx-auto mt-3 h-4 w-1/2 rounded-lg bg-surface-2" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-card border border-line bg-surface/60 p-5"
          >
            <div className="h-4 w-1/3 rounded bg-surface-2" />
            <div className="mt-3 h-3.5 w-full rounded bg-surface-2" />
            <div className="mt-2 h-3.5 w-2/3 rounded bg-surface-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
