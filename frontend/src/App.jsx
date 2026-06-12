import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import MarkAttendance from './pages/MarkAttendance';
import Employees from './pages/Employees';
import Reports from './pages/Reports';
import Leaves from './pages/Leaves';
import { useToast } from './utils/helpers';
import './App.css';

const pageMeta = {
  '/': { title: 'Dashboard', subtitle: 'Overview of today\'s attendance' },
  '/attendance': { title: 'Mark Attendance', subtitle: 'Check in and check out for employees' },
  '/employees': { title: 'Employees', subtitle: 'Manage your team members' },
  '/reports': { title: 'Reports', subtitle: 'View and filter attendance records' },
  '/leaves': { title: 'Leave Management', subtitle: 'Manage leave requests and status' },
};

export default function App() {
  const location = useLocation();
  const { showToast, ToastContainer } = useToast();
  const meta = pageMeta[location.pathname] || pageMeta['/'];

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header title={meta.title} subtitle={meta.subtitle} />
        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/attendance" element={<MarkAttendance showToast={showToast} />} />
            <Route path="/employees" element={<Employees showToast={showToast} />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/leaves" element={<Leaves showToast={showToast} />} />
          </Routes>
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
