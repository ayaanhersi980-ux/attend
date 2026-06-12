import { useState, useEffect } from 'react';
import { api } from '../api/api';
import { Loading, EmptyState, getInitials, formatTime, formatDate, StatusBadge } from '../utils/helpers';

export default function Reports() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState('date');

  useEffect(() => {
    loadRecords();
  }, [filterDate, viewMode]);

  async function loadRecords() {
    setLoading(true);
    try {
      const params = viewMode === 'date' ? { date: filterDate } : {};
      const res = await api.getAllAttendance(params);
      setRecords(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="filter-bar">
        <select
          className="form-control form-select"
          value={viewMode}
          onChange={(e) => setViewMode(e.target.value)}
          style={{ maxWidth: 180 }}
        >
          <option value="date">Filter by Date</option>
          <option value="all">All Records</option>
        </select>
        {viewMode === 'date' && (
          <input
            type="date"
            className="form-control"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            style={{ maxWidth: 180 }}
          />
        )}
        <button className="btn btn-outline" onClick={loadRecords}>Refresh</button>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Attendance Records</h3>
          <span className="badge badge-present">{records.length} records</span>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? (
            <Loading />
          ) : records.length === 0 ? (
            <EmptyState icon="📋" title="No records found" message="No attendance data for the selected filter." />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Date</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Department</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <div className="employee-cell">
                          <div className="avatar">{getInitials(r.full_name)}</div>
                          <div>
                            <div className="employee-name">{r.full_name}</div>
                            <div className="employee-dept">{r.employee_code}</div>
                          </div>
                        </div>
                      </td>
                      <td>{formatDate(r.date)}</td>
                      <td>{formatTime(r.check_in)}</td>
                      <td>{formatTime(r.check_out)}</td>
                      <td>{r.department}</td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
