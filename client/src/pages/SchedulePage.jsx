import { useEffect, useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { api } from '../api/client.js';
import { format } from 'date-fns';

export default function SchedulePage() {
  const [patients, setPatients] = useState([]);
  const [range, setRange] = useState('Day');
  const [error, setError] = useState('');
  useEffect(() => { api('/patients').then(setPatients).catch((err) => setError(err.message)); }, []);
  const byDoctor = useMemo(() => {
    const groups = new Map();
    for (const patient of patients.filter((item) => item.status !== 'Cancelled')) {
      const doctor = patient.doctor || 'Unassigned';
      groups.set(doctor, [...(groups.get(doctor) || []), patient]);
    }
    return groups;
  }, [patients]);
  return <section className="page show">
    {error && <div className="notice error-notice">{error}</div>}
    <div className="tabs schedule-tabs">{['Day', 'Week', 'Month'].map((tab) => <button key={tab} onClick={() => setRange(tab)} className={range === tab ? 'active' : ''}>{tab}</button>)}<span>{format(new Date(), 'EEEE, MMM d')} · {patients.length} visits scheduled</span></div>
    <div className="schedule-overview"><CalendarDays size={18} /><span><b>{range} overview</b> Patient appointments are grouped by assigned clinician.</span></div>
    <div className="schedule-grid">
      {[...byDoctor.entries()].map(([doctor, visits]) => <section className="doc-col" key={doctor}><b>{doctor}</b><br /><small>{visits.length} appointments</small>
        {visits.sort((a, b) => String(a.time).localeCompare(String(b.time))).map((visit) => <article className="slot" key={visit._id}><b>{visit.time || 'Time TBD'} · {visit.name}</b><span>{visit.type} · {visit.status}</span></article>)}
      </section>)}
      {!byDoctor.size && <div className="empty-card schedule-empty">No appointments scheduled yet.</div>}
    </div>
  </section>;
}
