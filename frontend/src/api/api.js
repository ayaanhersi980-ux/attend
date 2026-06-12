const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const api = {
  getStats: () => request('/attendance/stats'),
  getEmployees: () => request('/employees'),
  getEmployee: (id) => request(`/employees/${id}`),
  createEmployee: (body) => request('/employees', { method: 'POST', body: JSON.stringify(body) }),
  updateEmployee: (id, body) => request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteEmployee: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
  getTodayAttendance: () => request('/attendance/today'),
  getAllAttendance: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/attendance${qs ? `?${qs}` : ''}`);
  },
  getEmployeeAttendance: (id, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/attendance/employee/${id}${qs ? `?${qs}` : ''}`);
  },
  getEmployeeTodayStatus: (id) => request(`/attendance/employee/${id}/today`),
  checkIn: (employee_id) => request('/attendance/check-in', { method: 'POST', body: JSON.stringify({ employee_id }) }),
  checkOut: (employee_id) => request('/attendance/check-out', { method: 'POST', body: JSON.stringify({ employee_id }) }),
  getLeaves: () => request('/leaves'),
  createLeave: (body) => request('/leaves', { method: 'POST', body: JSON.stringify(body) }),
  updateLeaveStatus: (id, status) => request(`/leaves/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  getEmployeeLeaves: (id) => request(`/leaves/employee/${id}`),
};
