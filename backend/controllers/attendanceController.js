const pool = require('../config/db');

const WORK_START_HOUR = 9;
const WORK_START_MINUTE = 0;

function getTodayDate() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCurrentTime() {
  const now = new Date();
  return now.toTimeString().split(' ')[0];
}

function determineStatus(checkInTime) {
  const [hours, minutes] = checkInTime.split(':').map(Number);
  if (hours > WORK_START_HOUR || (hours === WORK_START_HOUR && minutes > WORK_START_MINUTE + 15)) {
    return 'late';
  }
  return 'present';
}

// ─── Employees ───────────────────────────────────────────

exports.getAllEmployees = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM employees ORDER BY full_name ASC'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getEmployeeById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM employees WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createEmployee = async (req, res) => {
  try {
    const { employee_code, full_name, email, department, position, phone } = req.body;
    if (!employee_code || !full_name || !email || !department || !position) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }
    const [result] = await pool.query(
      'INSERT INTO employees (employee_code, full_name, email, department, position, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [employee_code, full_name, email, department, position, phone || null]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Employee created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Employee code or email already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateEmployee = async (req, res) => {
  try {
    const { full_name, email, department, position, phone, status } = req.body;
    const [result] = await pool.query(
      'UPDATE employees SET full_name=?, email=?, department=?, position=?, phone=?, status=? WHERE id=?',
      [full_name, email, department, position, phone, status || 'active', req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    res.json({ success: true, message: 'Employee updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteEmployee = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM employees WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    res.json({ success: true, message: 'Employee deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Attendance ──────────────────────────────────────────

exports.checkIn = async (req, res) => {
  try {
    const { employee_id } = req.body;
    if (!employee_id) {
      return res.status(400).json({ success: false, message: 'Employee ID required' });
    }

    const today = getTodayDate();
    const checkInTime = getCurrentTime();
    const status = determineStatus(checkInTime);

    const [existing] = await pool.query(
      'SELECT * FROM attendance WHERE employee_id = ? AND date = ?',
      [employee_id, today]
    );

    if (existing.length > 0 && existing[0].check_in) {
      return res.status(409).json({ success: false, message: 'Already checked in today' });
    }

    if (existing.length > 0) {
      await pool.query(
        'UPDATE attendance SET check_in = ?, status = ? WHERE employee_id = ? AND date = ?',
        [checkInTime, status, employee_id, today]
      );
    } else {
      await pool.query(
        'INSERT INTO attendance (employee_id, date, check_in, status) VALUES (?, ?, ?, ?)',
        [employee_id, today, checkInTime, status]
      );
    }

    res.json({ success: true, message: 'Checked in successfully', data: { check_in: checkInTime, status } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.checkOut = async (req, res) => {
  try {
    const { employee_id } = req.body;
    if (!employee_id) {
      return res.status(400).json({ success: false, message: 'Employee ID required' });
    }

    const today = getTodayDate();
    const checkOutTime = getCurrentTime();

    const [existing] = await pool.query(
      'SELECT * FROM attendance WHERE employee_id = ? AND date = ?',
      [employee_id, today]
    );

    if (existing.length === 0 || !existing[0].check_in) {
      return res.status(400).json({ success: false, message: 'Must check in first' });
    }

    if (existing[0].check_out) {
      return res.status(409).json({ success: false, message: 'Already checked out today' });
    }

    await pool.query(
      'UPDATE attendance SET check_out = ? WHERE employee_id = ? AND date = ?',
      [checkOutTime, employee_id, today]
    );

    res.json({ success: true, message: 'Checked out successfully', data: { check_out: checkOutTime } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getTodayAttendance = async (req, res) => {
  try {
    const today = getTodayDate();
    const [rows] = await pool.query(
      `SELECT a.*, e.employee_code, e.full_name, e.department, e.position
       FROM attendance a
       JOIN employees e ON a.employee_id = e.id
       WHERE a.date = ?
       ORDER BY a.check_in ASC`,
      [today]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAttendanceByEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { start_date, end_date } = req.query;
    let query = 'SELECT * FROM attendance WHERE employee_id = ?';
    const params = [id];

    if (start_date && end_date) {
      query += ' AND date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }

    query += ' ORDER BY date DESC LIMIT 60';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const { date, start_date, end_date } = req.query;
    let query = `
      SELECT a.*, e.employee_code, e.full_name, e.department, e.position
      FROM attendance a
      JOIN employees e ON a.employee_id = e.id
    `;
    const params = [];

    if (date) {
      query += ' WHERE a.date = ?';
      params.push(date);
    } else if (start_date && end_date) {
      query += ' WHERE a.date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }

    query += ' ORDER BY a.date DESC, a.check_in ASC LIMIT 200';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const today = getTodayDate();

    const [[{ total_employees }]] = await pool.query(
      "SELECT COUNT(*) as total_employees FROM employees WHERE status = 'active'"
    );

    const [[{ present_today }]] = await pool.query(
      "SELECT COUNT(*) as present_today FROM attendance WHERE date = ? AND status IN ('present', 'late')",
      [today]
    );

    const [[{ late_today }]] = await pool.query(
      "SELECT COUNT(*) as late_today FROM attendance WHERE date = ? AND status = 'late'",
      [today]
    );

    const [[{ checked_out }]] = await pool.query(
      'SELECT COUNT(*) as checked_out FROM attendance WHERE date = ? AND check_out IS NOT NULL',
      [today]
    );

    const absent_today = total_employees - present_today;

    res.json({
      success: true,
      data: {
        total_employees,
        present_today,
        late_today,
        absent_today: absent_today > 0 ? absent_today : 0,
        checked_out,
        date: today,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getEmployeeTodayStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const today = getTodayDate();
    const [rows] = await pool.query(
      'SELECT * FROM attendance WHERE employee_id = ? AND date = ?',
      [id, today]
    );
    res.json({ success: true, data: rows[0] || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
