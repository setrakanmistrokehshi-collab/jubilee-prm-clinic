import { useEffect, useState } from 'react';
import { Plus, Stethoscope } from 'lucide-react';
import { api, json } from '../api/client.js';
import Modal from '../components/Modal.jsx';

const specialties = ['General Medicine', 'Pediatrics', 'Cardiology', 'Dermatology', 'Nursing', 'Lab'];

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', specialty: specialties[0], experience: '', hours: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  async function load() {
    try { setDoctors(await api('/doctors')); setError(''); } catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);
  async function create(event) {
    event.preventDefault();
    try { await api('/doctors', json('POST', form)); setForm({ name: '', specialty: specialties[0], experience: '', hours: '' }); setShowForm(false); await load(); }
    catch (err) { setError(err.message); }
  }
  async function toggle(doctor) {
    setBusy(doctor._id);
    try { await api(`/doctors/${doctor._id}`, json('PATCH', { available: !doctor.available })); await load(); }
    catch (err) { setError(err.message); }
    finally { setBusy(''); }
  }
  const active = doctors.filter((doctor) => doctor.available).length;
  return <section className="page show">
    {error && <div className="notice error-notice">{error}</div>}
    <div className="stats"><div className="card"><small>Total Doctors & Staff</small><h2>{doctors.length}</h2></div><div className="card"><small>On Duty Today</small><h2>{active}</h2></div><div className="card"><small>Specialties</small><h2>{new Set(doctors.map((doctor) => doctor.specialty)).size}</h2></div><div className="card"><small>Total Visits</small><h2>{doctors.reduce((sum, doctor) => sum + (doctor.visits || 0), 0)}</h2></div></div>
    <div className="section-heading doctor-heading"><div><h2 className="page-subtitle">Doctors & Staff</h2><p className="muted">Manage clinician availability and clinic schedule.</p></div><button className="primary" onClick={() => setShowForm(true)}><Plus size={16} /> Add doctor</button></div>
    <div className="doctor-list">{doctors.map((doctor, index) => <article className="doctor-card" key={doctor._id}><div className="avatar doctor-avatar" style={{ background: ['#2563eb', '#ec4899', '#059669', '#f59e0b', '#7c3aed'][index % 5] }}>{doctor.name.replace(/^Dr\.\s*/i, '').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div><div className="doc-info"><b>{doctor.name}</b><small>{doctor.specialty} · {doctor.experience || 'Experience not listed'} · {doctor.hours || 'Hours not listed'}</small><div className="doctor-badges"><span className="badge badge-blue">{doctor.specialty}</span><span className={`badge ${doctor.available ? 'badge-green' : 'badge-gray'}`}>{doctor.available ? 'Available' : 'Off duty'}</span><span className="badge badge-gray">{doctor.visits || 0} visits · {doctor.rating || 4.8} ★</span></div></div><button className={`toggle ${doctor.available ? '' : 'off'}`} disabled={busy === doctor._id} onClick={() => toggle(doctor)} aria-label={`Set ${doctor.name} ${doctor.available ? 'off duty' : 'available'}`} /></article>)}{!doctors.length && <div className="empty-card">No doctors have been added to the roster.</div>}</div>
    {showForm && <Modal title="+ Add Doctor / Staff" onClose={() => setShowForm(false)}><p className="modal-subtitle">Add a clinician to the clinic roster.</p><form onSubmit={create}><label className="field"><span>Full name *</span><input required maxLength="120" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><div className="row2"><label className="field"><span>Specialty</span><select value={form.specialty} onChange={(event) => setForm({ ...form, specialty: event.target.value })}>{specialties.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field"><span>Experience</span><input maxLength="50" value={form.experience} onChange={(event) => setForm({ ...form, experience: event.target.value })} placeholder="e.g. 5 years" /></label></div><label className="field"><span>Working hours</span><input maxLength="100" value={form.hours} onChange={(event) => setForm({ ...form, hours: event.target.value })} placeholder="Mon – Fri · 9 AM – 5 PM" /></label>{error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>Cancel</button><button className="btn-save"><Stethoscope size={15} /> Add clinician</button></div></form></Modal>}
  </section>;
}
