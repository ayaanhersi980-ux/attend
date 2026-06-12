const initDatabase = require('./initDb');
const pool = require('./db');

async function verify() {
  console.log('=== DATABASE VERIFICATION ===\n');
  let errors = [];

  const initOk = await initDatabase();
  if (!initOk) {
    console.log('FAIL: Database initialization failed');
    process.exit(1);
  }

  const conn = await pool.getConnection();
  try {
    await conn.ping();
    console.log('[OK] MySQL connection');

    const [db] = await conn.query('SELECT DATABASE() AS db');
    const dbName = db[0].db;
    if (dbName !== 'attend') {
      errors.push(`Wrong database: expected "attend", got "${dbName}"`);
    } else {
      console.log('[OK] Database name: attend');
    }

    const [tables] = await conn.query('SHOW TABLES');
    const tableNames = tables.map((t) => Object.values(t)[0]);
    for (const required of ['employees', 'attendance', 'leaves']) {
      if (!tableNames.includes(required)) {
        errors.push(`Missing table: ${required}`);
      } else {
        console.log(`[OK] Table exists: ${required}`);
      }
    }

    const [empCount] = await conn.query('SELECT COUNT(*) AS c FROM employees');
    console.log(`[OK] Employees: ${empCount[0].c} records`);

    const [attCount] = await conn.query('SELECT COUNT(*) AS c FROM attendance');
    console.log(`[OK] Attendance: ${attCount[0].c} records`);

    const [fk] = await conn.query(`
      SELECT COUNT(*) AS c FROM information_schema.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = 'attend' AND TABLE_NAME = 'attendance'
      AND REFERENCED_TABLE_NAME = 'employees'
    `);
    if (fk[0].c > 0) {
      console.log('[OK] Foreign key: attendance -> employees');
    } else {
      errors.push('Missing foreign key on attendance.employee_id');
    }

    const [unique] = await conn.query(`
      SELECT COUNT(*) AS c FROM information_schema.STATISTICS
      WHERE TABLE_SCHEMA = 'attend' AND TABLE_NAME = 'attendance'
      AND INDEX_NAME = 'unique_employee_date'
    `);
    if (unique[0].c > 0) {
      console.log('[OK] Unique constraint: employee_id + date');
    } else {
      errors.push('Missing unique constraint on attendance');
    }

    await conn.query('SELECT id, employee_code, full_name, email, department FROM employees LIMIT 1');
    console.log('[OK] employees SELECT query');

    await conn.query(`
      SELECT a.*, e.full_name FROM attendance a
      JOIN employees e ON a.employee_id = e.id LIMIT 1
    `);
    console.log('[OK] attendance JOIN query');

    const [dupEmail] = await conn.query(`
      SELECT email, COUNT(*) AS c FROM employees GROUP BY email HAVING c > 1
    `);
    if (dupEmail.length > 0) {
      errors.push('Duplicate emails found in employees');
    } else {
      console.log('[OK] No duplicate emails');
    }

    const [dupCode] = await conn.query(`
      SELECT employee_code, COUNT(*) AS c FROM employees GROUP BY employee_code HAVING c > 1
    `);
    if (dupCode.length > 0) {
      errors.push('Duplicate employee codes found');
    } else {
      console.log('[OK] No duplicate employee codes');
    }

    if (errors.length === 0) {
      console.log('\n=== ALL CHECKS PASSED - NO ERRORS IN DATABASE ===');
    } else {
      console.log('\n=== ERRORS FOUND ===');
      errors.forEach((e) => console.log('  -', e));
      process.exit(1);
    }
  } catch (err) {
    console.error('[ERROR]', err.code || 'UNKNOWN', err.message);
    process.exit(1);
  } finally {
    conn.release();
    await pool.end();
  }
}

verify();
