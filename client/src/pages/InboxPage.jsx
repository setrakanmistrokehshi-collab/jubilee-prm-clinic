import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { api, json } from '../api/client.js';

function displayTime(date) {
  return date ? new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
}

export default function InboxPage() {
  const [messages, setMessages] = useState([]);
  const [phone, setPhone] = useState('');
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  async function load() {
    try { setMessages(await api('/messages')); setNotice(''); }
    catch (error) { setNotice(error.message); }
  }
  useEffect(() => { load(); const interval = window.setInterval(load, 30000); return () => window.clearInterval(interval); }, []);
  const conversations = useMemo(() => {
    const groups = new Map();
    for (const message of [...messages].reverse()) {
      if (!groups.has(message.phone)) groups.set(message.phone, { phone: message.phone, name: message.name || message.phone, messages: [] });
      groups.get(message.phone).messages.push(message);
    }
    return [...groups.values()];
  }, [messages]);
  const active = conversations.find((item) => item.phone === phone) || conversations[0];
  useEffect(() => { if (!phone && active) setPhone(active.phone); }, [phone, active]);
  const thread = active?.messages || [];

  async function send(event) {
    event.preventDefault();
    if (!active || !draft.trim()) return;
    setBusy(true); setNotice('');
    try {
      await api('/send', json('POST', { to: active.phone, message: draft.trim(), name: active.name }));
      setDraft(''); await load();
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }

  return <section className="page show">
    {notice && <div className="notice error-notice">{notice}</div>}
    <div className="inbox-layout inbox-page">
      <div className="chat-list"><div className="inbox-list-head"><b>WhatsApp Inbox</b><p>{conversations.length} conversations · auto-refreshes</p></div>
        {conversations.map((conversation) => <button key={conversation.phone} className={`chat-item ${active?.phone === conversation.phone ? 'active' : ''}`} onClick={() => setPhone(conversation.phone)}>
          <div className="avatar">{(conversation.name || '?').split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div><div className="chat-teaser"><b>{conversation.name}</b><p>{conversation.messages[conversation.messages.length - 1]?.text}</p></div>
        </button>)}
        {!conversations.length && <div className="empty-inbox"><MessageCircle size={25} /><p>No messages yet</p><small>WhatsApp messages appear here when the business webhook is connected.</small></div>}
      </div>
      <div className="chat-window">
        <div className="chat-header"><div><b>{active?.name || 'Select a conversation'}</b><p>{active?.phone || 'WhatsApp · Jubilee Clinic PRM'}</p></div>{active && <span className="badge badge-green">WhatsApp</span>}</div>
        <div className="msgs">
          {thread.map((message) => <div key={message._id} className={`msg ${message.direction === 'out' ? 'out' : 'in'}`}><span>{message.text}</span><small>{displayTime(message.createdAt)} · {message.direction === 'out' ? message.status : 'Received'}</small></div>)}
          {!thread.length && <p className="empty-cell">Choose a conversation to view messages.</p>}
        </div>
        <form className="reply" onSubmit={send}><input aria-label="Message" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={active ? 'Type a WhatsApp message…' : 'Choose a conversation first'} disabled={!active || busy} maxLength="4096" /><button disabled={!active || busy || !draft.trim()}><Send size={15} /> Send</button></form>
      </div>
    </div>
  </section>;
}
