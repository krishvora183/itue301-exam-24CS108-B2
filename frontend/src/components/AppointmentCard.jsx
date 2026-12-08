import React from 'react';

const statusColors = {
  booked: 'blue', 'checked-in': 'teal', 'in-consultation': 'orange', completed: 'green', cancelled: 'gray'
};

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel, cancelling }) {
  const formattedDate = date.slice(0, 10).split('-').reverse().join('/');
  return <article className="appointment card">
    <div className="card-top">
      <h2>{doctorName}</h2>
      <span className={`badge ${statusColors[status]}`}>{status.replaceAll('-', ' ')}</span>
    </div>
    <dl>
      <div><dt>Date</dt><dd>{formattedDate}</dd></div>
      <div><dt>Time</dt><dd>{timeSlot}</dd></div>
      <div><dt>Visit</dt><dd>{visitType === 'video' ? <span className="video-tag">VIDEO</span> : 'In person'}</dd></div>
      <div><dt>Fee</dt><dd>₹{fee.toLocaleString('en-IN')}</dd></div>
    </dl>
    <div className="card-footer">
      <span className="reference">{appointmentNo}</span>
      {status === 'booked' && <button className="cancel" type="button" disabled={cancelling}
        onClick={() => onCancel(appointmentNo)}>{cancelling ? 'Cancelling…' : 'Cancel'}</button>}
    </div>
  </article>;
}
