export default function StatCard({ label, value, tone = "", subtitle = "" }) {
  const toneClass = tone ? `stat-card-${tone}` : "";
  return (
    <div className={`stat-card ${toneClass}`}>
      <div className="stat-card-label">{label}</div>
      <div className="stat-card-value">{value ?? 0}</div>
      {subtitle && <div className="stat-card-sub">{subtitle}</div>}
    </div>
  );
}
