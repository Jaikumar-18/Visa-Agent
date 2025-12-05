const express = require('express');
const router = express.Router();
const { authenticate, isHR, canAccessEmployee } = require('../middleware/auth');
const {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  updatePassportDetails
} = require('../controllers/employeeController');

// Employee routes
router.get('/', authenticate, isHR, getAllEmployees);
router.get('/:id', authenticate, canAccessEmployee, getEmployeeById);
router.post('/', authenticate, isHR, createEmployee);
router.put('/:id', authenticate, canAccessEmployee, updateEmployee);
router.delete('/:id', authenticate, isHR, deleteEmployee);

// Passport details
router.put('/:id/passport', authenticate, canAccessEmployee, updatePassportDetails);

module.exports = router;
