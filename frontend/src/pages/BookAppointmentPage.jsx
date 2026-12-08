import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const selectedDoctor = doctors.find(doctor => doctor._id === doctorId);
  const fee = selectedDoctor && (visitType === 'video' ?
    Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee);
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format();

  useEffect(() => {
    const controller = new AbortController();
    api('/doctors', { signal: controller.signal })
      .then(data => setDoctors(data.doctors))
      .catch(failure => { if (failure.name !== 'AbortError') setError(failure.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function book(event) {
    event.preventDefault();
    setSaving(true);
    setConfirmation('');
    setError('');
    try {
      const { appointment } = await api('/appointments', {
        token, method: 'POST', body: { doctorId, date, timeSlot, visitType }
      });
      setConfirmation(appointment.appointmentNo);
    } catch (failure) {
      if (failure.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(failure.message);
      }
    } finally {
      setSaving(false);
    }
  }

  return <>
    <h1>Book a visit</h1>
    <p className="subtitle">Choose a doctor and a time that fits your day. All times are in IST.</p>
    {loading && <p role="status">Loading doctors…</p>}
    <form className="card form booking" onSubmit={book}>
      <label>Doctor<select value={doctorId} required disabled={loading} onChange={event => setDoctorId(event.target.value)}>
        <option value="">Select a doctor</option>
        {doctors.map(doctor => <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
          {doctor.name} · {doctor.specialization}{doctor.isAvailable ? '' : ' · Unavailable'}
        </option>)}
      </select></label>
      <div className="form-grid">
        <label>Date<input type="date" min={today} required value={date} onChange={event => setDate(event.target.value)} /></label>
        <label>Time slot<select value={timeSlot} required onChange={event => setTimeSlot(event.target.value)}>
          <option value="">Select a time</option>
          {slots.map(slot => <option key={slot}>{slot}</option>)}
        </select></label>
      </div>
      <label>Visit type<select value={visitType} onChange={event => setVisitType(event.target.value)}>
        <option value="in-person">In person</option><option value="video">Video</option>
      </select></label>
      <p className="fee">Payable fee: {fee === undefined ? '—' : `₹${fee.toLocaleString('en-IN')}`}</p>
      {error && <p className="notice error" role="alert">{error}</p>}
      {confirmation && <p className="notice success" role="status">Booking confirmed. Reference {confirmation}</p>}
      <button className="primary" disabled={saving || loading || !doctorId}>{saving ? 'Booking…' : 'Confirm booking'}</button>
    </form>
  </>;
}
