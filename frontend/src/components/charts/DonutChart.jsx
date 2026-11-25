const SLICE_COLORS = [
  "#d97706",
  "#0d9488",
  "#7c3aed",
  "#0284c7",
  "#16a34a",
  "#dc2626",
  "#475569",
];

export default function DonutChart({
  data = [],
  labelFormatter = (l) => l,
  emptyMessage = "No data available.",
}) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  if (total === 0) {
    return <div className="empty-state">{emptyMessage}</div>;
  }

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 140 140" className="donut-svg" aria-label="Distribution chart">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="18"
        />
        {data.map((item, idx) => {
          const fraction = item.count / total;
          const dash = fraction * circumference;
          const dashOffset = -accumulatedOffset;
          accumulatedOffset += dash;
          const color = SLICE_COLORS[idx % SLICE_COLORS.length];

          return (
            <circle
              key={item.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="18"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 70 70)"
            />
          );
        })}
        <text
          x="70"
          y="67"
          textAnchor="middle"
          fontSize="20"
          fontWeight="800"
          fill="#0f172a"
        >
          {total}
        </text>
        <text
          x="70"
          y="85"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="#64748b"
        >
          TOTAL
        </text>
      </svg>

      <ul className="donut-legend">
        {data.map((item, idx) => {
          const pct = Math.round((item.count / total) * 100);
          const color = SLICE_COLORS[idx % SLICE_COLORS.length];
          return (
            <li key={item.label}>
              <span className="donut-legend-left">
                <span
                  className="donut-swatch"
                  style={{ backgroundColor: color }}
                />
                <span>{labelFormatter(item.label)}</span>
              </span>
              <strong>
                {item.count} ({pct}%)
              </strong>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
