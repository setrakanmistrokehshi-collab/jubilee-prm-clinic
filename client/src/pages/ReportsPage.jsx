import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { api } from '../api/client.js';
import StatCard from '../components/StatCard.jsx';

const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });

export default function ReportsPage() {
  const [stats, setStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([api('/stats'), api('/patients'), api('/invoices')]).then(([summary, people, bills]) => { setStats(summary); setPatients(people); setInvoices(bills); }).catch((err) => setError(err.message));
  }, []);
  async function exportCsv(report) {
    try {
      const csv = await api(`/exports?report=${report}`);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url; link.download = `jubilee-${report}-${new Date().toISOString().slice(0, 10)}.csv`; link.click();
      URL.revokeObjectURL(url);
    } catch (err) { setError(err.message); }
  }
  const stages = ['Expected', 'Waiting', 'In Consult', 'Seen', 'Cancelled'];
  return <section className="page show">
    {error && <div className="notice error-notice">{error}</div>}
    <div className="section-heading report-heading"><div><h2 className="page-subtitle">Reports & Analytics</h2><p className="muted">Clinic-wide data from your database.</p></div><div className="top-actions"><button className="pill" onClick={() => exportCsv('patients')}><Download size={15} /> Patients CSV</button><button className="primary" onClick={() => exportCsv('invoices')}><Download size={15} /> Invoices CSV</button></div></div>
    <div className="stats"><StatCard label="Revenue collected" value={stats ? currency.format(stats.totalRevenue) : '—'} note="Paid invoices" color="green" /><StatCard label="Appointments" value={patients.length} note="Patient records" /><StatCard label="New patients" value={stats?.totalPatients ?? '—'} note="All-time total" color="blue" /><StatCard label="Outstanding" value={stats ? currency.format(stats.unpaidTotal) : '—'} note={`${stats?.unpaidCount || 0} unpaid`} color="red" /></div>
    <div className="admin-grid report-grid"><div className="chart-box"><h3>📊 Visits by patient-flow stage</h3><p>Current appointment distribution</p>{stages.map((stage, index) => { const count = patients.filter((patient) => patient.status === stage).length; const percent = patients.length ? count / patients.length * 100 : 0; return <div className="bar-row" key={stage}><span>{stage.slice(0, 7)}</span><div className="bar-track"><div className="bar-fill" style={{ width: `${percent}%`, background: ['#2563eb', '#f59e0b', '#7c3aed', '#059669', '#9ca3af'][index] }}>{count || ''}</div></div><b>{count}</b></div>; })}</div>
      <div className="chart-box"><h3>💳 Payment summary</h3><p>Invoice status breakdown</p>{[['Paid', invoices.filter((item) => item.status === 'Paid').length], ['Unpaid', invoices.filter((item) => item.status === 'Unpaid').length], ['Pending', invoices.filter((item) => item.status === 'Pending').length]].map(([label, amount]) => <div className="report-summary" key={label}><span>{label}</span><b>{amount}</b></div>)}
        <div className="report-export-note"><Download size={17} /> Reports are exported as CSV for Excel or Sheets.</div>
      </div></div>
  </section>;
}
