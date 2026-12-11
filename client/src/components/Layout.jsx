import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, CalendarDays, ChartNoAxesCombined, CreditCard, LayoutDashboard,
  LogOut, Menu, MessageCircle, Moon, Megaphone, Search, Stethoscope, Sun, Users, X
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { api } from '../api/client.js';

const nav = [
  { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard, roles: ['admin'] },
  { to: '/flow', label: 'Patient Flow', icon: Activity },
  { to: '/inbox', label: 'WhatsApp Inbox', icon: MessageCircle, roles: ['admin', 'doctor', 'receptionist', 'nurse'] },
  { to: '/schedule', label: 'Schedule', icon: CalendarDays },
  { to: '/billing', label: 'Billing', icon: CreditCard, roles: ['admin', 'receptionist'] },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone, roles: ['admin', 'receptionist'] },
  { to: '/doctors', label: 'Doctors & Staff', icon: Stethoscope, roles: ['admin'] },
  { to: '/reports', label: 'Reports', icon: ChartNoAxesCombined, roles: ['admin', 'doctor'] }
];
const titles = Object.fromEntries(nav.map(({ to, label }) => [to, label]));

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(() => localStorage.getItem('jubilee-dark') === '1');
  const [search, setSearch] = useState('');
  const [results, setResults] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleTheme() {
    const value = !dark;
    setDark(value);
    document.body.classList.toggle('dark', value);
    localStorage.setItem('jubilee-dark', value ? '1' : '0');
  }
  if (dark) document.body.classList.add('dark');

  async function searchRecords(value) {
    setSearch(value);
    if (!value.trim()) return setResults(null);
    try { setResults(await api(`/search?q=${encodeURIComponent(value)}`)); } catch { setResults({ patients: [], doctors: [], invoices: [] }); }
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const visibleNav = nav.filter((item) => !item.roles || item.roles.includes(user.role));
  const title = titles[location.pathname] || 'Jubilee Clinic PRM';
  return <div className="app-shell">
    <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X /> : <Menu />}</button>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="logo"><span>✚</span> Jubilee</div>
      <div className="clinic"><b>Jubilee Clinic PRM</b>Patient Relationship Management<br /><span className="db-badge db-connected">● SECURE WORKSPACE</span></div>
      <div className="side-label">CLINIC</div>
      {visibleNav.slice(0, 6).map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-btn ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}><Icon size={17} />{label}</NavLink>)}
      <div className="side-label">MANAGE</div>
      {visibleNav.slice(6).map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `nav-btn ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}><Icon size={17} />{label}</NavLink>)}
      <button className="nav-btn" onClick={toggleTheme}>{dark ? <Sun size={17} /> : <Moon size={17} />}{dark ? 'Light Mode' : 'Dark Mode'}</button>
      <div className="sidebar-bottom">
        <div className="avatar">{user.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div>
        <div className="user-summary"><b>{user.name}</b><small>{user.role} · signed in</small></div>
        <button className="icon-action" onClick={handleLogout} title="Log out" aria-label="Log out"><LogOut size={17} /></button>
      </div>
    </aside>
    <main className="main app-main">
      <header className="topbar">
        <div><h1>{title}</h1><p>Jubilee Clinic PRM · Patient relationships, managed in one place.</p></div>
        <div className="top-actions">
          <div className="search-box"><Search size={16} /><input value={search} onChange={(event) => searchRecords(event.target.value)} placeholder="Search patients, doctors, invoices…" />
            {results && <div className="search-results show">{[...(results.patients || []).map((p) => ({ ...p, kind: 'Patient' })), ...(results.doctors || []).map((d) => ({ ...d, kind: 'Doctor' })), ...(results.invoices || []).map((i) => ({ ...i, kind: 'Invoice' }))].slice(0, 12).map((item) => <button key={`${item.kind}-${item._id}`} className="search-item" onClick={() => { navigate(item.kind === 'Doctor' ? '/doctors' : item.kind === 'Invoice' ? '/billing' : '/flow'); setResults(null); setSearch(''); }}><span><b>{item.name || item.patientName}</b><small>{item.kind} · {item.status || item.specialty || ''}</small></span><span>→</span></button>)}</div>}
          </div>
          <button className="pill theme-toggle" onClick={toggleTheme}>{dark ? '☀ Light' : '🌙 Dark'}</button>
          <NavLink to="/flow" className="primary new-appointment"><Users size={15} /> Patient Flow</NavLink>
        </div>
      </header>
      <Outlet />
    </main>
  </div>;
}
