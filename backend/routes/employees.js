const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/attendanceController');

router.get('/', ctrl.getAllEmployees);
router.get('/:id', ctrl.getEmployeeById);
router.post('/', ctrl.createEmployee);
router.put('/:id', ctrl.updateEmployee);
router.delete('/:id', ctrl.deleteEmployee);

module.exports = router;
