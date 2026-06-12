import { useState, useEffect } from 'react';
import { api } from '../api/api';
import { Loading, EmptyState, getInitials, formatTime, StatusBadge } from '../utils/helpers';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [todayRecords, setTodayRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [statsRes, todayRes] = await Promise.all([
        api.getStats(),
        api.getTodayAttendance(),
      ]);
      setStats(statsRes.data);
      setTodayRecords(todayRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading />;

  const statCards = [
    { label: 'Total Employees', value: stats?.total_employees ?? 0, icon: '👥', color: 'navy' },
    { label: 'Present Today', value: stats?.present_today ?? 0, icon: '✅', color: 'green' },
    { label: 'Late Arrivals', value: stats?.late_today ?? 0, icon: '⏰', color: 'orange' },
    { label: 'Absent Today', value: stats?.absent_today ?? 0, icon: '❌', color: 'red' },
    { label: 'Checked Out', value: stats?.checked_out ?? 0, icon: '🏁', color: 'gold' },
  ];

  return (
    <div>
      <div className="stats-grid">
        {statCards.map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <h4>{s.label}</h4>
              <div className="stat-value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Today&apos;s Attendance</h3>
          <span className="badge badge-present">{todayRecords.length} records</span>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {todayRecords.length === 0 ? (
            <EmptyState
              icon="📭"
              title="No attendance yet"
              message="Employees haven't checked in today."
            />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {todayRecords.map((r) => (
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
                      <td>{r.department}</td>
                      <td>{formatTime(r.check_in)}</td>
                      <td>{formatTime(r.check_out)}</td>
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
