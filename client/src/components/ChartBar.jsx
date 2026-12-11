export default function ChartBar({ label, value, max, color = '#2563eb' }) {
  const width = max ? Math.min(100, (value / max) * 100) : 0;
  return <div className="bar-row"><span>{label}</span><div className="bar-track"><div className="bar-fill" style={{ width: `${width}%`, background: color }}>{value}</div></div><b>{value}</b></div>;
}
