const express = require('express');
const router = express.Router();
const { authenticate, isHR, canAccessEmployee } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');
const { uploadRateLimiter } = require('../middleware/rateLimiter');
const {
  uploadDocument,
  getDocument,
  getEmployeeDocuments,
  reviewDocument,
  deleteDocument
} = require('../controllers/documentController');

// Document routes
router.post('/upload', authenticate, uploadRateLimiter, uploadSingle('file'), uploadDocument);
router.get('/:id', authenticate, getDocument);
router.get('/employee/:employeeId', authenticate, canAccessEmployee, getEmployeeDocuments);
router.put('/:id/review', authenticate, isHR, reviewDocument);
router.delete('/:id', authenticate, deleteDocument);

module.exports = router;
