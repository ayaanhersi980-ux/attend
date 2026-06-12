const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/leaveController');

router.get('/', ctrl.getAllLeaves);
router.post('/', ctrl.createLeave);
router.put('/:id/status', ctrl.updateLeaveStatus);
router.get('/employee/:id', ctrl.getEmployeeLeaves);

module.exports = router;
