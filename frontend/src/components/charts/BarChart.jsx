const DEFAULT_COLORS = [
  "#1d4ed8",
  "#0f766e",
  "#7c3aed",
  "#d97706",
  "#0284c7",
  "#16a34a",
  "#dc2626",
  "#475569",
];

export default function BarChart({
  data = [],
  labelFormatter = (l) => l,
  emptyMessage = "No data available.",
}) {
  if (!data || data.length === 0) {
    return <div className="empty-state">{emptyMessage}</div>;
  }

  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="bar-chart">
      {data.map((item, idx) => {
        const widthPct = Math.round((item.count / maxCount) * 100);
        const color = DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
        return (
          <div key={item.label} className="bar-row">
            <div className="bar-row-head">
              <span>{labelFormatter(item.label)}</span>
              <span>{item.count}</span>
            </div>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${widthPct}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
