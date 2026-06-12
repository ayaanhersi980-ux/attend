const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const config = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456',
  database: process.env.DB_NAME || 'attend',
  multipleStatements: true,
};

async function initDatabase() {
  let connection;

  try {
    // Connect without database first to create it
    connection = await mysql.createConnection({
      host: config.host,
      user: config.user,
      password: config.password,
      multipleStatements: true,
    });

    console.log('Connected to MySQL server');

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${config.database}\``);
    console.log(`Database "${config.database}" ready`);

    await connection.query(`USE \`${config.database}\``);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employee_code VARCHAR(20) NOT NULL UNIQUE,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        department VARCHAR(50) NOT NULL,
        position VARCHAR(50) NOT NULL,
        phone VARCHAR(20),
        status ENUM('active', 'inactive') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS attendance (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employee_id INT NOT NULL,
        date DATE NOT NULL,
        check_in TIME,
        check_out TIME,
        status ENUM('present', 'absent', 'late', 'half_day') DEFAULT 'present',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
        UNIQUE KEY unique_employee_date (employee_id, date)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS leaves (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employee_id INT NOT NULL,
        leave_type ENUM('sick', 'casual', 'annual') NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        reason TEXT NOT NULL,
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
      )
    `);

    console.log('Tables ready');

    const [rows] = await connection.query('SELECT COUNT(*) AS count FROM employees');
    if (rows[0].count === 0) {
      await connection.query(`
        INSERT INTO employees (employee_code, full_name, email, department, position, phone) VALUES
        ('EMP001', 'Sarah Johnson', 'sarah.j@company.com', 'Engineering', 'Senior Developer', '555-0101'),
        ('EMP002', 'Michael Chen', 'michael.c@company.com', 'Marketing', 'Marketing Manager', '555-0102'),
        ('EMP003', 'Emily Davis', 'emily.d@company.com', 'Human Resources', 'HR Specialist', '555-0103'),
        ('EMP004', 'James Wilson', 'james.w@company.com', 'Finance', 'Accountant', '555-0104'),
        ('EMP005', 'Lisa Anderson', 'lisa.a@company.com', 'Engineering', 'UI Designer', '555-0105')
      `);
      console.log('Sample employees inserted');
    }

    console.log('Database initialization complete');
    return true;
  } catch (err) {
    console.error('Database initialization failed:', err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('Check MySQL username/password in backend/.env');
    } else if (err.code === 'ECONNREFUSED') {
      console.error('MySQL is not running. Start MySQL80 service first.');
    }
    return false;
  } finally {
    if (connection) await connection.end();
  }
}

module.exports = initDatabase;

// Run directly: node config/initDb.js
if (require.main === module) {
  initDatabase().then((ok) => process.exit(ok ? 0 : 1));
}
