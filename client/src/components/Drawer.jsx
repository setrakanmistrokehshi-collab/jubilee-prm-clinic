export default function Drawer({ title, open, onClose, children }) {
  if (!open) return null;
  return <><button className="overlay show" onClick={onClose} aria-label="Close drawer" /><aside className="drawer show"><div className="drawer-head"><h2>{title}</h2><button onClick={onClose} aria-label="Close">×</button></div><div className="drawer-body">{children}</div></aside></>;
}
