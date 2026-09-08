"use client";

/**
 * Horizontal stacked bar for revenue/expenditure breakdowns.
 * Usage: <StackedBar segments={[{label, value, color, width?}]} height? labelOnBar? />
 */

export interface StackedSegment {
  label: string;
  value: number; // numeric value (auto-width %)
  color: string; // tailwind bg class e.g. "bg-red-600"
  textColor?: string; // tailwind text class, default "text-white"
}

interface StackedBarProps {
  segments: StackedSegment[];
  height?: number; // px, default 32
  labelOnBar?: boolean; // show label inside bar? default true when > 10%
  className?: string;
}

export default function StackedBar({ segments, height = 32, labelOnBar = true, className = "" }: StackedBarProps) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  if (total === 0) return null;

  return (
    <div className={"w-full " + className}>
      <div
        className="flex overflow-hidden rounded border border-gray-700"
        style={{ height: height + "px" }}
      >
        {segments.map((seg, i) => {
          const pct = (seg.value / total) * 100;
          if (pct < 0.3) return null; // don't render tiny slivers
          return (
            <div
              key={i}
              className={seg.color + " flex items-center justify-center overflow-hidden transition-all text-[10px] font-semibold " + (seg.textColor || "text-white")}
              style={{ width: pct.toFixed(1) + "%", minWidth: "0" }}
            >
              {labelOnBar && pct > 8 && (
                <span className="truncate px-1 whitespace-nowrap">
                  {seg.label} ({pct.toFixed(0)}%)
                </span>
              )}
            </div>
          );
        })}
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5">
        {segments.map((seg, i) => {
          const pct = (seg.value / total) * 100;
          return (
            <span key={i} className="inline-flex items-center gap-1 text-[10px] text-gray-400">
              <span className={"inline-block w-2.5 h-2.5 rounded-sm " + seg.color} />
              {seg.label}: {seg.value.toFixed(1)}
              <span className="text-gray-500">({pct.toFixed(0)}%)</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}