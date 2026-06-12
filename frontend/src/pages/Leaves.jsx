import { useState, useEffect } from 'react';
import { api } from '../api/api';
import LeaveModal from '../components/LeaveModal';
import { Loading, EmptyState, getInitials, formatDate } from '../utils/helpers';

export default function Leaves({ showToast }) {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    loadLeaves();
  }, []);

  async function loadLeaves() {
    try {
      const res = await api.getLeaves();
      setLeaves(res.data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(form) {
    try {
      await api.createLeave(form);
      showToast('Leave request submitted!');
      await loadLeaves();
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  }

  async function handleStatusUpdate(id, status) {
    try {
      await api.updateLeaveStatus(id, status);
      showToast(`Leave request ${status}`);
      await loadLeaves();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      <div className="filter-bar" style={{ justifyContent: 'flex-end' }}>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Request Leave
        </button>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {leaves.length === 0 ? (
            <EmptyState
              icon="🌴"
              title="No leave requests"
              message="Submit a leave request to get started."
            />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>Duration</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave) => {
                    const statusClass =
                      leave.status === 'approved' ? 'badge-present' :
                      leave.status === 'rejected' ? 'badge-absent' :
                      'badge-late';

                    const typeLabel =
                      leave.leave_type === 'sick' ? 'Sick Leave' :
                      leave.leave_type === 'casual' ? 'Casual Leave' :
                      'Annual Leave';

                    const typeClass =
                      leave.leave_type === 'sick' ? 'badge-absent' :
                      leave.leave_type === 'casual' ? 'badge-late' :
                      'badge-present';

                    return (
                      <tr key={leave.id}>
                        <td>
                          <div className="employee-cell">
                            <div className="avatar">{getInitials(leave.full_name)}</div>
                            <div>
                              <div className="employee-name">{leave.full_name}</div>
                              <div className="employee-dept">{leave.employee_code}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${typeClass}`}>{typeLabel}</span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500 }}>
                            {formatDate(leave.start_date)}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            to {formatDate(leave.end_date)}
                          </div>
                        </td>
                        <td>
                          <div
                            style={{
                              maxWidth: 240,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                            title={leave.reason}
                          >
                            {leave.reason}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${statusClass}`}>{leave.status}</span>
                        </td>
                        <td>
                          {leave.status === 'pending' ? (
                            <div className="action-buttons">
                              <button
                                className="btn btn-sm btn-success"
                                onClick={() => handleStatusUpdate(leave.id, 'approved')}
                              >
                                Approve
                              </button>
                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() => handleStatusUpdate(leave.id, 'rejected')}
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              Completed
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <LeaveModal
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
