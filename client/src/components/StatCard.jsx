export default function StatCard({ label, value, note, color = '' }) {
  return <article className="card stat-card">
    <small>{label}</small>
    <h2 className={color}>{value}</h2>
    {note && <p>{note}</p>}
  </article>;
}
