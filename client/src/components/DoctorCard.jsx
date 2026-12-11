export default function DoctorCard({ doctor, onToggle }) {
  return <article className="doctor-card"><div className="avatar">{doctor.name.slice(0, 2)}</div><div className="doc-info"><b>{doctor.name}</b><small>{doctor.specialty} · {doctor.hours}</small></div><button className={`toggle ${doctor.available ? '' : 'off'}`} onClick={() => onToggle(doctor)} aria-label={`Toggle ${doctor.name}`} /></article>;
}
