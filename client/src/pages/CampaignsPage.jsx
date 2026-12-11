import { useEffect, useState } from 'react';
import { Megaphone, Send } from 'lucide-react';
import { api, json } from '../api/client.js';

const templates = [
  { name: 'Well-child check-ups', templateName: 'well_child_reminder', description: 'Remind families to book a well-child visit.' },
  { name: 'Annual check recall', templateName: 'annual_recall', description: 'Invite patients to schedule an annual check.' },
  { name: 'Flu shot drive', templateName: 'flu_shot_drive', description: 'Share clinic flu-shot availability.' }
];

export default function CampaignsPage() {
  const [patients, setPatients] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [error, setError] = useState('');
  const [sending, setSending] = useState('');
  useEffect(() => {
    Promise.all([api('/patients'), api('/campaigns')]).then(([people, history]) => { setPatients(people); setCampaigns(history); }).catch((err) => setError(err.message));
  }, []);
  async function send(template) {
    const recipients = patients.filter((patient) => patient.phone && patient.status !== 'Cancelled').map((patient) => ({ phone: patient.phone, name: patient.name })).slice(0, 500);
    if (!recipients.length) return setError('Add patients with phone numbers before sending a campaign.');
    if (!window.confirm(`Send "${template.name}" to ${recipients.length} patient(s)?`)) return;
    setSending(template.templateName); setError('');
    try {
      await api('/broadcast', json('POST', { templateName: template.templateName, campaignName: template.name, recipients }));
      setCampaigns(await api('/campaigns'));
    } catch (err) { setError(err.message); }
    finally { setSending(''); }
  }
  return <section className="page show">
    {error && <div className="notice error-notice">{error}</div>}
    <div className="stats"><div className="card"><small>Campaigns</small><h2>{campaigns.length}</h2><p>Saved activity</p></div><div className="card"><small>Patients eligible</small><h2>{patients.filter((patient) => patient.phone).length}</h2><p>Have a phone number</p></div><div className="card"><small>Messages sent</small><h2>{campaigns.reduce((sum, item) => sum + item.sentCount, 0)}</h2><p>Recorded by CRM</p></div><div className="card"><small>WhatsApp status</small><h2 className="campaign-status">Cloud API</h2><p>Configured by administrator</p></div></div>
    <div className="campaigns campaign-content"><div><h2 className="page-subtitle">Message templates</h2><p className="muted campaign-intro">Broadcast only to patients who have provided contact information.</p>
      {templates.map((template) => <article className="template" key={template.templateName}><div><b>{template.name}</b><p>{template.description}</p><small>WhatsApp template: {template.templateName}</small></div><button className="send-btn" disabled={!!sending} onClick={() => send(template)}>{sending === template.templateName ? 'Sending…' : <><Send size={15} /> Send broadcast</>}</button></article>)}
    </div><aside className="preview"><b>Recent campaigns</b>{campaigns.slice(0, 8).map((campaign) => <div className="campaign-history" key={campaign._id}><b>{campaign.name}</b><small>{campaign.sentCount}/{campaign.recipientsCount} sent · {new Date(campaign.createdAt).toLocaleDateString()}</small><span className={`badge ${campaign.status === 'Sent' ? 'badge-green' : 'badge-yellow'}`}>{campaign.status}</span></div>)}{!campaigns.length && <p className="muted campaign-intro">Campaign activity will appear here.</p>}</aside></div>
  </section>;
}
