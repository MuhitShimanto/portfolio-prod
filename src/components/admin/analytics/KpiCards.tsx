import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Eye,
  Globe,
  Users,
} from "lucide-react";
import type { AnalyticsKpis } from "@/lib/visitor-analytics";

export function KpiCards({ kpis }: { kpis: AnalyticsKpis }) {
  const cards = [
    {
      label: "Total Page Views",
      value: kpis.totalViews.toLocaleString(),
      delta: kpis.viewsDeltaPct,
      icon: Eye,
      accent: false,
    },
    {
      label: "Unique Visitors",
      value: kpis.uniqueVisitors.toLocaleString(),
      delta: kpis.visitorsDeltaPct,
      icon: Users,
      accent: true,
    },
    {
      label: "Unique IP Addresses",
      value: kpis.uniqueIps.toLocaleString(),
      delta: kpis.ipsDeltaPct,
      icon: Globe,
      accent: false,
    },
    {
      label: "Avg Views / Visitor",
      value: kpis.avgViewsPerVisitor.toFixed(2),
      delta: kpis.avgDeltaPct,
      icon: Activity,
      accent: false,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-semibold tracking-wider text-[#5A5750] uppercase">
                {card.label}
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#0B0B0B]/8 bg-[#FFFFFF] text-[#455CE9]">
                <Icon className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-2">
              <p
                className={`font-hero text-3xl font-bold ${
                  card.accent ? "text-[#455CE9]" : "text-[#0B0B0B]"
                }`}
              >
                {card.value}
              </p>

              {card.delta !== null && (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    card.delta >= 0
                      ? "bg-emerald-500/12 text-emerald-700"
                      : "bg-red-500/12 text-red-700"
                  }`}
                >
                  {card.delta >= 0 ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" />
                  )}
                  {Math.abs(card.delta)}%
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
