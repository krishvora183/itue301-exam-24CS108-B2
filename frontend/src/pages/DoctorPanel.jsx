import React from 'react';
import { useAuth } from '../AuthContext.jsx';

export default function DoctorPanel() {
  const { user } = useAuth();
  return <>
    <h1>Doctor panel</h1>
    <p className="subtitle">Signed in as {user.name}.</p>
    <section className="card empty">
      <h2>Visit status updates</h2>
      <p>The appointment status API supports check-in, consultation and completion.</p>
    </section>
  </>;
}
