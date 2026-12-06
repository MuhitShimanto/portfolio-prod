import type { TimeSeriesBucket } from "@/lib/visitor-analytics";

export function ViewsChart({ buckets }: { buckets: TimeSeriesBucket[] }) {
  const maxViews = Math.max(1, ...buckets.map((b) => b.views));
  const totalViews = buckets.reduce((sum, b) => sum + b.views, 0);
  const step = buckets.length > 14 ? Math.ceil(buckets.length / 8) : 1;

  return (
    <div className="rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
            Traffic Over Time (GMT+6)
          </h2>
          <p className="mt-1 font-mono text-[11px] text-[#6E6B64]">
            Page views and unique visitors per bucket
          </p>
        </div>

        <div className="flex items-center gap-4 font-mono text-[11px] text-[#5A5750]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#455CE9]" />
            Page Views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#0B0B0B]" />
            Unique Visitors
          </span>
        </div>
      </div>

      {buckets.length === 0 || totalViews === 0 ? (
        <div className="mt-5 flex h-44 items-center justify-center rounded-2xl border border-[#0B0B0B]/8 bg-[#FFFFFF] font-mono text-xs text-[#6E6B64]">
          No traffic recorded in this window.
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-[#0B0B0B]/8 bg-[#FFFFFF] p-4 sm:p-5">
          <div className="flex h-44 items-end gap-1 sm:gap-1.5">
            {buckets.map((bucket) => {
              const viewsHeight =
                bucket.views > 0
                  ? Math.max(6, Math.round((bucket.views / maxViews) * 100))
                  : 0;
              const visitorsHeight =
                bucket.uniqueVisitors > 0
                  ? Math.max(
                      4,
                      Math.round((bucket.uniqueVisitors / maxViews) * 100)
                    )
                  : 0;

              return (
                <div
                  key={bucket.key}
                  title={`${bucket.label}: ${bucket.views} views, ${bucket.uniqueVisitors} unique visitors`}
                  className="group flex h-full min-w-0 flex-1 items-end justify-center gap-0.5"
                >
                  <div
                    style={{ height: `${viewsHeight}%` }}
                    className="w-full max-w-3 rounded-t-sm bg-[#455CE9]/85 transition-opacity group-hover:bg-[#455CE9]"
                  />
                  <div
                    style={{ height: `${visitorsHeight}%` }}
                    className="w-full max-w-2 rounded-t-sm bg-[#0B0B0B]/75 transition-opacity group-hover:bg-[#0B0B0B]"
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-1 border-t border-[#0B0B0B]/8 pt-2">
            {buckets.map((bucket, idx) => {
              const showLabel =
                idx === 0 ||
                idx === buckets.length - 1 ||
                idx % step === 0;
              return (
                <span
                  key={bucket.key}
                  className="min-w-0 flex-1 truncate text-center font-mono text-[10px] text-[#6E6B64]"
                >
                  {showLabel ? bucket.label : ""}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
