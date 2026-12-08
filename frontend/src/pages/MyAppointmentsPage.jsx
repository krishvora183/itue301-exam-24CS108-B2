import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import AppointmentCard from '../components/AppointmentCard.jsx';

const statuses = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

export default function MyAppointmentsPage() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(role === 'patient');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [visitType, setVisitType] = useState('All');
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    if (role !== 'patient') return;
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await api('/appointments/my', { token, signal: controller.signal });
        setAppointments(data.appointments);
      } catch (failure) {
        if (controller.signal.aborted) return;
        if (failure.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [token, role, logout, navigate]);

  async function cancel(appointmentNo) {
    const target = appointments.find(appointment => appointment.appointmentNo === appointmentNo);
    if (!target || cancelling) return;
    setCancelling(appointmentNo);
    setError('');
    try {
      const { appointment } = await api(`/appointments/${target._id}/cancel`, { token, method: 'PATCH' });
      setAppointments(items => items.map(item => item._id === target._id ? appointment : item));
    } catch (failure) {
      if (failure.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(failure.message);
      }
    } finally {
      setCancelling(null);
    }
  }

  const visible = appointments.filter(item =>
    (status === 'All' || item.status === status) && (visitType === 'All' || item.visitType === visitType));
  return <>
    <div className="page-header">
      <div><h1>My appointments</h1><p className="subtitle">View and manage your clinic visits, {user.name.split(' ')[0]}.</p></div>
      {role === 'patient' && <Link className="primary" to="/book">Book a visit</Link>}
    </div>
    <div className="filters">
      <label>Status<select value={status} onChange={event => setStatus(event.target.value)}>
        <option value="All">All statuses</option>
        {statuses.map(item => <option key={item} value={item}>{item.replaceAll('-', ' ')}</option>)}
      </select></label>
      <label>Visit type<select value={visitType} onChange={event => setVisitType(event.target.value)}>
        <option value="All">All visit types</option><option value="in-person">In person</option><option value="video">Video</option>
      </select></label>
    </div>
    {loading && <p role="status">Loading your appointments…</p>}
    {error && <p className="notice error" role="alert">{error}</p>}
    {!loading && !error && !visible.length && <p className="card empty">
      {appointments.length ? 'No appointments match these filters.' : 'No appointments yet.'}
    </p>}
    <div className="appointment-grid">
      {visible.map(item => <AppointmentCard key={item._id} {...item} doctorName={item.doctorId?.name || 'Doctor'}
        onCancel={cancel} cancelling={cancelling === item.appointmentNo} />)}
    </div>
  </>;
}
