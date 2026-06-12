import { useState, useEffect } from 'react';
import { api } from '../api/api';

const emptyForm = {
  employee_id: '',
  leave_type: 'sick',
  start_date: '',
  end_date: '',
  reason: '',
};

export default function LeaveModal({ onSave, onClose }) {
  const [form, setForm] = useState(emptyForm);
  const [employees, setEmployees] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  useEffect(() => {
    async function loadEmployees() {
      try {
        const res = await api.getEmployees();
        const active = res.data.filter((e) => e.status === 'active');
        setEmployees(active);
        if (active.length > 0) {
          setForm((prev) => ({ ...prev, employee_id: String(active[0].id) }));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingEmployees(false);
      }
    }
    loadEmployees();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (new Date(form.start_date) > new Date(form.end_date)) {
      alert('Start date cannot be after end date.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...form,
        employee_id: parseInt(form.employee_id, 10),
      });
      onClose();
    } catch {
      // error handled by parent
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Request Leave</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {loadingEmployees ? (
              <p>Loading employees...</p>
            ) : (
              <div className="form-group">
                <label htmlFor="employee_id">Employee</label>
                <select
                  id="employee_id"
                  name="employee_id"
                  className="form-control form-select"
                  value={form.employee_id}
                  onChange={handleChange}
                  required
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.employee_code} — {emp.full_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="leave_type">Leave Type</label>
              <select
                id="leave_type"
                name="leave_type"
                className="form-control form-select"
                value={form.leave_type}
                onChange={handleChange}
                required
              >
                <option value="sick">Sick Leave</option>
                <option value="casual">Casual Leave</option>
                <option value="annual">Annual Leave</option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="start_date">Start Date</label>
                <input
                  type="date"
                  id="start_date"
                  name="start_date"
                  className="form-control"
                  value={form.start_date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="end_date">End Date</label>
                <input
                  type="date"
                  id="end_date"
                  name="end_date"
                  className="form-control"
                  value={form.end_date}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reason">Reason</label>
              <textarea
                id="reason"
                name="reason"
                className="form-control"
                rows="3"
                value={form.reason}
                onChange={handleChange}
                placeholder="Explain reason for leave..."
                required
                style={{ resize: 'vertical', minHeight: 80 }}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving || loadingEmployees}>
              {saving ? 'Submitting...' : 'Request Leave'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
