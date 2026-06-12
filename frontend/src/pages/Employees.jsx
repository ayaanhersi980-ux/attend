import { useState, useEffect } from 'react';
import { api } from '../api/api';
import EmployeeModal from '../components/EmployeeModal';
import { Loading, EmptyState, getInitials, StatusBadge } from '../utils/helpers';

export default function Employees({ showToast }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadEmployees();
  }, []);

  async function loadEmployees() {
    try {
      const res = await api.getEmployees();
      setEmployees(res.data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(form) {
    try {
      if (editingEmployee) {
        await api.updateEmployee(editingEmployee.id, form);
        showToast('Employee updated successfully!');
      } else {
        await api.createEmployee(form);
        showToast('Employee added successfully!');
      }
      await loadEmployees();
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete ${name}? This will also remove their attendance records.`)) return;
    try {
      await api.deleteEmployee(id);
      showToast('Employee deleted');
      await loadEmployees();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function openAdd() {
    setEditingEmployee(null);
    setModalOpen(true);
  }

  function openEdit(emp) {
    setEditingEmployee(emp);
    setModalOpen(true);
  }

  const filtered = employees.filter(
    (e) =>
      e.full_name.toLowerCase().includes(search.toLowerCase()) ||
      e.employee_code.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loading />;

  return (
    <div>
      <div className="filter-bar">
        <input
          className="form-control"
          placeholder="Search employees..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 320 }}
        />
        <button className="btn btn-primary" onClick={openAdd}>+ Add Employee</button>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {filtered.length === 0 ? (
            <EmptyState icon="👥" title="No employees found" message="Add your first employee to get started." />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Position</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <div className="employee-cell">
                          <div className="avatar">{getInitials(emp.full_name)}</div>
                          <div>
                            <div className="employee-name">{emp.full_name}</div>
                            <div className="employee-dept">{emp.employee_code}</div>
                          </div>
                        </div>
                      </td>
                      <td>{emp.department}</td>
                      <td>{emp.position}</td>
                      <td>{emp.email}</td>
                      <td><StatusBadge status={emp.status} /></td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn btn-sm btn-outline" onClick={() => openEdit(emp)}>Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(emp.id, emp.full_name)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <EmployeeModal
          employee={editingEmployee}
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
