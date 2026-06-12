const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/attendanceController');

router.get('/stats', ctrl.getDashboardStats);

router.get('/', ctrl.getAllAttendance);
router.get('/today', ctrl.getTodayAttendance);
router.post('/check-in', ctrl.checkIn);
router.post('/check-out', ctrl.checkOut);
router.get('/employee/:id', ctrl.getAttendanceByEmployee);
router.get('/employee/:id/today', ctrl.getEmployeeTodayStatus);

module.exports = router;
