import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const { pathname } = useLocation();
  return <header className="topbar">
    <nav aria-label="Main navigation">
      <Link className="brand" to="/"><span className="brand-icon" aria-hidden="true">+</span>MediSlot</Link>
      {token && <div className="nav-actions">
        {role === 'patient' && <>
          <Link to="/book" aria-current={pathname === '/book' ? 'page' : undefined}>Book a visit</Link>
          <Link to="/my-appointments" aria-current={pathname === '/my-appointments' ? 'page' : undefined}>My appointments</Link>
        </>}
        {role === 'doctor' && <Link to="/doctor" aria-current={pathname === '/doctor' ? 'page' : undefined}>Doctor panel</Link>}
        <button className="nav-button" type="button" onClick={logout}>Sign out</button>
      </div>}
    </nav>
  </header>;
}
