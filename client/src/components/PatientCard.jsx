import { ArrowRight, Clock3 } from 'lucide-react';

const nextStatus = {
  Expected: 'Waiting',
  Waiting: 'In Consult',
  'In Consult': 'Seen'
};

export default function PatientCard({ patient, onOpen, onMove }) {
  const status = nextStatus[patient.status];
  return <article className="patient patient-card" onClick={() => onOpen(patient)} tabIndex={0} onKeyDown={(event) => event.key === 'Enter' && onOpen(patient)}>
    <b>{patient.name}</b>
    <small>{patient.doctor || 'Doctor not assigned'} · {patient.type || 'Check-up'}</small>
    <div className="row"><span className="badge badge-blue"><Clock3 size={12} /> {patient.time || 'Time TBD'}</span><span className={`badge ${patient.status === 'Seen' ? 'badge-green' : patient.status === 'In Consult' ? 'badge-purple' : 'badge-yellow'}`}>{patient.status}</span></div>
    {status && <button className="btn-light move-button" onClick={(event) => { event.stopPropagation(); onMove(patient, status); }}>{status} <ArrowRight size={14} /></button>}
  </article>;
}
