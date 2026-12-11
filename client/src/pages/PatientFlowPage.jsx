import { useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw, Search, X } from 'lucide-react';
import { api, json } from '../api/client.js';
import PatientCard from '../components/PatientCard.jsx';
import Modal from '../components/Modal.jsx';

const columns = ['Expected', 'Waiting', 'In Consult', 'Seen'];
const initialForm = { name: '', phone: '', doctor: '', time: '', type: 'Check-up', bill: '25000' };
const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });

export default function PatientFlowPage() {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [filter, setFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    try { const [people, staff] = await Promise.all([api('/patients'), api('/doctors')]); setPatients(people); setDoctors(staff); setError(''); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);
  const visible = useMemo(() => patients.filter((p) => `${p.name} ${p.phone} ${p.doctor}`.toLowerCase().includes(filter.toLowerCase())), [patients, filter]);
  const setField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function createPatient(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await api('/patients', json('POST', { ...form, bill: Number(form.bill) }));
      setForm(initialForm); setShowForm(false); await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function movePatient(patient, status) {
    try { await api(`/patients/${patient._id}/move`, json('POST', { status })); await load(); }
    catch (err) { setError(err.message); }
  }
  async function saveNotes(event) {
    event.preventDefault();
    try { await api(`/patients/${selected._id}`, json('PATCH', { notes: selected.notes || '' })); setSelected(null); await load(); }
    catch (err) { setError(err.message); }
  }

  return <section className="page show">
    <div className="flow-toolbar">
      <div><h2 className="page-subtitle">Patient journey</h2><p className="muted">Move each visit through the clinic as care progresses.</p></div>
      <div className="top-actions"><label className="flow-search"><Search size={16} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Filter patients…" /></label><button className="pill" onClick={load}><RefreshCw size={15} /> Refresh</button><button className="primary" onClick={() => setShowForm(true)}><Plus size={16} /> New Appointment</button></div>
    </div>
    {error && <div className="notice error-notice">{error}</div>}
    <div className="stats compact-stats">
      <div className="card"><small>Appointments Today</small><h2>{patients.length}</h2></div>
      <div className="card"><small>Seen So Far</small><h2>{patients.filter((p) => p.status === 'Seen').length}</h2></div>
      <div className="card"><small>Waiting</small><h2>{patients.filter((p) => p.status === 'Waiting').length}</h2></div>
      <div className="card"><small>Outstanding Visit Fees</small><h2>{currency.format(patients.filter((p) => p.status !== 'Cancelled').reduce((total, p) => total + Number(p.bill || 0), 0))}</h2></div>
    </div>
    <div className="flow patient-flow-grid">{columns.map((status) => {
      const entries = visible.filter((patient) => patient.status === status);
      return <div className="column" key={status}><h3>{status}<span>{entries.length}</span></h3>{entries.map((patient) => <PatientCard key={patient._id} patient={patient} onOpen={setSelected} onMove={movePatient} />)}{!entries.length && <p className="empty-card">No patients in this stage</p>}</div>;
    })}</div>
    {showForm && <Modal title="+ New Appointment" onClose={() => setShowForm(false)}><p className="modal-subtitle">Adds a patient and creates an unpaid invoice.</p><form onSubmit={createPatient}>
      <div className="row2"><label className="field"><span>Patient name *</span><input name="name" required maxLength="120" value={form.name} onChange={setField} /></label><label className="field"><span>Phone / WhatsApp *</span><input name="phone" required maxLength="24" value={form.phone} onChange={setField} placeholder="2348012345678" /></label></div>
      <div className="row2"><label className="field"><span>Doctor</span><select name="doctor" value={form.doctor} onChange={setField}><option value="">Unassigned</option>{doctors.map((doctor) => <option key={doctor._id} value={doctor.name}>{doctor.name}</option>)}</select></label><label className="field"><span>Time</span><input name="time" value={form.time} onChange={setField} placeholder="09:30 AM" /></label></div>
      <div className="row2"><label className="field"><span>Visit type</span><select name="type" value={form.type} onChange={setField}>{['Check-up', 'Follow-up', 'Consult', 'Urgent', 'Well-child'].map((type) => <option key={type}>{type}</option>)}</select></label><label className="field"><span>Bill amount (₦)</span><input type="number" min="0" name="bill" value={form.bill} onChange={setField} /></label></div>
      {error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>Cancel</button><button className="btn-save" disabled={busy}>{busy ? 'Saving…' : 'Save appointment →'}</button></div>
    </form></Modal>}
    {selected && <Modal title={selected.name} onClose={() => setSelected(null)}><p className="modal-subtitle">{selected.time} · {selected.doctor || 'No doctor assigned'} · {selected.type}</p><div className="vitals"><div className="vital"><b>{selected.vitals?.bp || '—'}</b><small>Blood pressure</small></div><div className="vital"><b>{selected.vitals?.temp || '—'}</b><small>Temperature</small></div><div className="vital"><b>{selected.vitals?.heartRate || '—'}</b><small>Heart rate</small></div></div><p className="patient-contact">{selected.phone}{selected.email ? ` · ${selected.email}` : ''}</p><form onSubmit={saveNotes}><label className="field"><span>Clinical notes</span><textarea rows="4" maxLength="4000" value={selected.notes || ''} onChange={(event) => setSelected({ ...selected, notes: event.target.value })} /></label><div className="modal-actions"><button type="button" className="btn-cancel" onClick={() => setSelected(null)}><X size={15} /> Close</button><button className="btn-save">Save notes</button></div></form></Modal>}
  </section>;
}
