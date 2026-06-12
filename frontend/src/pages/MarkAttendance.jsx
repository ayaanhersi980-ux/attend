import { useState, useEffect } from 'react';
import { api } from '../api/api';
import { Loading, formatTime, StatusBadge } from '../utils/helpers';

export default function MarkAttendance({ showToast }) {
  const [employees, setEmployees] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [todayStatus, setTodayStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadTodayStatus(selectedId);
    } else {
      setTodayStatus(null);
    }
  }, [selectedId]);

  async function loadEmployees() {
    try {
      const res = await api.getEmployees();
      const active = res.data.filter((e) => e.status === 'active');
      setEmployees(active);
      if (active.length > 0) setSelectedId(String(active[0].id));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function loadTodayStatus(id) {
    try {
      const res = await api.getEmployeeTodayStatus(id);
      setTodayStatus(res.data);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleCheckIn() {
    if (!selectedId) return;
    setActionLoading(true);
    try {
      await api.checkIn(parseInt(selectedId, 10));
      showToast('Checked in successfully!');
      await loadTodayStatus(selectedId);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCheckOut() {
    if (!selectedId) return;
    setActionLoading(true);
    try {
      await api.checkOut(parseInt(selectedId, 10));
      showToast('Checked out successfully!');
      await loadTodayStatus(selectedId);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  }

  const selected = employees.find((e) => String(e.id) === selectedId);
  const hasCheckedIn = todayStatus?.check_in;
  const hasCheckedOut = todayStatus?.check_out;

  if (loading) return <Loading />;

  return (
    <div>
      <div className="checkin-panel">
        <div className="employee-select-card">
          <h3>Select Employee</h3>
          <div className="form-group">
            <label htmlFor="employee-select">Employee</label>
            <select
              id="employee-select"
              className="form-control form-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.employee_code} — {emp.full_name}
                </option>
              ))}
            </select>
          </div>

          {selected && (
            <div style={{ marginTop: 12, fontSize: '0.85rem', color: 'var(--gray-600)' }}>
              <strong>{selected.department}</strong> · {selected.position}
            </div>
          )}

          <div className="checkin-actions">
            <button
              className="btn btn-success"
              onClick={handleCheckIn}
              disabled={actionLoading || hasCheckedIn}
            >
              {hasCheckedIn ? '✓ Checked In' : '→ Check In'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={handleCheckOut}
              disabled={actionLoading || !hasCheckedIn || hasCheckedOut}
            >
              {hasCheckedOut ? '✓ Checked Out' : '← Check Out'}
            </button>
          </div>

          {todayStatus && (
            <div className="checkin-status">
              <div className="time-row">
                <span className="time-label">Check In</span>
                <span className="time-value">{formatTime(todayStatus.check_in)}</span>
              </div>
              <div className="time-row">
                <span className="time-label">Check Out</span>
                <span className="time-value">{formatTime(todayStatus.check_out)}</span>
              </div>
              <div className="time-row" style={{ marginTop: 8 }}>
                <span className="time-label">Status</span>
                <StatusBadge status={todayStatus.status} />
              </div>
            </div>
          )}
        </div>

        <div className="employee-select-card" style={{ background: 'var(--navy)', color: 'var(--white)' }}>
          <h3 style={{ color: 'var(--gold)' }}>Quick Guide</h3>
          <div style={{ marginTop: 16, fontSize: '0.875rem', lineHeight: 2, opacity: 0.85 }}>
            <p>1. Select your name from the dropdown</p>
            <p>2. Click <strong style={{ color: 'var(--gold)' }}>Check In</strong> when you arrive</p>
            <p>3. Click <strong style={{ color: 'var(--gold)' }}>Check Out</strong> when you leave</p>
            <p>4. Arrivals after 9:15 AM are marked as <strong style={{ color: 'var(--gold)' }}>Late</strong></p>
          </div>
          <div
            style={{
              marginTop: 24,
              padding: 16,
              background: 'rgba(252, 203, 6, 0.15)',
              borderRadius: 10,
              borderLeft: '4px solid var(--gold)',
            }}
          >
            <p style={{ fontSize: '0.8rem', color: 'var(--gold-light)' }}>
              Office hours: 9:00 AM — 6:00 PM
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
