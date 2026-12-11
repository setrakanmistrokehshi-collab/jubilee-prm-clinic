import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarCheck, CircleDollarSign, Stethoscope, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import StatCard from '../components/StatCard.jsx';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([api('/stats'), api('/patients'), api('/invoices')]).then(([summary, people, bills]) => {
      setStats(summary); setPatients(people); setInvoices(bills);
    }).catch((err) => setError(err.message));
  }, []);

  const count = (status) => patients.filter((patient) => patient.status === status).length;
  return <section className="page show dashboard-page">
    {error && <div className="notice error-notice">{error}</div>}
    <div className="stats">
      <StatCard label="Total Patients" value={stats?.totalPatients ?? '—'} note={`${stats?.todayPatients ?? 0} appointments today`} />
      <StatCard label="Collected Revenue" value={stats ? currency.format(stats.totalRevenue) : '—'} note="From paid invoices" color="green" />
      <StatCard label="Active Doctors" value={stats ? `${stats.activeDoctors} / ${stats.totalDoctors}` : '—'} note="Clinic roster" color="blue" />
      <StatCard label="Outstanding" value={stats ? currency.format(stats.unpaidTotal) : '—'} note={`${stats?.unpaidCount ?? 0} unpaid invoices`} color="red" />
    </div>
    <div className="admin-grid dashboard-grid">
      <div className="chart-box">
        <h3>📊 Patient Flow Today</h3><p>Appointments by current stage</p>
        <div className="chart-area"><ResponsiveContainer width="100%" height={220}><BarChart data={[['Expected', count('Expected')], ['Waiting', count('Waiting')], ['In Consult', count('In Consult')], ['Seen', count('Seen')]].map(([name, value]) => ({ name, value }))}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </div>
      <div className="chart-box">
        <h3>🔔 Clinic Overview</h3><p>Live workspace summary</p>
        <div className="overview-link"><Users size={20} /><span><b>Patient flow</b><small>{patients.length} patient records</small></span><Link to="/flow" aria-label="View patient flow"><ArrowUpRight size={17} /></Link></div>
        <div className="overview-link"><CircleDollarSign size={20} /><span><b>Billing</b><small>{stats?.unpaidCount ?? 0} invoices need attention</small></span><Link to="/billing" aria-label="View billing"><ArrowUpRight size={17} /></Link></div>
        <div className="overview-link"><CalendarCheck size={20} /><span><b>Schedule</b><small>{stats?.todayPatients ?? 0} appointments today</small></span><Link to="/schedule" aria-label="View schedule"><ArrowUpRight size={17} /></Link></div>
        <div className="overview-link"><Stethoscope size={20} /><span><b>Doctors on duty</b><small>{stats?.activeDoctors ?? 0} clinicians available</small></span></div>
      </div>
    </div>
    <div className="chart-box recent-records">
      <div className="section-heading"><div><h3>Recent Appointments</h3><p>Latest clinic activity</p></div><Link className="text-link" to="/flow">View patient flow →</Link></div>
      <div className="table-wrap"><table><thead><tr><th>Patient</th><th>Doctor</th><th>Visit</th><th>Time</th><th>Status</th></tr></thead><tbody>
        {patients.slice(0, 6).map((patient) => <tr key={patient._id}><td><b>{patient.name}</b></td><td>{patient.doctor || '—'}</td><td>{patient.type}</td><td>{patient.time || '—'}</td><td><span className="badge badge-blue">{patient.status}</span></td></tr>)}
        {!patients.length && <tr><td colSpan="5" className="empty-cell">No appointments yet. Create one in Patient Flow.</td></tr>}
      </tbody></table></div>
      {!!invoices.length && <p className="muted footnote">Showing {Math.min(patients.length, 6)} recent appointments · {invoices.length} invoices in billing</p>}
    </div>
  </section>;
}
