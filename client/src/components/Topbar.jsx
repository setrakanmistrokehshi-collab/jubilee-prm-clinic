export default function Topbar({ title, children }) {
  return <header className="topbar"><div><h1>{title}</h1></div><div className="top-actions">{children}</div></header>;
}
