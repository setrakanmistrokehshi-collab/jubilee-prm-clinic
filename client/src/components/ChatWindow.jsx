export default function ChatWindow({ name, phone, messages = [], draft, onDraft, onSend }) {
  return <div className="chat-window"><div className="chat-header"><div><b>{name || 'Select a conversation'}</b><p>{phone || 'WhatsApp'}</p></div></div><div className="msgs">{messages.map((message) => <div key={message._id} className={`msg ${message.direction}`}>{message.text}</div>)}</div><form className="reply" onSubmit={onSend}><input value={draft} onChange={(event) => onDraft(event.target.value)} aria-label="Message" /><button>Send</button></form></div>;
}
