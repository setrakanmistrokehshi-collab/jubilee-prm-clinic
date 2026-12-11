import { useEffect, useState } from 'react';
import { Check, CreditCard } from 'lucide-react';
import { api, json } from '../api/client.js';
import StatCard from '../components/StatCard.jsx';

const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });

export default function BillingPage() {
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  async function load() {
    try { setInvoices(await api('/invoices')); setError(''); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, []);
  const outstanding = invoices.filter((invoice) => invoice.status !== 'Paid').reduce((total, invoice) => total + invoice.amount, 0);
  const paid = invoices.filter((invoice) => invoice.status === 'Paid').reduce((total, invoice) => total + invoice.amount, 0);
  async function collect(invoice) {
    const method = window.prompt('Payment method: Card, Bank Transfer, Cash, USSD, WhatsApp Pay Link', 'Card');
    const methods = ['Card', 'Bank Transfer', 'Cash', 'USSD', 'WhatsApp Pay Link'];
    if (!methods.includes(method)) return;
    setBusy(invoice._id);
    try { await api(`/invoices/${invoice._id}/pay`, json('POST', { method })); await load(); }
    catch (err) { setError(err.message); }
    finally { setBusy(''); }
  }
  return <section className="page show">
    {error && <div className="notice error-notice">{error}</div>}
    <div className="stats"><StatCard label="Collected" value={currency.format(paid)} note="Paid invoices" color="green" /><StatCard label="Outstanding" value={currency.format(outstanding)} note={`${invoices.filter((invoice) => invoice.status !== 'Paid').length} invoices`} color="red" /><StatCard label="Invoice Count" value={invoices.length} note="All records" /><StatCard label="Collection Rate" value={invoices.length ? `${Math.round(invoices.filter((invoice) => invoice.status === 'Paid').length / invoices.length * 100)}%` : '—'} note="Paid invoices" /></div>
    <div className="table-wrap billing-table"><table><thead><tr><th>Invoice</th><th>Patient</th><th>Service</th><th>Amount</th><th>Method</th><th>Status</th><th>Action</th></tr></thead><tbody>
      {invoices.map((invoice) => <tr key={invoice._id}><td><b>{invoice.invoiceNo || invoice._id.slice(-8)}</b><br /><small className="muted">{new Date(invoice.createdAt).toLocaleDateString()}</small></td><td><b>{invoice.patientName}</b></td><td>{invoice.service}</td><td><b>{currency.format(invoice.amount)}</b></td><td>{invoice.method || '—'}</td><td><span className={`badge ${invoice.status === 'Paid' ? 'badge-green' : 'badge-yellow'}`}>{invoice.status}</span></td><td>{invoice.status !== 'Paid' && <button className="pay-btn" onClick={() => collect(invoice)} disabled={busy === invoice._id}>{busy === invoice._id ? 'Saving…' : <><CreditCard size={14} /> Collect</>}</button>}{invoice.status === 'Paid' && <span className="paid-label"><Check size={14} /> Complete</span>}</td></tr>)}
      {!invoices.length && <tr><td className="empty-cell" colSpan="7">No invoices yet. New appointments create an invoice automatically.</td></tr>}
    </tbody></table></div>
  </section>;
}
