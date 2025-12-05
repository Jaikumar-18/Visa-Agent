const express = require('express');
const router = express.Router();
const { authenticate, isHR } = require('../middleware/auth');
const {
  getEmployeeNotifications,
  getHRNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications
} = require('../controllers/notificationController');

// Notification routes
router.get('/employee/:id', authenticate, getEmployeeNotifications);
router.get('/hr', authenticate, isHR, getHRNotifications);
router.post('/', authenticate, createNotification);
router.put('/:id/read', authenticate, markAsRead);
router.put('/read-all', authenticate, markAllAsRead);
router.delete('/:id', authenticate, deleteNotification);
router.delete('/clear-all', authenticate, clearAllNotifications);

module.exports = router;
