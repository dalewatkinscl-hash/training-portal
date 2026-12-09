export default function StatStrip({ items }) {
  if (!items?.length) return null;
  return (
    <div className="cl-stat-strip">
      {items.map(([label, value]) => (
        <div key={label} className="cl-stat">
          <div className="cl-stat-label">{label}</div>
          <div className="cl-stat-value">{value ?? 0}</div>
        </div>
      ))}
    </div>
  );
}
